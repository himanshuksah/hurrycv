import { describe, expect, it } from "vitest";

import { validateSignUp } from "@/lib/auth-data";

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