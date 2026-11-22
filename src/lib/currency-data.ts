export const currencyCodes = ["INR", "USD"] as const;
export type CurrencyCode = (typeof currencyCodes)[number];

export function normalizeCurrency(value: unknown): CurrencyCode {
  return value === "USD" ? "USD" : "INR";
}

export function premiumLifetimePrice(currency: CurrencyCode): string {
  return currency === "USD" ? "$5" : "₹99";
}