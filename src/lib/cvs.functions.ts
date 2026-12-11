import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { asJson, blankDocument, cvCompletion, readDocument, readSuggestions, type CVDocument, type SuggestionSet } from "@/lib/cv-data";
import { isShareEmail, normalizeShareEmail } from "@/lib/cv-sharing-data";
import { canCreateCV, canDownloadTemplate, canShareTemplate, normalizePlanKey } from "@/lib/plan-data";
import { templates } from "@/lib/template-data";
import { isAccountActive } from "@/lib/admin-data";

const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
const cvId = (value: unknown) => text(value, 80);
const convention = (value: unknown) => ["standard", "cv", "resume", "biodata"].includes(text(value, 20)) ? text(value, 20) : "standard";
const archiveFilter = (value: unknown) => value === "archived" || value === "all" ? value : "active";
const selectedTemplate = (value: unknown) => templates.some((template) => template.slug === text(value, 80)) ? text(value, 80) : "atlas";

const templateAccess = (slug: string) => templates.find((template) => template.slug === slug)?.access ?? "free";

type OwnerContext = { supabase: SupabaseClient<Database>; userId: string };

async function assertActiveCVAccount(context: OwnerContext) {
  const { data: profile, error } = await context.supabase.from("profiles").select("account_status").eq("id", context.userId).maybeSingle();
  if (error || !isAccountActive(profile?.account_status)) throw new Error("This account is not active.");
}

async function ownerPlan(context: OwnerContext) {
  const { data: profile, error } = await context.supabase.from("profiles").select("plan_key, account_status").eq("id", context.userId).maybeSingle();
  if (error || !isAccountActive(profile?.account_status)) throw new Error("Your plan access could not be verified.");
  return normalizePlanKey(profile?.plan_key);
}

async function assertCanCreateCV(context: OwnerContext) {
  const plan = await ownerPlan(context);
  if (plan === "premium") return plan;
  const { count, error } = await context.supabase.from("cvs").select("id", { count: "exact", head: true });
  if (error) throw new Error("Your CV limit could not be checked.");
  if (!canCreateCV(plan, count ?? 0)) throw new Error("Free Forever includes one CV. Upgrade to Premium for unlimited CVs.");
  return plan;
}

export const listCVs = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((input: { archive?: unknown }) => ({ archive: archiveFilter(input.archive) })).handler(async ({ data, context }) => {
  await assertActiveCVAccount(context);
  let query = context.supabase.from("cvs").select("id, title, completion, selected_template, target_country, resume_convention, is_public, share_token, archived_at, updated_at").order("updated_at", { ascending: false });
  if (data.archive === "archived") query = query.not("archived_at", "is", null);
  if (data.archive === "active") query = query.is("archived_at", null);
  const { data: rows, error } = await query;
  if (error) throw new Error("Your CV library could not be loaded.");
  return rows;
});

export const createCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { title?: unknown; targetCountry?: unknown; resumeConvention?: unknown; selectedTemplate?: unknown }) => ({ title: text(input.title, 120) || "Untitled CV", targetCountry: text(input.targetCountry, 100), resumeConvention: convention(input.resumeConvention), selectedTemplate: selectedTemplate(input.selectedTemplate) })).handler(async ({ data, context }) => {
  await assertCanCreateCV(context);
  const document = blankDocument();
  const { data: saved, error } = await context.supabase.from("cvs").insert({ owner_id: context.userId, title: data.title, document: asJson(document), completion: cvCompletion(document), target_country: data.targetCountry, resume_convention: data.resumeConvention, selected_template: data.selectedTemplate }).select("id").single();
  if (error) throw new Error("Your new CV could not be created.");
  return saved;
});

export const getCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: cvId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  await assertActiveCVAccount(context);
  const [{ data: saved, error }, plan] = await Promise.all([
    context.supabase.from("cvs").select("id, title, document, completion, selected_template, target_country, resume_convention, is_public, share_token, updated_at").eq("id", data.id).is("archived_at", null).maybeSingle(),
    ownerPlan(context),
  ]);
  if (error || !saved) throw new Error("This CV is unavailable.");
  return { ...saved, plan, canDownload: canDownloadTemplate(plan, templateAccess(saved.selected_template)), document: readDocument(saved.document) };
});

