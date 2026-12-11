import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/public-site";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/contact")({ staticData: { sitemap: true }, head: () => pageHead("Contact Technical Himanshu CV Builder", "Contact Technical Himanshu CV Builder for CV support, account help, templates, plans, and product questions.", "/contact"), component: ContactPage });