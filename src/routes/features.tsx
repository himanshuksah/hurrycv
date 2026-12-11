import { createFileRoute } from "@tanstack/react-router";
import { FeaturePage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/features")({ staticData: { sitemap: true }, head: () => pageHead("Features", "Explore Technical Himanshu CV Builder templates, CV import, editable sections, Live status, sharing, and PDF downloads.", "/features"), component: FeaturePage });