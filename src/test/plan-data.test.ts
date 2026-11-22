import { describe, expect, it } from "vitest";

import { canRequestPremiumUpgrade, normalizePlanKey } from "@/lib/plan-data";
import { currencyOptions, freePlanPrice, normalizeCurrency, premiumLifetimePrice } from "@/lib/currency-data";

describe("Free Forever plan access", () => {
  it("assigns Free Forever for unknown plans", () => {
    expect(normalizePlanKey("premium")).toBe("premium");
    expect(normalizePlanKey("enterprise")).toBe("free");
  });

  it("allows only one pending Premium request while the user is free", () => {
    expect(canRequestPremiumUpgrade("free", false)).toBe(true);
    expect(canRequestPremiumUpgrade("free", true)).toBe(false);
    expect(canRequestPremiumUpgrade("premium", false)).toBe(false);
  });
});

describe("lifetime Premium currency display", () => {
  it("shows ₹99 in INR and $5 in USD", () => {
    expect(premiumLifetimePrice("INR")).toBe("₹99");
    expect(premiumLifetimePrice("USD")).toBe("$5");
    expect(freePlanPrice("INR")).toBe("₹0");
    expect(freePlanPrice("USD")).toBe("$0");
    expect(currencyOptions.INR.flag).toBe("🇮🇳");
    expect(currencyOptions.USD.flag).toBe("🇺🇸");
    expect(normalizeCurrency("EUR")).toBe("INR");
    expect(normalizeCurrency(null)).toBe("INR");
  });
});