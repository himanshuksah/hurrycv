import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { templates } from "@/lib/template-data";
import { sitemapPathForLocation, sitemapStaticPaths, sitemapXML, type SitemapEntry } from "@/lib/sitemap";
import { publicSiteOrigin } from "@/lib/seo";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        const templateRoute = router.routesById["/templates/$slug"];
        if (templateRoute && templateRoute.options.staticData?.sitemap === true) {
          for (const template of templates) {
            const location = router.buildLocation({ to: "/templates/$slug", params: { slug: template.slug }, search: () => ({}), hash: "" });
            const path = sitemapPathForLocation(router, location, templateRoute.id);
            if (path) entries.push({ path });
          }
        }
        return new Response(sitemapXML(publicSiteOrigin, entries), { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } });
      },
    },
  },
});