import { describe, expect, it } from "vitest";

import { publicSiteOrigin } from "@/lib/seo";
import { sitemapXML } from "@/lib/sitemap";

describe("public site address", () => {
  it("uses the published Technical Himanshu CV Builder address for sitemap URLs", () => {
    const xml = sitemapXML(publicSiteOrigin, [{ path: "/pricing" }]);

    expect(xml).toContain("<loc>https://technicalhimanshu.in/pricing</loc>");
  });
});