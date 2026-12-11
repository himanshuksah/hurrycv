import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/refund-returns")({
  staticData: { sitemap: true },
  head: () => pageHead("Refund & Return", "Read the Technical Himanshu CV Builder refund and return policy.", "/refund-returns"),
  component: () => <LegalPage title="Refund & Return" updated="November 22, 2026" sections={[
    { heading: "Free Forever", content: "Technical Himanshu CV Builder remains free to use for building, editing, importing, and downloading your CV. Every new account begins on the Free Forever plan." },
    { heading: "Premium lifetime access", content: "Premium is displayed as a one-time lifetime upgrade of ₹99 in INR or $5 in USD, with access to every free and paid template. Checkout is not yet active, so no payment is currently collected." },
    { heading: "Questions", content: "If you have a question about this policy or a future purchase, contact us through the Technical Himanshu CV Builder contact page and include the details of your question." },
  ]} />,
});