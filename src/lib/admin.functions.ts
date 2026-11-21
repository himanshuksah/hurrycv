import { createServerFn } from "@tanstack/react-start";

import { adminCVDeleteConfirmation, adminResumeDeleteConfirmation, isAdminDeleteConfirmed } from "@/lib/admin-data";
import { asJson, cvCompletion, readDocument } from "@/lib/cv-data";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { readResumeImportConfidence } from "@/lib/resume-import-data";

const text = (value: unknown, maximum: number) => typeof value === "string" ? value.trim().slice(0, maximum) : "";
const id = (value: unknown) => text(value, 80);
const query = (value: unknown) => text(value, 120).toLocaleLowerCase();

async function assertAdministrator(context: { supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null; error: unknown }> }; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || data !== true) throw new Error("Administrator access is required.");
}

async function recordActivity(actorId: string, action: string, entityType: string, entityId: string, metadata: Record<string, string | number | boolean | null>) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("activity_logs").insert({ actor_id: actorId, action, entity_type: entityType, entity_id: entityId, metadata });
  if (error) throw new Error("The administrator action could not be recorded.");
}

export const listAdminCVs = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { query?: unknown }) => ({ query: query(input.query) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: rows, error } = await supabaseAdmin.from("cvs").select("id, owner_id, title, completion, selected_template, target_country, resume_convention, archived_at, updated_at").order("updated_at", { ascending: false }).limit(150);
  if (error) throw new Error("CVs could not be loaded.");
  const ownerIds = [...new Set(rows.map((row) => row.owner_id))];
  const { data: profiles } = ownerIds.length ? await supabaseAdmin.from("profiles").select("id, display_name").in("id", ownerIds) : { data: [] };
  const names = new Map((profiles ?? []).map((profile) => [profile.id, profile.display_name]));
  return rows.filter((row) => !data.query || `${row.title} ${row.target_country} ${names.get(row.owner_id) ?? ""} ${row.owner_id}`.toLocaleLowerCase().includes(data.query)).map((row) => ({ ...row, ownerName: names.get(row.owner_id) ?? null }));
});

export const getAdminCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: id(input.id) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.id) throw new Error("This CV is unavailable.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin.from("cvs").select("id, owner_id, title, document, completion, selected_template, target_country, resume_convention, archived_at, updated_at").eq("id", data.id).maybeSingle();
  if (error || !row) throw new Error("This CV is unavailable.");
  const { data: profile } = await supabaseAdmin.from("profiles").select("display_name").eq("id", row.owner_id).maybeSingle();
  return { ...row, ownerName: profile?.display_name ?? null, document: readDocument(row.document) };
});

export const saveAdminCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; title: unknown; document: unknown; targetCountry: unknown; resumeConvention: unknown; selectedTemplate: unknown }) => ({ id: id(input.id), title: text(input.title, 120) || "Untitled CV", document: readDocument(input.document), targetCountry: text(input.targetCountry, 100), resumeConvention: text(input.resumeConvention, 20) || "standard", selectedTemplate: text(input.selectedTemplate, 80) || "atlas" })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.id) throw new Error("This CV is unavailable.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("cvs").update({ title: data.title, document: asJson(data.document), completion: cvCompletion(data.document), target_country: data.targetCountry, resume_convention: data.resumeConvention, selected_template: data.selectedTemplate }).eq("id", data.id);
  if (error) throw new Error("This CV could not be saved.");
  await recordActivity(context.userId, "updated", "cv", data.id, { title: data.title });
  return { ok: true };
});

