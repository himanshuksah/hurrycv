import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/about")({ staticData: { sitemap: true }, head: () => pageHead("About HurryCV", "Learn why HurryCV makes professional CVs feel simpler.", "/about"), component: AboutPage });