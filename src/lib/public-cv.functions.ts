import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { isShareToken, readDocument } from "@/lib/cv-data";
import { normalizeShareEmail } from "@/lib/cv-sharing-data";
import { templates } from "@/lib/template-data";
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
    let photoUrl: string | null = null;
    if (document.personal.photoPath) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: signedPhoto } = await supabaseAdmin.storage.from("cv-photos").createSignedUrl(document.personal.photoPath, 600);
      photoUrl = signedPhoto?.signedUrl ?? null;
    }

    return { title: row.title, document, selected_template: row.selected_template, share_token: row.share_token, photoUrl };
  });

export const getEmailSharedCV = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { shareToken: unknown }) => ({ shareToken: isShareToken(input.shareToken) ? input.shareToken : null }))
  .handler(async ({ data, context }) => {
    if (!data.shareToken) return null;
    const { data: identity, error: identityError } = await context.supabase.auth.getUser();
    const recipientEmail = normalizeShareEmail(identity.user?.email);
    if (identityError || !recipientEmail) return null;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error: cvError } = await supabaseAdmin.from("cvs").select("id, title, document, selected_template, share_token").eq("share_token", data.shareToken).is("archived_at", null).maybeSingle();
    if (cvError || !row || !templates.some((template) => template.slug === row.selected_template)) return null;
    const { data: recipient, error: recipientError } = await supabaseAdmin.from("cv_share_recipients").select("id").eq("cv_id", row.id).eq("recipient_email", recipientEmail).maybeSingle();
    if (recipientError || !recipient) return null;

    const document = readDocument(row.document);
    let photoUrl: string | null = null;
    if (document.personal.photoPath) {
      const { data: signedPhoto } = await supabaseAdmin.storage.from("cv-photos").createSignedUrl(document.personal.photoPath, 600);
      photoUrl = signedPhoto?.signedUrl ?? null;
    }
    return { title: row.title, document, selected_template: row.selected_template, share_token: row.share_token, photoUrl };
  });