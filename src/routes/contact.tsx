import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/contact")({ staticData: { sitemap: true }, head: () => pageHead("Contact", "Contact HurryCV for account help, CV support, template feedback, or product questions.", "/contact"), component: ContactPage });