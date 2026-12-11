import { describe, expect, it } from "vitest";

import { adminCVDeleteConfirmation, adminResumeDeleteConfirmation, adminTemplatePreview, exceptionalAccessExpiry, isAccountActive, isAdminDeleteConfirmed, isAdminInviteValid, isExceptionalAccessValid, membershipPlanAction, normalizeAccountStatus, normalizeAdminInviteInput, normalizeMembershipPlan, normalizeTemplateInput } from "@/lib/admin-data";

describe("administrator removal confirmations", () => {
  it("requires DELETE CV to remove a CV", () => {
    expect(isAdminDeleteConfirmed("DELETE CV", adminCVDeleteConfirmation)).toBe(true);
    expect(isAdminDeleteConfirmed("delete cv", adminCVDeleteConfirmation)).toBe(false);
  });

  it("requires DELETE RESUME to remove a private resume import", () => {
    expect(isAdminDeleteConfirmed("DELETE RESUME", adminResumeDeleteConfirmation)).toBe(true);
    expect(isAdminDeleteConfirmed("DELETE CV", adminResumeDeleteConfirmation)).toBe(false);
  });
});

describe("administrator account and template rules", () => {
  it("only allows supported account statuses", () => {
    expect(normalizeAccountStatus("suspended")).toBe("suspended");
    expect(normalizeAccountStatus("deleted")).toBe("active");
    expect(isAccountActive("active")).toBe(true);
    expect(isAccountActive("suspended")).toBe(false);
  });

  it("allows administrators to assign Premium or return a member to Free Forever", () => {
    expect(normalizeMembershipPlan("premium")).toBe("premium");
    expect(normalizeMembershipPlan("free")).toBe("free");
    expect(normalizeMembershipPlan("enterprise")).toBe("free");
    expect(membershipPlanAction("free")).toBe("assign");
    expect(membershipPlanAction("premium")).toBe("revoke");
  });

  it("validates an administrator-created invitation with a plan and role", () => {
    const invitation = normalizeAdminInviteInput({ displayName: "Asha Patel", email: "ASHA@example.com", password: "securepass123", plan: "premium", role: "admin" });
    expect(invitation).toEqual({ displayName: "Asha Patel", email: "asha@example.com", password: "securepass123", plan: "premium", role: "admin" });
    expect(isAdminInviteValid(invitation)).toBe(true);
    expect(isAdminInviteValid(normalizeAdminInviteInput({ displayName: "A", email: "not-an-email", password: "short" }))).toBe(false);
  });

  it("keeps template configuration within supported design options", () => {
    expect(normalizeTemplateInput({ name: "Focused CV", layout: "executive", accent: "navy", accessLevel: "premium", isPublished: true })).toMatchObject({ slug: "focused-cv", layout: "executive", accent: "navy", accessLevel: "premium", isPublished: true });
    expect(normalizeTemplateInput({ name: "Focused CV", layout: "poster", accent: "pink", accessLevel: "trial" })).toMatchObject({ layout: "sidebar", accent: "blue", accessLevel: "free" });
    expect(adminTemplatePreview({ name: "Focused CV", layout: "executive", accent: "navy", accessLevel: "premium" })).toMatchObject({ name: "Focused CV", layout: "executive", accent: "navy", access: "premium" });
  });

  it("expires exceptional private-CV access after fifteen minutes", () => {
    const now = new Date("2026-11-22T13:00:00.000Z");
    const expiry = exceptionalAccessExpiry(now);
    expect(expiry).toBe("2026-11-22T13:15:00.000Z");
    expect(isExceptionalAccessValid(expiry, new Date("2026-11-22T13:14:59.000Z"))).toBe(true);
    expect(isExceptionalAccessValid(expiry, new Date("2026-11-22T13:15:00.000Z"))).toBe(false);
  });
});