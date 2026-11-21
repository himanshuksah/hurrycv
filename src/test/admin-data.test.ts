import { describe, expect, it } from "vitest";

import { adminCVDeleteConfirmation, adminResumeDeleteConfirmation, isAdminDeleteConfirmed } from "@/lib/admin-data";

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