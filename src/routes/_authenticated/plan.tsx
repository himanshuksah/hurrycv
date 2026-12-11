import { createFileRoute } from "@tanstack/react-router";

import { PlanPage } from "@/components/plan-page";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/plan")({
  staticData: { sitemap: false },
  head: () => pageHead("Your Technical Himanshu CV Builder plan", "View your private Technical Himanshu CV Builder plan, compare lifetime Premium access, and manage your upgrade request.", "/plan", true),
  component: PlanPage,
});