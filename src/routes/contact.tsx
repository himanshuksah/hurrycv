import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/contact")({ staticData: { sitemap: true }, head: () => pageHead("Contact", "Get in touch with the HurryCV team.", "/contact"), component: ContactPage });