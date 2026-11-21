import { createFileRoute } from "@tanstack/react-router";
import { HowItWorksPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/how-it-works")({ staticData: { sitemap: true }, head: () => pageHead("How it works", "See the simple process behind a polished HurryCV resume.", "/how-it-works"), component: HowItWorksPage });