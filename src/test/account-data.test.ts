import { describe, expect, it } from "vitest";
import { deletionConfirmation, isDeletionConfirmed } from "@/lib/account-data";
import { normalizeProfileInput } from "@/lib/profile-data";

describe("account deletion confirmation", () => {
  it("requires the exact deletion confirmation phrase", () => {
    expect(isDeletionConfirmed(deletionConfirmation)).toBe(true);
    expect(isDeletionConfirmed("delete my account")).toBe(false);
  });
});

describe("profile preferences", () => {
  it("normalizes a display name and only retains a valid locale", () => {
    expect(normalizeProfileInput({ displayName: "  Asha   Patel  ", locale: "en-IN" })).toEqual({ displayName: "Asha Patel", locale: "en-IN" });
    expect(normalizeProfileInput({ displayName: 42, locale: "not a locale" })).toEqual({ displayName: "", locale: "en" });
  });
});