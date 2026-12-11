export const planKeys = ["free", "premium"] as const;
export const upgradeRequestStatuses = ["pending", "approved", "rejected"] as const;

export type PlanKey = (typeof planKeys)[number];
export type UpgradeRequestStatus = (typeof upgradeRequestStatuses)[number];

export const freeCVLimit = 1;
export const freeTemplateLimit = 3;

export function normalizePlanKey(value: unknown): PlanKey {
  return value === "premium" ? "premium" : "free";
}

export function canRequestPremiumUpgrade(plan: PlanKey, pendingRequest: boolean): boolean {
  return plan === "free" && !pendingRequest;
}

export function canCreateCV(plan: PlanKey, ownedCVCount: number): boolean {
  return plan === "premium" || ownedCVCount < freeCVLimit;
}

export function canDownloadTemplate(plan: PlanKey, templateAccess: "free" | "premium"): boolean {
  return plan === "premium" || templateAccess === "free";
}

export function canShareTemplate(templateAccess: "free" | "premium"): boolean {
  return templateAccess === "free";
}