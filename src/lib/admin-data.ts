export const adminCVDeleteConfirmation = "DELETE CV";
export const adminResumeDeleteConfirmation = "DELETE RESUME";

export function isAdminDeleteConfirmed(value: unknown, confirmation: string): boolean {
  return typeof value === "string" && value.trim() === confirmation;
}