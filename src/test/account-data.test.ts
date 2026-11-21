import { describe, expect, it } from "vitest";
import { deletionConfirmation, isDeletionConfirmed } from "@/lib/account-data";

describe("account deletion confirmation", () => {
  it("requires the exact deletion confirmation phrase", () => {
    expect(isDeletionConfirmed(deletionConfirmation)).toBe(true);
    expect(isDeletionConfirmed("delete my account")).toBe(false);
  });
});