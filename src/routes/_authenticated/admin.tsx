import { createFileRoute } from "@tanstack/react-router";

import { AdminWorkspace } from "@/components/admin-workspace";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  head: () => pageHead("Administrator workspace", "Private HurryCV administrator workspace.", "/admin", true),
  component: AdminWorkspace,
});