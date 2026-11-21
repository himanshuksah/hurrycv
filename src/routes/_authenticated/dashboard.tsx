import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/cv-dashboard";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard")({ staticData: { sitemap: false }, head: () => pageHead("Dashboard", "Your private HurryCV workspace.", "/dashboard"), component: DashboardPage });