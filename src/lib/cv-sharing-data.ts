export function normalizeShareEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase().slice(0, 255) : "";
}

export function isShareEmail(value: unknown): boolean {
  const email = normalizeShareEmail(value);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}