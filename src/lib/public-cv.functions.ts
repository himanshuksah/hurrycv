import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { isShareToken, readDocument } from "@/lib/cv-data";
import { normalizeShareEmail } from "@/lib/cv-sharing-data";
import { canShareTemplate } from "@/lib/plan-data";
import { templates } from "@/lib/template-data";
import { isAccountActive } from "@/lib/admin-data";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function createPublicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Public CV viewing is temporarily unavailable.");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const getPublicCV = createServerFn({ method: "GET" })
  .inputValidator((input: { shareToken: unknown }) => ({ shareToken: isShareToken(input.shareToken) ? input.shareToken : null }))
  .handler(async ({ data }) => {
    if (!data.shareToken) return null;
    const supabasePublic = createPublicClient();
    const { data: row, error } = await supabasePublic.from("cvs").select("title, document, selected_template, share_token").eq("share_token", data.shareToken).eq("is_public", true).is("archived_at", null).maybeSingle();
    if (error) throw new Error("This shared CV could not be opened.");
    if (!row || !templates.some((template) => template.slug === row.selected_template)) return null;

    const document = readDocument(row.document);
    const template = templates.find((item) => item.slug === row.selected_template);
    if (!template || !canShareTemplate(template.access)) return null;
    return { title: row.title, document, selected_template: row.selected_template, share_token: row.share_token, photoUrl: null };
  });

export const getEmailSharedCV = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { shareToken: unknown }) => ({ shareToken: isShareToken(input.shareToken) ? input.shareToken : null }))
  .handler(async ({ data, context }) => {
    if (!data.shareToken) return null;
    const [{ data: identity, error: identityError }, { data: profile, error: profileError }] = await Promise.all([
      context.supabase.auth.getUser(),
      context.supabase.from("profiles").select("account_status").eq("id", context.userId).maybeSingle(),
    ]);
    const recipientEmail = normalizeShareEmail(identity.user?.email);
    if (identityError || profileError || !isAccountActive(profile?.account_status) || !identity.user?.email_confirmed_at || !recipientEmail) return null;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error: cvError } = await supabaseAdmin.from("cvs").select("id, owner_id, title, document, selected_template, share_token").eq("share_token", data.shareToken).is("archived_at", null).maybeSingle();
    const template = templates.find((item) => item.slug === row?.selected_template);
    if (cvError || !row || !template || !canShareTemplate(template.access)) return null;
    const { data: recipient, error: recipientError } = await supabaseAdmin.from("cv_share_recipients").select("id").eq("cv_id", row.id).eq("owner_id", row.owner_id).eq("recipient_email", recipientEmail).maybeSingle();
    if (recipientError || !recipient) return null;

    const document = readDocument(row.document);
    return { title: row.title, document, selected_template: row.selected_template, share_token: row.share_token, photoUrl: null };
  });