import { createFileRoute } from "@tanstack/react-router";
import { FaqPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/faq")({ staticData: { sitemap: true }, head: () => pageHead("Frequently asked questions", "Find Technical Himanshu CV Builder answers about templates, importing, plans, Live CVs, sharing, privacy, and PDF downloads.", "/faq"), component: FaqPage });