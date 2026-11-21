import { createFileRoute } from "@tanstack/react-router";
import { FaqPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/faq")({ staticData: { sitemap: true }, head: () => pageHead("Frequently asked questions", "Find answers to common HurryCV questions.", "/faq"), component: FaqPage });