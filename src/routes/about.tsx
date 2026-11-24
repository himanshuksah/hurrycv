import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/about")({ staticData: { sitemap: true }, head: () => pageHead("About HurryCV", "Learn how HurryCV turns your experience into an editable, professional CV.", "/about"), component: AboutPage });