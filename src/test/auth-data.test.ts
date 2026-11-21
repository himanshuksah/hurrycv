import { describe, expect, it } from "vitest";

import { canUseExistingRecoverySession, getResetLinkState, validateSignUp } from "@/lib/auth-data";

describe("sign-up validation", () => {
  it("accepts a named account with matching password confirmation", () => {
    const result = validateSignUp({
      name: "Asha Patel",
      email: "asha@example.com",
      password: "securepass123",
      confirmPassword: "securepass123",
    });

    expect(result.success).toBe(true);
  });

  it("rejects a different password confirmation", () => {
    const result = validateSignUp({
      name: "Asha Patel",
      email: "asha@example.com",
      password: "securepass123",
      confirmPassword: "differentpass123",
    });

    expect(result.success).toBe(false);
  });
});

describe("password-reset links", () => {
  it("identifies an expired recovery link", () => {
    expect(getResetLinkState("#error=access_denied&error_code=otp_expired&type=recovery")).toBe("expired");
  });

  it("accepts an active recovery link", () => {
    expect(getResetLinkState("#access_token=token&type=recovery")).toBe("ready");
  });

  it("keeps a recovery form available when the opened link has already established a session", () => {
    expect(canUseExistingRecoverySession("expired", true, true)).toBe(true);
  });

  it("does not treat an expired link as usable without a recorded recovery session", () => {
    expect(canUseExistingRecoverySession("expired", true, false)).toBe(false);
  });
});