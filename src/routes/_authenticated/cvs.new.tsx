import { createFileRoute } from "@tanstack/react-router";
import { NewCVPage } from "@/components/cv-workspace";
import { pageHead } from "@/lib/seo";
import { templates } from "@/lib/template-data";

export const Route = createFileRoute("/_authenticated/cvs/new")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({ ...(typeof search["template"] === "string" ? { template: search["template"] } : {}), ...(search["import"] === true ? { import: true } : {}) }),
  head: () => pageHead("Create CV", "Start a private, editable HurryCV document.", "/cvs/new", true),
  component: NewCVRoute,
});

function NewCVRoute() {
  const { template, import: startWithImport } = Route.useSearch();
  const selectedTemplate = templates.find((item) => item.slug === template)?.slug;
  return <NewCVPage {...(selectedTemplate ? { selectedTemplate } : {})} {...(startWithImport ? { startWithImport: true } : {})} />;
}