import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => pageHead("Technical Himanshu CV Builder — Create Your CV. Get Hired Faster.", "Create a polished CV with original professional templates from Technical Himanshu CV Builder.", "/"),
  component: HomePage,
});
