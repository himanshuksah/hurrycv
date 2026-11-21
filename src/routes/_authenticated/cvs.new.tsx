import { createFileRoute } from "@tanstack/react-router";
import { NewCVPage } from "@/components/cv-workspace";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/cvs/new")({
  staticData: { sitemap: false },
  head: () => pageHead("Create CV", "Start a private, editable HurryCV document.", "/cvs/new", true),
  component: NewCVPage,
});