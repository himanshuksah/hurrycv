import { createFileRoute, notFound } from "@tanstack/react-router";
import { TemplateDetailPage, templates } from "@/components/public-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/templates/$slug")({
  staticData: { sitemap: true },
  head: ({ params }) => {
    const template = templates.find((item) => item.slug === params.slug);
    const name = template?.name ?? "Template";
    return pageHead(`${name} CV template`, `Preview the ${name} template from Technical Himanshu CV Builder.`, `/templates/${params.slug}`);
  },
  component: TemplatePreviewRoute,
});

function TemplatePreviewRoute() {
  const { slug } = Route.useParams();
  const template = templates.find((item) => item.slug === slug);
  if (!template) throw notFound();
  return <TemplateDetailPage template={template} />;
}