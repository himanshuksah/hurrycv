import { createServerFn } from "@tanstack/react-start";

import { exceptionalAccessExpiry, isAdminInviteValid, isExceptionalAccessValid, normalizeAccountStatus, normalizeAdminInviteInput, normalizeMembershipPlan, normalizeTemplateInput } from "@/lib/admin-data";
import { readDocument } from "@/lib/cv-data";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";

const text = (value: unknown, maximum: number) => typeof value === "string" ? value.trim().slice(0, maximum) : "";
const identifier = (value: unknown) => text(value, 80);
const searchText = (value: unknown) => text(value, 120).toLocaleLowerCase();
const userRole = (value: unknown): "admin" | "user" => value === "admin" ? "admin" : "user";

async function assertAdministrator(context: { supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null; error: unknown }> }; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || data !== true) throw new Error("Administrator access is required.");
}

async function adminClient() { return (await import("@/integrations/supabase/client.server")).supabaseAdmin; }

async function recordActivity(actorId: string, action: string, entityType: string, entityId: string | null, metadata: Record<string, string | number | boolean | null>) {
  const supabaseAdmin = await adminClient();
  const { error } = await supabaseAdmin.from("activity_logs").insert({ actor_id: actorId, action, entity_type: entityType, entity_id: entityId, metadata });
  if (error) throw new Error("The administrator action could not be recorded.");
}

export const getAdminDashboard = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const [{ data: authData, error: usersError }, { data: profiles, error: profilesError }, cvs, downloads, imports, { data: templates, error: templatesError }, { data: activity }] = await Promise.all([
    supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    supabaseAdmin.from("profiles").select("id, account_status, last_active_at, plan_key"),
    supabaseAdmin.from("cvs").select("selected_template"),
    supabaseAdmin.from("cv_download_events").select("id", { count: "exact", head: true }),
    supabaseAdmin.from("resume_imports").select("id", { count: "exact", head: true }),
    supabaseAdmin.from("cv_templates").select("name, is_published, is_featured"),
    supabaseAdmin.from("activity_logs").select("id, action, entity_type, created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  if (usersError || profilesError || cvs.error || downloads.error || imports.error || templatesError) throw new Error("Administrator statistics could not be loaded.");
  const profileStatus = new Map((profiles ?? []).map((profile) => [profile.id, profile.account_status]));
  const premiumMembers = (profiles ?? []).filter((profile) => profile.plan_key === "premium").length;
  const managedTemplates = templates ?? [];
  const templateUseCounts = new Map<string, number>();
  for (const row of cvs.data ?? []) templateUseCounts.set(row.selected_template, (templateUseCounts.get(row.selected_template) ?? 0) + 1);
  const popularTemplates = [...templateUseCounts.entries()].sort((first, second) => second[1] - first[1]).slice(0, 3).map(([name, uses]) => ({ name, uses }));
  const totalUsers = authData.users.length;
  return {
    totalUsers,
    activeUsers: authData.users.filter((user) => profileStatus.get(user.id) === "active").length,
    premiumMembers,
    premiumConversionRate: totalUsers ? Math.round((premiumMembers / totalUsers) * 100) : 0,
    freeMembers: Math.max(0, totalUsers - premiumMembers),
    totalCVs: (cvs.data ?? []).length,
    templatesUsed: templateUseCounts.size,
    totalDownloads: downloads.count ?? 0,
    totalDocuments: imports.count ?? 0,
    publishedTemplates: managedTemplates.filter((template) => template.is_published).length,
    featuredTemplates: managedTemplates.filter((template) => template.is_featured).length,
    popularTemplates,
    recentActivity: activity ?? [],
  };
});

export const listAdminUsers = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { query?: unknown; status?: unknown }) => ({ query: searchText(input.query), status: text(input.status, 20) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const [{ data: authData, error: usersError }, { data: profiles, error: profilesError }, { data: roles, error: rolesError }] = await Promise.all([
    supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    supabaseAdmin.from("profiles").select("id, display_name, account_status, last_active_at, created_at, plan_key, plan_updated_at"),
    supabaseAdmin.from("user_roles").select("user_id, role"),
  ]);
  if (usersError || profilesError || rolesError) throw new Error("User accounts could not be loaded.");
  const profileById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
  const roleById = new Map((roles ?? []).map((role) => [role.user_id, role.role]));
  return authData.users.map((user) => {
    const profile = profileById.get(user.id);
    return { id: user.id, email: user.email ?? "", displayName: profile?.display_name ?? "", status: profile?.account_status ?? "active", role: roleById.get(user.id) ?? "user", planKey: profile?.plan_key === "premium" ? "premium" : "free", planUpdatedAt: profile?.plan_updated_at ?? null, createdAt: user.created_at, lastSignInAt: user.last_sign_in_at ?? null, lastActiveAt: profile?.last_active_at ?? null };
  }).filter((user) => (!data.status || user.status === data.status) && (!data.query || `${user.email} ${user.displayName} ${user.role}`.toLocaleLowerCase().includes(data.query)));
});

