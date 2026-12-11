const configuredPublicSiteOrigin = import.meta.env["VITE_PUBLIC_SITE_URL"];
export const publicSiteOrigin = (configuredPublicSiteOrigin || "https://technicalhimanshu.in").replace(/\/$/, "");

export function pageHead(title: string, description: string, path: string, noindex = false) {
  const url = `${publicSiteOrigin}${path}`;
  return {
    meta: [
      { title: `${title} | Technical Himanshu CV Builder` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Technical Himanshu CV Builder` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
      ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}