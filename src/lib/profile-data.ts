export type ProfileInput = {
  displayName: string;
  locale: string;
};

const localePattern = /^[a-z]{2,3}(?:-[A-Z]{2})?$/;

export function normalizeProfileInput(input: { displayName: unknown; locale: unknown }): ProfileInput {
  const displayName = typeof input.displayName === "string" ? input.displayName.trim().replace(/\s+/g, " ").slice(0, 80) : "";
  const candidateLocale = typeof input.locale === "string" ? input.locale.trim().slice(0, 12) : "";
  return { displayName, locale: localePattern.test(candidateLocale) ? candidateLocale : "en" };
}