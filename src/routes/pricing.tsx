import { createFileRoute } from "@tanstack/react-router";

import { PricingPage } from "@/components/pricing-page";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/pricing")({
  staticData: { sitemap: true },
  head: () => pageHead("Pricing", "Compare HurryCV Free Forever and Premium plans.", "/pricing"),
  component: PricingPage,
});