export const createAdminUser = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: Record<string, unknown>) => normalizeAdminInviteInput(input)).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!isAdminInviteValid(data)) throw new Error("Enter a name and valid email address.");
  const supabaseAdmin = await adminClient();
  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({ email: data.email, password: data.password, email_confirm: true, user_metadata: { display_name: data.displayName } });
  const invitedUser = created.user;
  if (createError || !invitedUser) throw new Error("This account could not be created. The email may already be registered.");
  const now = new Date().toISOString();
  const { error: profileError } = await supabaseAdmin.from("profiles").upsert({ id: invitedUser.id, display_name: data.displayName, account_status: "active", plan_key: data.plan, plan_updated_at: now, last_active_at: now }, { onConflict: "id" });
  if (profileError) throw new Error("The invited account could not be prepared.");
  const { error: removeRoleError } = await supabaseAdmin.from("user_roles").delete().eq("user_id", invitedUser.id);
  if (removeRoleError) throw new Error("The invited account role could not be prepared.");
  const { error: roleError } = await supabaseAdmin.from("user_roles").insert({ user_id: invitedUser.id, role: data.role });
  if (roleError) throw new Error("The invited account role could not be saved.");
  await recordActivity(context.userId, "created", "user_account", invitedUser.id, { email: data.email, plan: data.plan, role: data.role });
  return { id: invitedUser.id, email: data.email, displayName: data.displayName };
});

export const updateAdminUser = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; status: unknown; role: unknown }) => ({ id: identifier(input.id), status: normalizeAccountStatus(input.status), role: userRole(input.role) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.id) throw new Error("Choose an account first.");
  if (data.id === context.userId && data.role !== "admin") throw new Error("You cannot remove your own administrator role.");
  const supabaseAdmin = await adminClient();
  const shouldBlock = data.status !== "active";
  const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(data.id, { ban_duration: shouldBlock ? "876000h" : "none" });
  if (authError) throw new Error("This account status could not be updated.");
  const { error: profileError } = await supabaseAdmin.from("profiles").upsert({ id: data.id, account_status: data.status, last_active_at: new Date().toISOString() }, { onConflict: "id" });
  if (profileError) throw new Error("This account status could not be saved.");
  const { error: removeRoleError } = await supabaseAdmin.from("user_roles").delete().eq("user_id", data.id);
  if (removeRoleError) throw new Error("This account role could not be updated.");
  const { error: roleError } = await supabaseAdmin.from("user_roles").insert({ user_id: data.id, role: data.role });
  if (roleError) throw new Error("This account role could not be saved.");
  await recordActivity(context.userId, "updated", "user_account", data.id, { status: data.status, role: data.role });
  return { ok: true };
});

export const updateAdminMembership = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; plan: unknown }) => ({ id: identifier(input.id), plan: normalizeMembershipPlan(input.plan) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.id) throw new Error("Choose an account first.");
  const supabaseAdmin = await adminClient();
  const reviewedAt = new Date().toISOString();
  const { data: profile, error } = await supabaseAdmin.from("profiles").upsert({ id: data.id, plan_key: data.plan, plan_updated_at: reviewedAt }, { onConflict: "id" }).select("id, plan_key, plan_updated_at").single();
  if (error || !profile || profile.plan_key !== data.plan) throw new Error("This membership plan could not be updated.");
  const { error: pendingRequestError } = await supabaseAdmin.from("plan_upgrade_requests").update({ status: data.plan === "premium" ? "approved" : "rejected", reviewed_by: context.userId, reviewed_at: reviewedAt, updated_at: reviewedAt }).eq("owner_id", data.id).eq("status", "pending");
  if (pendingRequestError) throw new Error("The related upgrade request could not be updated.");
  await recordActivity(context.userId, data.plan === "premium" ? "assigned" : "revoked", "membership_plan", data.id, { plan: data.plan });
  return { ok: true, plan: normalizeMembershipPlan(profile.plan_key), updatedAt: profile.plan_updated_at };
});

