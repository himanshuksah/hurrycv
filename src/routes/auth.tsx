import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/auth-pages";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/auth")({ staticData: { sitemap: false }, head: () => pageHead("Sign in", "Sign in or create your secure HurryCV account.", "/auth", true), component: AuthPage });