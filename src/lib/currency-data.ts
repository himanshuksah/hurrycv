export const currencyCodes = ["INR", "USD"] as const;
export type CurrencyCode = (typeof currencyCodes)[number];

export const currencyOptions: Record<CurrencyCode, { flag: string; label: string }> = {
  INR: { flag: "🇮🇳", label: "India · INR" },
  USD: { flag: "🇺🇸", label: "United States · USD" },
};

export function normalizeCurrency(value: unknown): CurrencyCode {
  return value === "USD" ? "USD" : "INR";
}

export function premiumLifetimePrice(currency: CurrencyCode): string {
  return currency === "USD" ? "$5" : "₹99";
}

export function freePlanPrice(currency: CurrencyCode): string {
  return currency === "USD" ? "$0" : "₹0";
}