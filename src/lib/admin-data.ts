export const adminCVDeleteConfirmation = "DELETE CV";
export const adminResumeDeleteConfirmation = "DELETE RESUME";
export const accountStatuses = ["active", "inactive", "suspended"] as const;
export const membershipPlans = ["free", "premium"] as const;
export const templateLayouts = ["sidebar", "editorial", "compact", "classic", "split", "executive", "profile", "monochrome", "dark"] as const;
export const templateAccents = ["blue", "cyan", "slate", "green", "navy"] as const;
export const templateAccessLevels = ["free", "premium"] as const;

export type AccountStatus = (typeof accountStatuses)[number];
export type MembershipPlan = (typeof membershipPlans)[number];
export type TemplateLayout = (typeof templateLayouts)[number];
export type TemplateAccent = (typeof templateAccents)[number];
export type TemplateAccessLevel = (typeof templateAccessLevels)[number];
export type AdminInviteInput = { displayName: string; email: string; password: string; plan: MembershipPlan; role: "admin" | "user" };

const clean = (value: unknown, maximum: number) => typeof value === "string" ? value.trim().slice(0, maximum) : "";
const slugify = (value: unknown) => clean(value, 80).toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const allowed = <Value extends string>(value: unknown, values: readonly Value[], fallback: Value): Value => values.includes(value as Value) ? value as Value : fallback;

export function isAdminDeleteConfirmed(value: unknown, confirmation: string): boolean {
  return typeof value === "string" && value.trim() === confirmation;
}

export function normalizeAccountStatus(value: unknown): AccountStatus {
  return allowed(value, accountStatuses, "active");
}

export function isAccountActive(value: unknown): boolean {
  return value === "active";
}

export function normalizeMembershipPlan(value: unknown): MembershipPlan {
  return allowed(value, membershipPlans, "free");
}

export function normalizeAdminInviteInput(value: Record<string, unknown>): AdminInviteInput {
  const displayName = clean(value["displayName"], 100);
  const email = clean(value["email"], 254).toLocaleLowerCase();
  const password = clean(value["password"], 72);
  return { displayName, email, password, plan: normalizeMembershipPlan(value["plan"]), role: value["role"] === "admin" ? "admin" : "user" };
}

export function isAdminInviteValid(value: AdminInviteInput): boolean {
  return value.displayName.length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email) && value.password.length >= 8;
}

export function membershipPlanAction(plan: MembershipPlan): "assign" | "revoke" {
  return plan === "premium" ? "revoke" : "assign";
}

export function adminTemplatePreview(value: Record<string, unknown>) {
  const normalized = normalizeTemplateInput(value);
  return { slug: normalized.slug || "template-preview", name: normalized.name || "New template", category: "Custom", description: "Administrator template preview", access: normalized.accessLevel, accent: normalized.accent, layout: normalized.layout };
}

export function normalizeTemplateInput(value: Record<string, unknown>) {
  return {
    id: clean(value["id"], 80),
    name: clean(value["name"], 80),
    slug: slugify(value["slug"] || value["name"]),
    description: clean(value["description"], 500),
    categoryId: clean(value["categoryId"], 80) || null,
    layout: allowed(value["layout"], templateLayouts, "sidebar"),
    accent: allowed(value["accent"], templateAccents, "blue"),
    accessLevel: allowed(value["accessLevel"], templateAccessLevels, "free"),
    thumbnailPath: clean(value["thumbnailPath"], 300) || null,
    isPublished: value["isPublished"] === true,
    isFeatured: value["isFeatured"] === true,
    isDefault: value["isDefault"] === true,
  };
}

export function exceptionalAccessExpiry(now = new Date()): string {
  return new Date(now.getTime() + 15 * 60 * 1000).toISOString();
}

export function isExceptionalAccessValid(expiresAt: string, now = new Date()): boolean {
  return new Date(expiresAt).getTime() > now.getTime();
}