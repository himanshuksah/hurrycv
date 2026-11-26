import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/about")({ staticData: { sitemap: true }, head: () => pageHead("About HurryCV", "Learn how HurryCV helps job seekers build, edit, download, and share a professional CV with confidence.", "/about"), component: AboutPage });