export const saveCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; title: unknown; document: unknown; targetCountry?: unknown; resumeConvention?: unknown; selectedTemplate?: unknown }) => {
  const document = readDocument(input.document);
  return { id: cvId(input.id), title: text(input.title, 120) || "Untitled CV", document, targetCountry: text(input.targetCountry, 100), resumeConvention: convention(input.resumeConvention), selectedTemplate: selectedTemplate(input.selectedTemplate) };
}).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  await assertActiveCVAccount(context);
  const completion = cvCompletion(data.document);
  const { data: saved, error } = await context.supabase.from("cvs").update({ title: data.title, document: asJson(data.document), completion, selected_template: data.selectedTemplate, target_country: data.targetCountry, resume_convention: data.resumeConvention }).eq("id", data.id).is("archived_at", null).select("updated_at, completion, selected_template, target_country, resume_convention").maybeSingle();
  if (error || !saved) throw new Error("Your changes could not be saved.");
  return saved;
});

export const duplicateCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: cvId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  await assertCanCreateCV(context);
  const { data: source, error: sourceError } = await context.supabase.from("cvs").select("title, document, completion, selected_template, target_country, resume_convention").eq("id", data.id).is("archived_at", null).maybeSingle();
  if (sourceError || !source) throw new Error("This CV is unavailable.");
  const { data: copy, error } = await context.supabase.from("cvs").insert({ owner_id: context.userId, title: `Copy of ${source.title}`.slice(0, 120), document: source.document, completion: source.completion, selected_template: source.selected_template, target_country: source.target_country, resume_convention: source.resume_convention }).select("id").single();
  if (error) throw new Error("Your CV could not be duplicated.");
  return copy;
});

export const archiveCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: cvId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  await assertActiveCVAccount(context);
  const { error } = await context.supabase.from("cvs").update({ archived_at: new Date().toISOString() }).eq("id", data.id).is("archived_at", null);
  if (error) throw new Error("Your CV could not be archived.");
  return { ok: true };
});

export const restoreCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: cvId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  await assertActiveCVAccount(context);
  const { error } = await context.supabase.from("cvs").update({ archived_at: null }).eq("id", data.id).not("archived_at", "is", null);
  if (error) throw new Error("Your CV could not be restored.");
  return { ok: true };
});

export const deleteCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: cvId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  await assertActiveCVAccount(context);
  const { error } = await context.supabase.from("cvs").delete().eq("id", data.id);
  if (error) throw new Error("Your CV could not be removed.");
  return { ok: true };
});

export const prepareCVDownload = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: cvId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  await assertActiveCVAccount(context);
  const [{ data: cv, error }, plan] = await Promise.all([
    context.supabase.from("cvs").select("selected_template").eq("id", data.id).is("archived_at", null).maybeSingle(),
    ownerPlan(context),
  ]);
  if (error || !cv) throw new Error("This CV is unavailable.");
  if (!canDownloadTemplate(plan, templateAccess(cv.selected_template))) throw new Error("Upgrade to Premium to download a CV using this Premium template.");
  return { ok: true };
});

export const recordCVDownload = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; template: unknown }) => ({ id: cvId(input.id), template: text(input.template, 80) || "atlas" })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  await assertActiveCVAccount(context);
  const plan = await ownerPlan(context);
  if (!canDownloadTemplate(plan, templateAccess(data.template))) throw new Error("Upgrade to Premium to download a CV using this Premium template.");
  const { error } = await context.supabase.from("cv_download_events").insert({ cv_id: data.id, owner_id: context.userId, template_slug: data.template, source: "private" });
  if (error) throw new Error("This PDF download could not be recorded.");
  return { ok: true };
});

export const publishCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: cvId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  await assertActiveCVAccount(context);
  const { data: cv, error: cvError } = await context.supabase.from("cvs").select("selected_template").eq("id", data.id).is("archived_at", null).maybeSingle();
  if (cvError || !cv) throw new Error("This CV is unavailable.");
  if (!canShareTemplate(templateAccess(cv.selected_template))) throw new Error("Premium template CVs cannot be shared publicly. Choose a Free template to share this CV.");
  const { data: saved, error } = await context.supabase.from("cvs").update({ is_public: true }).eq("id", data.id).is("archived_at", null).select("is_public, share_token").maybeSingle();
  if (error || !saved) throw new Error("This CV could not be shared.");
  return saved;
});

