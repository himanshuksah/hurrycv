import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/about")({ staticData: { sitemap: true }, head: () => pageHead("About Technical Himanshu CV Builder", "Learn how Technical Himanshu CV Builder helps job seekers build, edit, download, and share a professional CV with confidence.", "/about"), component: AboutPage });