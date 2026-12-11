import { createFileRoute } from "@tanstack/react-router";
import { FullCVBuilderPage } from "@/components/cv-builder";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/cvs/$cvId/edit")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({ ...(search["import"] === true ? { import: true } : {}) }),
  head: () => pageHead("CV workspace", "Edit your private Technical Himanshu CV Builder document.", "/cvs/$cvId/edit", true),
  component: CVBuilderRoute,
});

function CVBuilderRoute() {
  const { cvId } = Route.useParams();
  const { import: prioritizeImport } = Route.useSearch();
  return <FullCVBuilderPage cvId={cvId} {...(prioritizeImport ? { prioritizeImport: true } : {})} />;
}