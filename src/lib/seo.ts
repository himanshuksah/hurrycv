export const publicSiteOrigin = "https://hurrycv.lovable.app";

export function pageHead(title: string, description: string, path: string, noindex = false) {
  const url = `${publicSiteOrigin}${path}`;
  return {
    meta: [
      { title: `${title} | HurryCV` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | HurryCV` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
      ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}