export const deleteAdminCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; confirmation: unknown }) => ({ id: id(input.id), confirmed: isAdminDeleteConfirmed(input.confirmation, adminCVDeleteConfirmation) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.id || !data.confirmed) throw new Error("Type DELETE CV exactly to permanently remove this CV.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: imports, error: importsError } = await supabaseAdmin.from("resume_imports").select("id, file_path").eq("cv_id", data.id);
  if (importsError) throw new Error("The related resume uploads could not be checked.");
  const paths = (imports ?? []).map((entry) => entry.file_path);
  if (paths.length) {
    const { error } = await supabaseAdmin.storage.from("resume-imports").remove(paths);
    if (error) throw new Error("The related private resume files could not be removed.");
    const { error: removeImportsError } = await supabaseAdmin.from("resume_imports").delete().eq("cv_id", data.id);
    if (removeImportsError) throw new Error("The related resume records could not be removed.");
  }
  const { error: suggestionsError } = await supabaseAdmin.from("cv_ai_suggestions").delete().eq("cv_id", data.id);
  if (suggestionsError) throw new Error("The related suggestions could not be removed.");
  const { error } = await supabaseAdmin.from("cvs").delete().eq("id", data.id);
  if (error) throw new Error("This CV could not be removed.");
  await recordActivity(context.userId, "deleted", "cv", data.id, { relatedImports: paths.length });
  return { ok: true };
});

export const listAdminResumeImports = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { query?: unknown }) => ({ query: query(input.query) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: rows, error } = await supabaseAdmin.from("resume_imports").select("id, owner_id, cv_id, file_name, file_type, file_size, status, safe_error, created_at, updated_at").order("created_at", { ascending: false }).limit(150);
  if (error) throw new Error("Resume imports could not be loaded.");
  const ownerIds = [...new Set(rows.map((row) => row.owner_id))];
  const { data: profiles } = ownerIds.length ? await supabaseAdmin.from("profiles").select("id, display_name").in("id", ownerIds) : { data: [] };
  const names = new Map((profiles ?? []).map((profile) => [profile.id, profile.display_name]));
  return rows.filter((row) => !data.query || `${row.file_name} ${row.status} ${names.get(row.owner_id) ?? ""} ${row.owner_id}`.toLocaleLowerCase().includes(data.query)).map((row) => ({ ...row, ownerName: names.get(row.owner_id) ?? null }));
});

export const getAdminResumeImport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: id(input.id) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.id) throw new Error("This resume import is unavailable.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin.from("resume_imports").select("id, owner_id, cv_id, file_name, file_type, file_size, status, parsed_document, section_confidence, safe_error, created_at, updated_at").eq("id", data.id).maybeSingle();
  if (error || !row) throw new Error("This resume import is unavailable.");
  const { data: profile } = await supabaseAdmin.from("profiles").select("display_name").eq("id", row.owner_id).maybeSingle();
  return { ...row, ownerName: profile?.display_name ?? null, document: row.parsed_document ? readDocument(row.parsed_document) : null, confidence: readResumeImportConfidence(row.section_confidence) };
});

export const saveAdminResumeImport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; document: unknown; confidence: unknown }) => ({ id: id(input.id), document: readDocument(input.document), confidence: readResumeImportConfidence(input.confidence) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.id) throw new Error("This resume import is unavailable.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("resume_imports").update({ parsed_document: asJson(data.document), section_confidence: asJson(data.confidence), status: "ready", safe_error: null }).eq("id", data.id);
  if (error) throw new Error("This parsed resume could not be saved.");
  await recordActivity(context.userId, "updated", "resume_import", data.id, { status: "ready" });
  return { ok: true };
});

export const deleteAdminResumeImport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; confirmation: unknown }) => ({ id: id(input.id), confirmed: isAdminDeleteConfirmed(input.confirmation, adminResumeDeleteConfirmation) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.id || !data.confirmed) throw new Error("Type DELETE RESUME exactly to permanently remove this upload.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: imported, error: readError } = await supabaseAdmin.from("resume_imports").select("file_path").eq("id", data.id).maybeSingle();
  if (readError || !imported) throw new Error("This resume import is unavailable.");
  const { error: storageError } = await supabaseAdmin.storage.from("resume-imports").remove([imported.file_path]);
  if (storageError) throw new Error("The private resume file could not be removed.");
  const { error } = await supabaseAdmin.from("resume_imports").delete().eq("id", data.id);
  if (error) throw new Error("This resume import could not be removed.");
  await recordActivity(context.userId, "deleted", "resume_import", data.id, { fileRemoved: true });
  return { ok: true };
});

export const listAdminActivity = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdministrator(context);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("activity_logs").select("id, actor_id, action, entity_type, entity_id, metadata, created_at").order("created_at", { ascending: false }).limit(30);
  if (error) throw new Error("Activity history could not be loaded.");
  return data;
});