export const deleteAdminUser = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: identifier(input.id) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.id || data.id === context.userId) throw new Error("You cannot permanently remove your own account here.");
  const supabaseAdmin = await adminClient();
  const { data: imports, error: importsError } = await supabaseAdmin.from("resume_imports").select("file_path").eq("owner_id", data.id);
  if (importsError) throw new Error("This account's uploaded documents could not be checked.");
  const paths = (imports ?? []).map((entry) => entry.file_path);
  if (paths.length) await supabaseAdmin.storage.from("resume-imports").remove(paths);
  const deletions = await Promise.all([
    supabaseAdmin.from("cv_ai_suggestions").delete().eq("owner_id", data.id),
    supabaseAdmin.from("cv_share_recipients").delete().eq("owner_id", data.id),
    supabaseAdmin.from("resume_imports").delete().eq("owner_id", data.id),
    supabaseAdmin.from("cv_download_events").delete().eq("owner_id", data.id),
    supabaseAdmin.from("account_deletion_requests").delete().eq("owner_id", data.id),
    supabaseAdmin.from("cvs").delete().eq("owner_id", data.id),
  ]);
  if (deletions.some((result) => result.error)) throw new Error("The account data could not be removed.");
  const { error } = await supabaseAdmin.auth.admin.deleteUser(data.id);
  if (error) throw new Error("This account could not be permanently removed.");
  await recordActivity(context.userId, "deleted", "user_account", data.id, { privateDataRemoved: true });
  return { ok: true };
});

export const listAdminTemplateCategories = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const { data, error } = await supabaseAdmin.from("cv_template_categories").select("id, name, slug, description, is_active, sort_order").order("sort_order").order("name");
  if (error) throw new Error("Template categories could not be loaded.");
  return data;
});

export const saveAdminTemplateCategory = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id?: unknown; name: unknown; slug: unknown; description?: unknown; isActive?: unknown; sortOrder?: unknown }) => ({ id: identifier(input.id), name: text(input.name, 80), slug: text(input.slug, 80).toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), description: text(input.description, 300), isActive: input.isActive !== false, sortOrder: typeof input.sortOrder === "number" ? Math.max(0, Math.round(input.sortOrder)) : 0 })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.name || !data.slug) throw new Error("Add a category name and URL label.");
  const supabaseAdmin = await adminClient();
  const payload = { name: data.name, slug: data.slug, description: data.description, is_active: data.isActive, sort_order: data.sortOrder, updated_at: new Date().toISOString() };
  const { error } = data.id ? await supabaseAdmin.from("cv_template_categories").update(payload).eq("id", data.id) : await supabaseAdmin.from("cv_template_categories").insert(payload);
  if (error) throw new Error("This category could not be saved.");
  await recordActivity(context.userId, data.id ? "updated" : "created", "template_category", data.id || null, { name: data.name });
  return { ok: true };
});

export const listAdminTemplates = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const { data, error } = await supabaseAdmin.from("cv_templates").select("id, slug, name, description, category_id, layout_key, accent_key, thumbnail_path, is_published, is_featured, access_level, is_default, created_at, cv_template_categories(name)").order("created_at", { ascending: false });
  if (error) throw new Error("Managed templates could not be loaded.");
  return data;
});

export const saveAdminTemplate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: Record<string, unknown>) => normalizeTemplateInput(input)).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.name || !data.slug) throw new Error("Add a template name and URL label.");
  const supabaseAdmin = await adminClient();
  if (data.isDefault) {
    const { error: defaultError } = await supabaseAdmin.from("cv_templates").update({ is_default: false }).eq("is_default", true);
    if (defaultError) throw new Error("The previous default template could not be updated.");
  }
  const payload = { slug: data.slug, name: data.name, description: data.description, category_id: data.categoryId, layout_key: data.layout, accent_key: data.accent, thumbnail_path: data.thumbnailPath, is_published: data.isPublished, is_featured: data.isFeatured, access_level: data.accessLevel, is_default: data.isDefault, updated_at: new Date().toISOString() };
  const { data: saved, error } = data.id ? await supabaseAdmin.from("cv_templates").update(payload).eq("id", data.id).select("id").single() : await supabaseAdmin.from("cv_templates").insert({ ...payload, created_by: context.userId }).select("id").single();
  if (error || !saved) throw new Error("This template could not be saved.");
  await recordActivity(context.userId, data.id ? "updated" : "created", "cv_template", saved.id, { name: data.name, published: data.isPublished });
  return saved;
});

