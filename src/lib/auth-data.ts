import { z } from "zod";

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100, "Name must be 100 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address.").max(255, "Email must be 255 characters or fewer."),
  password: z.string().min(8, "Use at least 8 characters for your password.").max(72, "Password must be 72 characters or fewer."),
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export type SignUpInput = z.infer<typeof signUpSchema>;

export function validateSignUp(input: SignUpInput) {
  return signUpSchema.safeParse(input);
}

export type ResetLinkState = "ready" | "expired" | "invalid";

export function getResetLinkState(hash: string): ResetLinkState {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  if (params.get("error_code") === "otp_expired") return "expired";
  if (params.get("type") === "recovery") return "ready";
  return "invalid";
}

export function canUseExistingRecoverySession(
  linkState: ResetLinkState,
  hasSession: boolean,
  hasRecoveryMarker: boolean,
): boolean {
  return hasSession && (linkState === "ready" || hasRecoveryMarker);
}