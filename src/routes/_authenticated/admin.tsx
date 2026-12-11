import { createFileRoute } from "@tanstack/react-router";

import { AdminWorkspace } from "@/components/admin-workspace";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  head: () => pageHead("Technical Himanshu CV Builder administration", "Secure Technical Himanshu CV Builder administration for accounts, templates, content, and operations.", "/admin", true),
  component: AdminWorkspace,
});