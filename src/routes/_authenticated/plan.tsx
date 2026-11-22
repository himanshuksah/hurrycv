import { createFileRoute } from "@tanstack/react-router";

import { PlanPage } from "@/components/plan-page";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/plan")({
  staticData: { sitemap: false },
  head: () => pageHead("Your plan", "View your current HurryCV plan and request Premium access.", "/plan", true),
  component: PlanPage,
});