import { createFileRoute } from "@tanstack/react-router";
import { AccountSettingsPage } from "@/components/account-settings";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/settings")({
  staticData: { sitemap: false },
  head: () => pageHead("Account settings", "Manage private Technical Himanshu CV Builder account data and deletion requests.", "/settings", true),
  component: AccountSettingsPage,
});