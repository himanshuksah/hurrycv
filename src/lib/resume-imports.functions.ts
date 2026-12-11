import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { isAccountActive } from "@/lib/admin-data";
import { asJson, readDocument, type CVDocument } from "@/lib/cv-data";
import { readResumeImportConfidence, resumeImportMaxBytes, resumeFileType, type ResumeImportConfidence, type ResumeImportFileType, type ResumeImportStatus } from "@/lib/resume-import-data";

const text = (value: unknown, maximum: number) => typeof value === "string" ? value.trim().slice(0, maximum) : "";
const cvId = (value: unknown) => text(value, 80);
const validFileType = (value: unknown): ResumeImportFileType | null => resumeFileType({ name: text(value, 260), type: text(value, 160), size: 1 });
const fileType = (value: unknown) => value === "application/pdf" || value === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ? value : null;
const size = (value: unknown) => typeof value === "number" && Number.isInteger(value) && value > 0 && value <= resumeImportMaxBytes ? value : 0;
const images = (value: unknown) => Array.isArray(value) ? value.filter((image): image is string => typeof image === "string" && image.startsWith("data:image/") && image.length <= 6_000_000).slice(0, 3) : [];

async function assertActiveAccount(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data: profile, error } = await context.supabase.from("profiles").select("account_status").eq("id", context.userId).maybeSingle();
  if (error || !isAccountActive(profile?.account_status)) throw new Error("This account is not active.");
}

function readImport(row: { id: string; cv_id: string; file_name: string; file_type: string; file_size: number; status: string; parsed_document: unknown; section_confidence: unknown; safe_error: string | null; created_at: string }) {
  return {
    id: row.id,
    cvId: row.cv_id,
    fileName: row.file_name,
    fileType: row.file_type,
    fileSize: row.file_size,
    status: row.status as ResumeImportStatus,
    document: row.parsed_document ? readDocument(row.parsed_document) : null,
    confidence: readResumeImportConfidence(row.section_confidence),
    error: row.safe_error,
    createdAt: row.created_at,
  };
}

export const createResumeImport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { cvId: unknown; fileName: unknown; filePath: unknown; fileType: unknown; fileSize: unknown }) => ({ cvId: cvId(input.cvId), fileName: text(input.fileName, 260), filePath: text(input.filePath, 600), fileType: fileType(input.fileType), fileSize: size(input.fileSize) })).handler(async ({ data, context }) => {
  if (!data.cvId || !data.fileName || !data.fileType || !data.fileSize || !data.filePath.startsWith(`${context.userId}/${data.cvId}/`)) throw new Error("This resume file is invalid.");
  await assertActiveAccount(context);
  const { data: saved, error } = await context.supabase.from("resume_imports").insert({ owner_id: context.userId, cv_id: data.cvId, file_name: data.fileName, file_path: data.filePath, file_type: data.fileType, file_size: data.fileSize }).select("id, cv_id, file_name, file_type, file_size, status, parsed_document, section_confidence, safe_error, created_at").single();
  if (error) throw new Error("Your resume upload could not be saved.");
  return readImport(saved);
});

export const latestResumeImport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { cvId: unknown }) => ({ cvId: cvId(input.cvId) })).handler(async ({ data, context }) => {
  if (!data.cvId) throw new Error("This resume import is unavailable.");
  await assertActiveAccount(context);
  const { data: rows, error } = await context.supabase.from("resume_imports").select("id, cv_id, file_name, file_type, file_size, status, parsed_document, section_confidence, safe_error, created_at").eq("cv_id", data.cvId).order("created_at", { ascending: false }).limit(1);
  if (error) throw new Error("Your resume import could not be loaded.");
  const latest = rows[0];
  return latest ? readImport(latest) : null;
});

export const parseResumeImport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { importId: unknown; cvId: unknown; extractedText: unknown; images: unknown; usedOCR: unknown }) => ({ importId: text(input.importId, 80), cvId: cvId(input.cvId), extractedText: text(input.extractedText, 60_000), images: images(input.images), usedOCR: input.usedOCR === true })).handler(async ({ data, context }) => {
  if (!data.importId || !data.cvId || (!data.extractedText && data.images.length === 0)) throw new Error("This resume could not be read. Try a clearer PDF or DOCX file.");
  await assertActiveAccount(context);
  const { data: imported, error: readError } = await context.supabase.from("resume_imports").select("id, file_name").eq("id", data.importId).eq("cv_id", data.cvId).maybeSingle();
  if (readError || !imported) throw new Error("This resume import is unavailable.");
  await context.supabase.from("resume_imports").update({ status: "processing", safe_error: null }).eq("id", data.importId);
  try {
    const { parseResumeContent } = await import("@/lib/ai/resume-parser.server");
    const parsed = await parseResumeContent({ fileName: imported.file_name, text: data.extractedText, images: data.images, usedOCR: data.usedOCR });
    const { data: saved, error } = await context.supabase.from("resume_imports").update({ status: "ready", parsed_document: asJson(parsed.document), section_confidence: asJson(parsed.confidence), safe_error: null }).eq("id", data.importId).select("id, cv_id, file_name, file_type, file_size, status, parsed_document, section_confidence, safe_error, created_at").single();
    if (error) throw new Error("Your resume could not be saved after review.");
    return readImport(saved);
  } catch (error) {
    const message = error instanceof Error && error.message === "No resume content could be read from this file." ? error.message : "We could not analyse this resume right now. Please try again with a clearer file.";
    await context.supabase.from("resume_imports").update({ status: "failed", safe_error: message }).eq("id", data.importId);
    throw new Error(message);
  }
});

export type ResumeImportRecord = { id: string; cvId: string; fileName: string; fileType: string; fileSize: number; status: ResumeImportStatus; document: CVDocument | null; confidence: ResumeImportConfidence; error: string | null; createdAt: string };