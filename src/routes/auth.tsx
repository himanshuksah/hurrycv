import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/auth-pages";
import { pageHead } from "@/lib/seo";
import { templates } from "@/lib/template-data";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({ ...(typeof search["template"] === "string" && templates.some((item) => item.slug === search["template"]) ? { template: search["template"] } : {}), ...(search["import"] === true ? { import: true } : {}) }),
  head: () => pageHead("Sign in", "Sign in or create your secure Technical Himanshu CV Builder account.", "/auth", true),
  component: AuthRoute,
});

function AuthRoute() {
  const { template, import: startWithImport } = Route.useSearch();
  return <AuthPage {...(template ? { selectedTemplate: template } : {})} {...(startWithImport ? { startWithImport: true } : {})} />;
}