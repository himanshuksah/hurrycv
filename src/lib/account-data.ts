export const deletionConfirmation = "DELETE MY ACCOUNT";

export function isDeletionConfirmed(value: unknown): boolean {
  return typeof value === "string" && value.trim() === deletionConfirmation;
}