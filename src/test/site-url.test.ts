import { describe, expect, it } from "vitest";

import { publicSiteOrigin } from "@/lib/seo";
import { sitemapXML } from "@/lib/sitemap";

describe("public site address", () => {
  it("uses the published HurryCV address for sitemap URLs", () => {
    const xml = sitemapXML(publicSiteOrigin, [{ path: "/pricing" }]);

    expect(xml).toContain("<loc>https://hurrycv.lovable.app/pricing</loc>");
  });
});