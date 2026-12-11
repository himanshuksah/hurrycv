import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/auth-pages";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({ staticData: { sitemap: false }, head: () => pageHead("Reset password", "Securely reset your Technical Himanshu CV Builder password.", "/reset-password", true), component: ResetPasswordPage });