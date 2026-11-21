import { createFileRoute } from "@tanstack/react-router";
import { CVEditorPage } from "@/components/cv-workspace";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/cvs/$cvId/edit")({
  staticData: { sitemap: false },
  head: () => pageHead("CV workspace", "Edit your private HurryCV document.", "/cvs/$cvId/edit", true),
  component: CVEditorRoute,
});

function CVEditorRoute() {
  const { cvId } = Route.useParams();
  return <CVEditorPage cvId={cvId} />;
}