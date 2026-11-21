import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { asJson, blankDocument, cvCompletion, readDocument, readSuggestions, type CVDocument, type SuggestionSet } from "@/lib/cv-data";

const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
const cvId = (value: unknown) => text(value, 80);

export const listCVs = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("cvs").select("id, title, completion, updated_at").order("updated_at", { ascending: false });
  if (error) throw new Error("Your CV library could not be loaded.");
  return data;
});

export const createCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { title?: unknown }) => ({ title: text(input.title, 120) || "Untitled CV" })).handler(async ({ data, context }) => {
  const document = blankDocument();
  const { data: saved, error } = await context.supabase.from("cvs").insert({ owner_id: context.userId, title: data.title, document: asJson(document), completion: cvCompletion(document) }).select("id").single();
  if (error) throw new Error("Your new CV could not be created.");
  return saved;
});

export const getCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: cvId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  const { data: saved, error } = await context.supabase.from("cvs").select("id, title, document, completion, updated_at").eq("id", data.id).maybeSingle();
  if (error || !saved) throw new Error("This CV is unavailable.");
  return { ...saved, document: readDocument(saved.document) };
});

export const saveCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; title: unknown; document: unknown }) => {
  const document = readDocument(input.document);
  return { id: cvId(input.id), title: text(input.title, 120) || "Untitled CV", document };
}).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  const completion = cvCompletion(data.document);
  const { data: saved, error } = await context.supabase.from("cvs").update({ title: data.title, document: asJson(data.document), completion }).eq("id", data.id).select("updated_at, completion").maybeSingle();
  if (error || !saved) throw new Error("Your changes could not be saved.");
  return saved;
});

export const listSuggestions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { cvId: unknown }) => ({ cvId: cvId(input.cvId) })).handler(async ({ data, context }) => {
  if (!data.cvId) throw new Error("Suggestions are unavailable.");
  const { data: rows, error } = await context.supabase.from("cv_ai_suggestions").select("id, job_description, suggestions, created_at").eq("cv_id", data.cvId).order("created_at", { ascending: false }).limit(1);
  if (error) throw new Error("Your saved suggestions could not be loaded.");
  const latest = rows[0];
  return latest ? { ...latest, suggestions: readSuggestions(latest.suggestions) } : null;
});

export const generateSuggestions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { cvId: unknown; jobDescription: unknown }) => ({ cvId: cvId(input.cvId), jobDescription: text(input.jobDescription, 9000) })).handler(async ({ data, context }) => {
  if (!data.cvId || data.jobDescription.length < 80) throw new Error("Add a fuller job description before requesting suggestions.");
  const { data: cv, error: cvError } = await context.supabase.from("cvs").select("document").eq("id", data.cvId).maybeSingle();
  if (cvError || !cv) throw new Error("This CV is unavailable.");
  const { createTailoredSuggestions } = await import("@/lib/ai/cv-suggestions.server");
  const suggestions = await createTailoredSuggestions(readDocument(cv.document), data.jobDescription);
  const { data: saved, error } = await context.supabase.from("cv_ai_suggestions").insert({ owner_id: context.userId, cv_id: data.cvId, job_description: data.jobDescription, suggestions: asJson(suggestions) }).select("id, job_description, suggestions, created_at").single();
  if (error) throw new Error("Your suggestions could not be saved.");
  return { ...saved, suggestions: readSuggestions(saved.suggestions) };
});

export const saveSuggestions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; suggestions: unknown }) => ({ id: cvId(input.id), suggestions: readSuggestions(input.suggestions) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("Suggestions are unavailable.");
  const { error } = await context.supabase.from("cv_ai_suggestions").update({ suggestions: asJson(data.suggestions) }).eq("id", data.id);
  if (error) throw new Error("Your suggestion changes could not be saved.");
  return { ok: true };
});

export type CVRecord = { id: string; title: string; document: CVDocument; completion: number; updated_at: string };
export type StoredSuggestions = { id: string; job_description: string; suggestions: SuggestionSet; created_at: string };