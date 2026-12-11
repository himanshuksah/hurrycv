import { createFileRoute } from "@tanstack/react-router";

import { PublicCVPage, type PublicCV } from "@/components/public-cv-page";
import { getPublicCV } from "@/lib/public-cv.functions";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cv/$shareToken")({
  staticData: { sitemap: false },
  loader: ({ params }) => getPublicCV({ data: { shareToken: params.shareToken } }),
  head: ({ loaderData, params }) => {
    const cv = loaderData as PublicCV | null | undefined;
    return cv ? pageHead(`${cv.document.personal.fullName || cv.title} CV`, `View ${cv.document.personal.fullName || "this candidate"}'s CV on Technical Himanshu CV Builder.`, `/cv/${params.shareToken}`, true) : pageHead("CV unavailable", "This shared CV is unavailable.", `/cv/${params.shareToken}`, true);
  },
  component: PublicCVRoute,
  errorComponent: () => <PublicCVPage cv={null} shareToken="" />,
});

function PublicCVRoute() {
  const { shareToken } = Route.useParams();
  return <PublicCVPage cv={Route.useLoaderData() as PublicCV | null} shareToken={shareToken} />;
}