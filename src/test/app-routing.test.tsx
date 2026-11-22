import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches every Phase 1 public page instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    [
      "/",
      "/templates",
      "/templates/atlas",
      "/features",
      "/how-it-works",
      "/about",
      "/contact",
      "/faq",
      "/privacy",
      "/terms",
      "/refund-returns",
      "/pricing",
      "/auth",
      "/reset-password",
      "/dashboard",
      "/settings",
      "/plan",
      "/cvs/new",
      "/cvs/example-cv/edit",
      "/cv/fa204d13-9d68-476e-9c9d-5594ee3dc0ae",
      "/sitemap.xml",
    ].forEach((path) => {
      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    });
  });
});
