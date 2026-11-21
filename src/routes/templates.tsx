import { createFileRoute } from "@tanstack/react-router";
import { TemplatesPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/templates")({ head: () => pageHead("CV templates", "Explore original HurryCV layouts for every professional direction.", "/templates"), component: TemplatesPage });