export const deleteAdminTemplate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: identifier(input.id) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const { data: template, error: fetchError } = await supabaseAdmin.from("cv_templates").select("thumbnail_path, name").eq("id", data.id).maybeSingle();
  if (fetchError || !template) throw new Error("This template is unavailable.");
  if (template.thumbnail_path) await supabaseAdmin.storage.from("template-thumbnails").remove([template.thumbnail_path]);
  const { error } = await supabaseAdmin.from("cv_templates").delete().eq("id", data.id);
  if (error) throw new Error("This template could not be removed.");
  await recordActivity(context.userId, "deleted", "cv_template", data.id, { name: template.name });
  return { ok: true };
});

export const listAdminCVs = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { query?: unknown }) => ({ query: searchText(input.query) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const { data: rows, error } = await supabaseAdmin.from("cvs").select("id, owner_id, title, completion, selected_template, target_country, is_public, archived_at, updated_at").order("updated_at", { ascending: false }).limit(150);
  if (error) throw new Error("CV records could not be loaded.");
  return rows.filter((row) => !data.query || `${row.title} ${row.target_country} ${row.selected_template}`.toLocaleLowerCase().includes(data.query));
});

export const grantAdminCVAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { cvId: unknown; reason: unknown }) => ({ cvId: identifier(input.cvId), reason: text(input.reason, 600) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.cvId || data.reason.length < 10) throw new Error("Explain why this private CV needs an exceptional review.");
  const supabaseAdmin = await adminClient();
  const expiresAt = exceptionalAccessExpiry();
  const { error } = await supabaseAdmin.from("cv_exceptional_access").insert({ cv_id: data.cvId, administrator_id: context.userId, reason: data.reason, expires_at: expiresAt });
  if (error) throw new Error("Exceptional access could not be granted.");
  await recordActivity(context.userId, "granted", "cv_exceptional_access", data.cvId, { expiresAt, reason: data.reason });
  return { expiresAt };
});

export const getAdminCV = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown }) => ({ id: identifier(input.id) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const { data: grant, error: grantError } = await supabaseAdmin.from("cv_exceptional_access").select("expires_at").eq("cv_id", data.id).eq("administrator_id", context.userId).gt("expires_at", new Date().toISOString()).order("expires_at", { ascending: false }).limit(1).maybeSingle();
  if (grantError || !grant || !isExceptionalAccessValid(grant.expires_at)) throw new Error("Request an exceptional-access grant before opening private CV content.");
  const { data: row, error } = await supabaseAdmin.from("cvs").select("id, title, document, selected_template, updated_at").eq("id", data.id).maybeSingle();
  if (error || !row) throw new Error("This CV is unavailable.");
  await recordActivity(context.userId, "viewed", "private_cv", data.id, { expiresAt: grant.expires_at });
  return { ...row, document: readDocument(row.document), expiresAt: grant.expires_at };
});

export const listAdminContent = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const [pages, faqs, messages] = await Promise.all([
    supabaseAdmin.from("public_page_content").select("id, page_key, title, body, is_published, updated_at").order("page_key"),
    supabaseAdmin.from("faq_entries").select("id, question, answer, is_published, sort_order, updated_at").order("sort_order").order("created_at"),
    supabaseAdmin.from("contact_messages").select("id, sender_name, sender_email, subject, message, status, created_at").order("created_at", { ascending: false }).limit(100),
  ]);
  if (pages.error || faqs.error || messages.error) throw new Error("Content records could not be loaded.");
  return { pages: pages.data, faqs: faqs.data, messages: messages.data };
});

export const saveAdminPage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id?: unknown; pageKey: unknown; title: unknown; body: unknown; isPublished?: unknown }) => ({ id: identifier(input.id), pageKey: text(input.pageKey, 80).toLocaleLowerCase().replace(/[^a-z0-9-]+/g, "-"), title: text(input.title, 160), body: text(input.body, 10000), isPublished: input.isPublished !== false })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.pageKey || !data.title) throw new Error("Add a page label and title.");
  const supabaseAdmin = await adminClient();
  const payload = { page_key: data.pageKey, title: data.title, body: data.body, is_published: data.isPublished, updated_by: context.userId, updated_at: new Date().toISOString() };
  const { error } = data.id ? await supabaseAdmin.from("public_page_content").update(payload).eq("id", data.id) : await supabaseAdmin.from("public_page_content").insert(payload);
  if (error) throw new Error("This page content could not be saved.");
  await recordActivity(context.userId, data.id ? "updated" : "created", "public_page", data.id || null, { pageKey: data.pageKey });
  return { ok: true };
});

