import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/cv-dashboard";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({ ...(search["import"] === true ? { import: true } : {}) }),
  head: () => pageHead("Dashboard", "Your private Technical Himanshu CV Builder workspace.", "/dashboard"),
  component: DashboardRoute,
});

function DashboardRoute() {
  const { import: openImport } = Route.useSearch();
  return <DashboardPage {...(openImport ? { openImport: true } : {})} />;
}