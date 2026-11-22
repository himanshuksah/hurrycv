import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/refund-returns")({
  staticData: { sitemap: true },
  head: () => pageHead("Refund & Return", "Read the HurryCV refund and return policy.", "/refund-returns"),
  component: () => <LegalPage title="Refund & Return" updated="November 22, 2026" sections={[
    { heading: "Current free service", content: "HurryCV is currently free to use for building, editing, and downloading your CV. Because there is no paid subscription, purchase, or physical product at this time, there is no refund or return process to apply." },
    { heading: "Future paid features", content: "If HurryCV introduces paid plans or other paid features, we will publish clear pricing, billing, cancellation, and refund terms before payment is requested. Those terms will explain what is eligible for a refund and how to request one." },
    { heading: "Questions", content: "If you have a question about this policy or a future purchase, contact us through the HurryCV contact page and include the details of your question." },
  ]} />,
});