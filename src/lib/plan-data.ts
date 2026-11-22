export const planKeys = ["free", "premium"] as const;
export const upgradeRequestStatuses = ["pending", "approved", "rejected"] as const;

export type PlanKey = (typeof planKeys)[number];
export type UpgradeRequestStatus = (typeof upgradeRequestStatuses)[number];

export function normalizePlanKey(value: unknown): PlanKey {
  return value === "premium" ? "premium" : "free";
}

export function canRequestPremiumUpgrade(plan: PlanKey, pendingRequest: boolean): boolean {
  return plan === "free" && !pendingRequest;
}