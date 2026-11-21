import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/refund-returns")({
  staticData: { sitemap: true },
  head: () => pageHead("Refund & Return", "Read the future HurryCV refund and return policy.", "/refund-returns"),
  component: () => <LegalPage title="Refund & Return" updated="November 21, 2026" sections={[
    { heading: "Premium plans", content: "HurryCV does not currently offer paid plans. This page will set out clear refund and cancellation terms before any premium subscription becomes available." },
    { heading: "Updates to this policy", content: "We will update this page before launching premium features, and any changes will be presented with a revised effective date." },
  ]} />,
});