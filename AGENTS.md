<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project architecture

- Keep public page layout and shared sample template data in reusable frontend modules so the Phase 1 site remains portable to the planned PHP/MySQL backend.
- Keep public CV template definitions in a browser-safe data module so template previews and the sitemap derive from the same source.
- Keep CV normalization and completion rules in a browser-safe domain module; call authenticated server functions for every private CV and AI operation.
- Keep account exports and deletion-request transitions inside authenticated server functions; browser code only downloads its returned owner-scoped data and ends the local session.
- Keep account profile changes owner-scoped through authenticated server functions; session revocation uses the managed authentication client so session tokens never enter application data.
- Keep expanded CV sections inside the browser-safe CV document contract, while archive, duplication, restoration, and permanent removal remain owner-scoped server functions.
- Keep authentication form validation in a browser-safe domain module so the public account experience remains portable to the planned PHP/MySQL backend.
- Keep CV builder design settings and section order inside the portable CV document contract, while the selected template remains a searchable CV field.
- Keep CV screen previews and print output on one reusable browser-safe document renderer so PDF layout remains aligned with the selected template and design settings.
- Keep public and signed-in navigation in one reusable browser-safe header so the Technical Himanshu CV Builder brand and responsive behavior stay consistent across the product.
- Keep public and signed-in footer credit in reusable components so legal links, brand attribution, and footer details stay consistent.
- Keep resume originals in private storage and parsing results in owner-scoped import records; merge only user-selected sections into the portable CV document contract.
- Keep cross-account administrator actions in authenticated server functions that verify the administrator role before privileged access and write an activity log after each correction or removal.
- Keep shared CVs private by default; owners may use an opaque public link or an email allowlist verified server-side before a minimal read-only viewer is exposed.
- Keep the selected template in the owner-scoped CV library DTO so each dashboard card can render the matching layout preview without loading private document contents.
- Keep distinctive template layouts inside the shared browser-safe preview renderer so cards and full previews always use the same content and structure.
- Keep a chosen public template in the CV creation request so the new owner-scoped CV begins with the design the user selected.
- Keep administrative account, catalogue, and content operations inside administrator-verified server functions; private CV content requires a short, reasoned, audited exceptional-access grant.
- Keep plan entitlements server-managed on the account profile; the browser may only request an upgrade, while verified administrators approve access.
- Keep administrator invitations and catalogue updates in administrator-verified server functions; derive admin template thumbnails from the shared browser-safe preview renderer so no manual thumbnail asset is required.
- Keep a selected resume file only in browser memory for the immediate dashboard-to-editor import handoff; the editor performs the authenticated private upload.
- Enforce active account status in database policies for private CV access so suspensions revoke existing-session access immediately.
