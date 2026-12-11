import { createFileRoute } from "@tanstack/react-router";
import { HowItWorksPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/how-it-works")({ staticData: { sitemap: true }, head: () => pageHead("How it works", "See how to choose a template, add your details, mark a CV Live, and download a Technical Himanshu CV Builder PDF.", "/how-it-works"), component: HowItWorksPage });