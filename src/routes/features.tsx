import { createFileRoute } from "@tanstack/react-router";
import { FeaturePage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/features")({ staticData: { sitemap: true }, head: () => pageHead("Features", "See how HurryCV helps you create a focused, professional CV.", "/features"), component: FeaturePage });