export const unpublishCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: cvId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This CV is unavailable.");
  await assertActiveCVAccount(context);
  const { data: saved, error } = await context.supabase.from("cvs").update({ is_public: false }).eq("id", data.id).is("archived_at", null).select("is_public, share_token").maybeSingle();
  if (error || !saved) throw new Error("This CV could not be made private.");
  return saved;
});

export const listCVShareRecipients = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { cvId: unknown }) => ({ cvId: cvId(input.cvId) })).handler(async ({ data, context }) => {
  if (!data.cvId) throw new Error("This CV is unavailable.");
  await assertActiveCVAccount(context);
  const { data: recipients, error } = await context.supabase.from("cv_share_recipients").select("id, recipient_email, created_at").eq("cv_id", data.cvId).order("created_at", { ascending: true });
  if (error) throw new Error("Your shared access list could not be loaded.");
  return recipients;
});

export const addCVShareRecipient = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { cvId: unknown; email: unknown }) => ({ cvId: cvId(input.cvId), email: normalizeShareEmail(input.email) })).handler(async ({ data, context }) => {
  if (!data.cvId || !isShareEmail(data.email)) throw new Error("Enter a valid email address.");
  await assertActiveCVAccount(context);
  const { data: cv, error: cvError } = await context.supabase.from("cvs").select("id").eq("id", data.cvId).is("archived_at", null).maybeSingle();
  if (cvError || !cv) throw new Error("This CV is unavailable.");
  const { data: recipient, error } = await context.supabase.from("cv_share_recipients").insert({ cv_id: data.cvId, owner_id: context.userId, recipient_email: data.email }).select("id, recipient_email, created_at").single();
  if (error?.code === "23505") throw new Error("This email already has access.");
  if (error || !recipient) throw new Error("This email could not be given access.");
  return recipient;
});

export const removeCVShareRecipient = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: cvId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This shared access entry is unavailable.");
  await assertActiveCVAccount(context);
  const { error } = await context.supabase.from("cv_share_recipients").delete().eq("id", data.id);
  if (error) throw new Error("This email could not be removed.");
  return { ok: true };
});

export const listSuggestions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { cvId: unknown }) => ({ cvId: cvId(input.cvId) })).handler(async ({ data, context }) => {
  if (!data.cvId) throw new Error("Suggestions are unavailable.");
  await assertActiveCVAccount(context);
  const { data: rows, error } = await context.supabase.from("cv_ai_suggestions").select("id, job_description, suggestions, created_at").eq("cv_id", data.cvId).order("created_at", { ascending: false }).limit(1);
  if (error) throw new Error("Your saved suggestions could not be loaded.");
  const latest = rows[0];
  return latest ? { ...latest, suggestions: readSuggestions(latest.suggestions) } : null;
});

export const generateSuggestions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { cvId: unknown; jobDescription: unknown }) => ({ cvId: cvId(input.cvId), jobDescription: text(input.jobDescription, 9000) })).handler(async ({ data, context }) => {
  if (!data.cvId || data.jobDescription.length < 80) throw new Error("Add a fuller job description before requesting suggestions.");
  await assertActiveCVAccount(context);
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
  await assertActiveCVAccount(context);
  const { error } = await context.supabase.from("cv_ai_suggestions").update({ suggestions: asJson(data.suggestions) }).eq("id", data.id);
  if (error) throw new Error("Your suggestion changes could not be saved.");
  return { ok: true };
});

export type CVRecord = { id: string; title: string; document: CVDocument; completion: number; selected_template: string; target_country: string; resume_convention: string; is_public: boolean; share_token: string; updated_at: string; plan: "free" | "premium"; canDownload: boolean };
export type StoredSuggestions = { id: string; job_description: string; suggestions: SuggestionSet; created_at: string };
export type CVShareRecipient = { id: string; recipient_email: string; created_at: string };