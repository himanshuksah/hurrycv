import { createFileRoute } from "@tanstack/react-router";
import { FullCVBuilderPage } from "@/components/cv-builder";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/cvs/$cvId/edit")({
  staticData: { sitemap: false },
  head: () => pageHead("CV workspace", "Edit your private HurryCV document.", "/cvs/$cvId/edit", true),
  component: CVBuilderRoute,
});

function CVBuilderRoute() {
  const { cvId } = Route.useParams();
  return <FullCVBuilderPage cvId={cvId} />;
}