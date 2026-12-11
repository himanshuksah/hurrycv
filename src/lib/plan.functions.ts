import { createServerFn } from "@tanstack/react-start";

import { canRequestPremiumUpgrade, normalizePlanKey, type UpgradeRequestStatus } from "@/lib/plan-data";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const identifier = (value: unknown) => typeof value === "string" ? value.trim().slice(0, 80) : "";
const requestStatus = (value: unknown): UpgradeRequestStatus => value === "approved" || value === "rejected" ? value : "pending";

async function assertAdministrator(context: { supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null; error: unknown }> }; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || data !== true) throw new Error("Administrator access is required.");
}

async function recordActivity(actorId: string, action: string, entityId: string, status: UpgradeRequestStatus) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("activity_logs").insert({ actor_id: actorId, action, entity_type: "plan_upgrade_request", entity_id: entityId, metadata: { status } });
  if (error) throw new Error("The plan action could not be recorded.");
}

export const getCurrentPlan = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [{ data: profile, error: profileError }, { data: request, error: requestError }] = await Promise.all([
    context.supabase.from("profiles").select("plan_key, plan_updated_at").eq("id", context.userId).maybeSingle(),
    context.supabase.from("plan_upgrade_requests").select("id, requested_plan, status, created_at, reviewed_at").order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (profileError || requestError) throw new Error("Your plan details could not be loaded.");
  return { plan: normalizePlanKey(profile?.plan_key), updatedAt: profile?.plan_updated_at ?? null, request };
});

export const requestPremiumUpgrade = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [{ data: profile, error: profileError }, { data: pendingRequest, error: requestError }] = await Promise.all([
    context.supabase.from("profiles").select("plan_key").eq("id", context.userId).maybeSingle(),
    context.supabase.from("plan_upgrade_requests").select("id").eq("status", "pending").limit(1).maybeSingle(),
  ]);
  if (profileError || requestError) throw new Error("Your plan details could not be loaded.");
  const pending = Boolean(pendingRequest);
  if (!canRequestPremiumUpgrade(normalizePlanKey(profile?.plan_key), pending)) throw new Error(pending ? "Your Premium upgrade request is already pending." : "Your account already has Premium access.");
  const { data, error } = await context.supabase.from("plan_upgrade_requests").insert({ owner_id: context.userId, requested_plan: "premium" }).select("id, requested_plan, status, created_at, reviewed_at").single();
  if (error?.code === "23505") throw new Error("Your Premium upgrade request is already pending.");
  if (error || !data) throw new Error("Your Premium upgrade request could not be submitted.");
  return data;
});

export const listAdminPlanUpgradeRequests = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdministrator(context);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("plan_upgrade_requests").select("id, owner_id, requested_plan, status, created_at, reviewed_at").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Upgrade requests could not be loaded.");
  return data;
});

export const reviewPlanUpgradeRequest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; status: unknown }) => ({ id: identifier(input.id), status: requestStatus(input.status) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.id || data.status === "pending") throw new Error("Choose an approval or rejection decision.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: request, error: requestError } = await supabaseAdmin.from("plan_upgrade_requests").select("id, owner_id, status").eq("id", data.id).maybeSingle();
  if (requestError || !request) throw new Error("This upgrade request is unavailable.");
  if (request.owner_id === context.userId) throw new Error("A different administrator must review your own Premium request.");
  const { error } = await supabaseAdmin.from("plan_upgrade_requests").update({ status: data.status, reviewed_by: context.userId, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", data.id);
  if (error) throw new Error("This upgrade request could not be reviewed.");
  if (data.status === "approved") {
    const { error: planError } = await supabaseAdmin.from("profiles").update({ plan_key: "premium", plan_updated_at: new Date().toISOString() }).eq("id", request.owner_id);
    if (planError) throw new Error("Premium access could not be applied.");
  }
  await recordActivity(context.userId, data.status, request.id, data.status);
  return { ok: true };
});