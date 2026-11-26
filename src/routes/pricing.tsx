import { createFileRoute } from "@tanstack/react-router";

import { PricingPage } from "@/components/pricing-page";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/pricing")({
  staticData: { sitemap: true },
  head: () => pageHead("HurryCV Pricing", "Compare Free Forever and lifetime Premium access, including every HurryCV template for ₹99 or $5.", "/pricing"),
  component: PricingPage,
});