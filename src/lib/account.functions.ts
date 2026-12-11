import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isDeletionConfirmed } from "@/lib/account-data";
import { isAccountActive } from "@/lib/admin-data";
import { normalizeProfileInput } from "@/lib/profile-data";

const requestId = (value: unknown) => typeof value === "string" ? value.trim().slice(0, 80) : "";

export const getProfile = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("profiles").select("display_name, locale, updated_at").eq("id", context.userId).maybeSingle();
  if (error) throw new Error("Your profile could not be loaded.");
  return data;
});

export const saveProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { displayName: unknown; locale: unknown }) => normalizeProfileInput(input)).handler(async ({ data, context }) => {
  const { data: profile, error } = await context.supabase.from("profiles").upsert({ id: context.userId, display_name: data.displayName || null, locale: data.locale }, { onConflict: "id" }).select("display_name, locale, updated_at").single();
  if (error) throw new Error("Your profile could not be saved.");
  return profile;
});

export const exportAccountData = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: access, error: accessError } = await context.supabase.from("profiles").select("account_status").eq("id", context.userId).maybeSingle();
  if (accessError || !isAccountActive(access?.account_status)) throw new Error("This account is not active.");
  const [profile, cvs, suggestions] = await Promise.all([
    context.supabase.from("profiles").select("display_name, locale, created_at, updated_at").eq("id", context.userId).maybeSingle(),
    context.supabase.from("cvs").select("title, document, selected_template, completion, created_at, updated_at").order("created_at", { ascending: true }),
    context.supabase.from("cv_ai_suggestions").select("job_description, suggestions, created_at, updated_at").order("created_at", { ascending: true }),
  ]);
  if (profile.error || cvs.error || suggestions.error) throw new Error("Your account export could not be prepared.");
  return { exported_at: new Date().toISOString(), profile: profile.data, cvs: cvs.data, ai_suggestions: suggestions.data };
});

export const getDeletionRequest = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("account_deletion_requests").select("id, status, confirmed_at, cancelled_at").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error("Your account request status could not be loaded.");
  return data;
});

export const requestAccountDeletion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { confirmation: unknown }) => ({ confirmed: isDeletionConfirmed(input.confirmation) })).handler(async ({ data, context }) => {
  if (!data.confirmed) throw new Error("Type DELETE MY ACCOUNT exactly to confirm your request.");
  const { data: existing, error: existingError } = await context.supabase.from("account_deletion_requests").select("id, status, confirmed_at, cancelled_at").eq("status", "pending").maybeSingle();
  if (existingError) throw new Error("Your account request could not be checked.");
  if (existing) return existing;
  const { data: request, error } = await context.supabase.from("account_deletion_requests").insert({ owner_id: context.userId }).select("id, status, confirmed_at, cancelled_at").single();
  if (error) throw new Error("Your deletion request could not be submitted.");
  return request;
});

export const cancelDeletionRequest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: requestId(input.id) })).handler(async ({ data, context }) => {
  if (!data.id) throw new Error("This deletion request is unavailable.");
  const { data: request, error } = await context.supabase.from("account_deletion_requests").update({ status: "cancelled", cancelled_at: new Date().toISOString() }).eq("id", data.id).eq("status", "pending").select("id, status, confirmed_at, cancelled_at").maybeSingle();
  if (error || !request) throw new Error("Your deletion request could not be cancelled.");
  return request;
});