export const saveAdminFaq = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id?: unknown; question: unknown; answer: unknown; isPublished?: unknown; sortOrder?: unknown }) => ({ id: identifier(input.id), question: text(input.question, 300), answer: text(input.answer, 4000), isPublished: input.isPublished !== false, sortOrder: typeof input.sortOrder === "number" ? Math.max(0, Math.round(input.sortOrder)) : 0 })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.question || !data.answer) throw new Error("Add both an FAQ question and answer.");
  const supabaseAdmin = await adminClient();
  const payload = { question: data.question, answer: data.answer, is_published: data.isPublished, sort_order: data.sortOrder, updated_by: context.userId, updated_at: new Date().toISOString() };
  const { error } = data.id ? await supabaseAdmin.from("faq_entries").update(payload).eq("id", data.id) : await supabaseAdmin.from("faq_entries").insert(payload);
  if (error) throw new Error("This FAQ could not be saved.");
  await recordActivity(context.userId, data.id ? "updated" : "created", "faq", data.id || null, { question: data.question });
  return { ok: true };
});

export const updateAdminContactMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { id: unknown; status: unknown }) => ({ id: identifier(input.id), status: ["new", "in_progress", "resolved"].includes(text(input.status, 20)) ? text(input.status, 20) : "new" })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const { error } = await supabaseAdmin.from("contact_messages").update({ status: data.status, handled_by: context.userId, handled_at: new Date().toISOString() }).eq("id", data.id);
  if (error) throw new Error("This enquiry status could not be updated.");
  await recordActivity(context.userId, "updated", "contact_message", data.id, { status: data.status });
  return { ok: true };
});

export const getAdminSettings = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const [site, email] = await Promise.all([supabaseAdmin.from("site_settings").select("setting_key, setting_value, updated_at").order("setting_key"), supabaseAdmin.from("email_settings").select("setting_key, enabled, sender_name, reply_to_email, updated_at").order("setting_key")]);
  if (site.error || email.error) throw new Error("Settings could not be loaded.");
  return { site: site.data, email: email.data };
});

export const saveAdminSetting = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { key: unknown; value: unknown }) => ({ key: text(input.key, 80), value: input.value })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.key || typeof data.value !== "object" || data.value === null) throw new Error("Enter a setting label and value.");
  const supabaseAdmin = await adminClient();
  const { error } = await supabaseAdmin.from("site_settings").upsert({ setting_key: data.key, setting_value: data.value as Json, updated_by: context.userId, updated_at: new Date().toISOString() });
  if (error) throw new Error("This setting could not be saved.");
  await recordActivity(context.userId, "updated", "site_setting", null, { key: data.key });
  return { ok: true };
});

export const saveAdminEmailSetting = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { key: unknown; enabled: unknown; senderName: unknown; replyToEmail: unknown }) => ({ key: text(input.key, 80), enabled: input.enabled === true, senderName: text(input.senderName, 120), replyToEmail: text(input.replyToEmail, 254) })).handler(async ({ data, context }) => {
  await assertAdministrator(context);
  if (!data.key) throw new Error("Enter an email setting label.");
  const supabaseAdmin = await adminClient();
  const { error } = await supabaseAdmin.from("email_settings").upsert({ setting_key: data.key, enabled: data.enabled, sender_name: data.senderName || "HurryCV", reply_to_email: data.replyToEmail, updated_by: context.userId, updated_at: new Date().toISOString() });
  if (error) throw new Error("This email setting could not be saved.");
  await recordActivity(context.userId, "updated", "email_setting", null, { key: data.key, enabled: data.enabled });
  return { ok: true };
});

export const listAdminActivity = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const { data, error } = await supabaseAdmin.from("activity_logs").select("id, actor_id, action, entity_type, entity_id, metadata, created_at").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Activity history could not be loaded.");
  return data;
});

export const getAdminSystemHealth = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdministrator(context);
  const supabaseAdmin = await adminClient();
  const checks = await Promise.all([supabaseAdmin.from("profiles").select("id", { count: "exact", head: true }), supabaseAdmin.from("cvs").select("id", { count: "exact", head: true }), supabaseAdmin.from("cv_templates").select("id", { count: "exact", head: true })]);
  if (checks.some((check) => check.error)) throw new Error("A database health check failed.");
  return { database: "operational", checkedAt: new Date().toISOString(), checks: ["Accounts", "CV library", "Template catalogue"] };
});