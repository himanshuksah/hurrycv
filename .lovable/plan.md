# HurryCV Architecture & Delivery Plan

## Product scope

HurryCV will be a mobile-friendly, free-to-start CV builder for students through executives, branded **HurryCV — Create Your CV. Get Hired Faster.** with attribution **By TechnicalHimanshu**. The initial release includes every requested public page, user account flow, multi-CV dashboard, editor, template selection, private resume import, PDF download, and an admin area. The data model will include plans and entitlements from the start so premium templates, subscriptions, and AI features can be introduced later without redesigning user data.

## Recommended architecture

- **Application:** TanStack Start, React 19, TypeScript, Tailwind CSS v4, shadcn/ui-style primitives, React Hook Form + Zod, TanStack Query, and Lucide icons.
- **Design system:** a clean, high-trust editorial workspace using the requested blue brand palette, white background, dark slate text, and Manrope or Inter. The HurryCV wordmark will be original typography plus a simple document/checkmark motif.
- **Backend:** Enable Lovable Cloud after approval for managed PostgreSQL, user sign-in, private storage, and server functions. Use its generated browser client for user-scoped reads and authenticated server functions for privileged operations.
- **Hosting:** deploy the TanStack Start application to its managed Edge runtime. Configure `hurrycv.com` and `www.hurrycv.com`, TLS, redirects, production environment secrets, private storage access policies, and transactional-email domain settings before launch.
- **Observability:** central error reporting, audit events for sensitive administrator actions, and server-side logs for imports and PDF failures. Add privacy-conscious product analytics after consent and legal copy are in place.

## Database and storage design

All private data receives row-level access rules: users only see and modify rows they own; administrators act through a separate roles table and server-validated authorization. Every public table migration will include the required grants plus its access rules.

### Identity and access

- `profiles`: one profile per authenticated account (full name, avatar path, locale, onboarding state, deletion state); created by a signup trigger.
- `user_roles`: separate role assignments (`user`, `admin`) with a security-definer role-check helper; roles never live on profiles or client storage.
- `plans`, `entitlements`, `subscriptions`: future-ready catalog and account capability records. The initial free plan grants all launch capabilities.
- `activity_logs`: actor, action, entity, metadata, and timestamp for administrative and sensitive account events.

### CV domain

- `cvs`: owner, title, selected template, paper size, design settings, section order, visibility, version, timestamps, and soft-delete state.
- `cv_sections`: normalized, ordered section records with an enabled state and JSON content for built-in and custom sections.
- `cv_assets`: profile photo and other CV-safe asset references, owned by the CV user.
- `resume_imports`: private original-file metadata, extraction status, source text, parsed draft JSON, error state, and timestamps.
- `cv_versions` (introduced when restore/history ships): immutable snapshot per significant saved version.

### Content and operations

- `templates`, `template_categories`, and `template_category_links`: original template definitions, category mapping, preview metadata, published/featured status, and entitlement requirement.
- `contact_messages`, `site_settings`, and optional `faq_entries`: editable operational content managed by administrators.
- Private storage buckets: `resume-imports` for original PDF/DOCX files and `cv-assets` for profile images. Access uses owner-path policies and short-lived signed URLs; originals never become public.

## Authentication and authorization

- Email/password registration, verified-email state, sign-in, sign-out, forgot password, public reset-password page, and account deletion.
- Because profiles are required, the profile record is securely auto-created on registration and users can update only their own profile.
- Authenticated product routes live under the managed protected layout; public marketing, legal, template previews, contact, and password recovery routes remain public.
- Admin routes require a server-verified `admin` role for both the screen and every private operation. Client-side UI checks are presentation only, never authorization.
- Sign-out clears cached private data before ending the session; account deletion anonymizes/removes personal data, private files, CV records, and active sessions according to the finalized retention policy.

## Route structure

```text
/                              Home
/templates                     Gallery
/templates/$slug               Public template preview
/features  /how-it-works        Product pages
/about  /contact  /faq          Company and support pages
/privacy  /terms                Legal pages
/auth                           Register, sign in, verification, recovery request
/reset-password                 Password recovery completion

/_authenticated/dashboard       Overview and statistics
/_authenticated/cvs             My CVs
/_authenticated/cvs/new         Creation choices
/_authenticated/cvs/$cvId/edit  Builder workspace
/_authenticated/import          Existing-resume upload and review
/_authenticated/templates       Signed-in template browser
/_authenticated/settings        Profile, account, deletion
/_authenticated/admin/*         Users, templates, categories, messages, settings, analytics, logs
```

Each public page receives its own title, description, Open Graph metadata, and social-card configuration.

## CV data contract and editor

- Canonical CV document consists of `personal`, `summary`, `experience[]`, `education[]`, `skills[]`, `projects[]`, `certifications[]`, `languages[]`, `awards[]`, `volunteering[]`, `publications[]`, `references[]`, `interests[]`, and `customSections[]`.
- Records have stable IDs, ordering, visibility, and typed fields. Dates, URLs, bullets, labels, and optional fields are modeled explicitly so a template can render them predictably.
- Editor state separates content from presentation: template key, font choice, color theme, page size (A4/US Letter), photo selection, enabled sections, and drag-sort order. A debounce-based autosave writes safe changes with a visible sync state and conflict/version handling.
- The builder provides a stepper for focused editing and a live desktop/mobile preview beside it. Users can add/remove/reorder/hide sections, duplicate entries, change template, and never need to re-enter shared information.

## Reusable template rendering engine

- Define a versioned `TemplateDefinition` contract: metadata, supported sections, layout tokens, typography rules, and renderer components.
- Keep CV content independent of template markup. Every template consumes the same validated CV document, enabling instant template switching.
- Build original launch templates across professional, modern, minimalist, ATS, creative, student, executive, and technical categories. Start with 10 complete templates and grow to 15 from the same engine.
- Use a shared section renderer, reusable date/contact/link primitives, overflow/page-break rules, accessible previews, and visual regression checks for long multi-page CVs.

## PDF generation

- Create a dedicated PDF adapter using the canonical CV contract and `@react-pdf/renderer` (or an Edge-compatible equivalent confirmed during implementation). It generates selectable text, embedded approved fonts, clickable links, photo support, A4/US Letter documents, and controlled multi-page breaks.
- Keep screen-preview renderers and PDF renderers separate but driven by the same template definition. Test each launch template with sparse, typical, and lengthy CV fixtures to catch clipping, overlaps, broken links, and page-break regressions.
- Generate downloads only for the owner through authenticated operations; no public document URLs or cross-user document access.

## Existing CV import and parsing

- Accept PDF and DOCX with explicit type/size validation. Store originals only in the private `resume-imports` bucket.
- Parse in an authenticated, Edge-compatible pipeline: extract text from PDF/DOCX, map detectable entities into the canonical CV draft, record confidence/status, then present an editable review before creating a CV.
- Preserve source text and parsed draft for recovery, never overwrite a user’s existing CV automatically, and fall back gracefully to manual entry when text extraction is poor or the source is scanned/image-only.
- Validate the chosen parsing packages against the Edge runtime before implementation. If a capability needs a non-Edge document service, isolate it behind a server route and keep all files private; no secrets reach the browser.

## Security, privacy, and resilience

- Defense in depth: RLS, owner-scoped queries, server-side identity checks, role function, private storage policies, signed URLs, input validation, and rate limits on authentication/contact/import endpoints.
- Sanitize untrusted imported text and custom-section content before preview/PDF output; restrict file MIME types, size, and filenames; scan or quarantine uploads if a scanning provider is added.
- Protect against IDOR, privilege escalation, cross-site scripting, CSRF on external callbacks, leaked signed links, oversized document denial of service, and admin audit tampering.
- Publish privacy/terms content covering uploaded resumes, retention/deletion, email verification, and analytics. Add backup/restore, migration, and incident-response runbooks before production launch.

## Implementation phases

1. **Foundation and brand** — enable Lovable Cloud, install only needed UI/PDF/import libraries, build HurryCV design tokens/wordmark, public shell, SEO, and all static public/legal routes.
2. **Identity and authorization** — schema migrations, secure profile trigger, roles, email authentication, verification/recovery/reset, account settings/deletion, protected route gate, and tests for access rules.
3. **CV data and dashboard** — CV schema, RLS, dashboard, create/duplicate/archive/list flows, editable profile, and autosave foundations.
4. **Builder and templates** — canonical CV forms, stepper, live preview, drag ordering, section controls, design controls, template gallery/details, and 10 original launch templates.
5. **PDF quality** — PDF adapter, A4/Letter, font/image/link support, long-document fixtures, download UI, and visual multi-page testing.
6. **Resume import** — private upload, PDF/DOCX extraction, structured draft review/correction, import-to-new-CV flow, failure handling, and security tests.
7. **Administration** — secured admin dashboard, user/template/category/message/site-settings management, featured/published controls, activity logs, and analytics.
8. **Production hardening** — performance profiling, accessibility review, responsive browser validation, abuse controls, data-retention behavior, test suite expansion, custom-domain configuration, monitoring, and launch checklist.

## Acceptance gates

- A user can register, verify, recover access, create multiple independent CVs, edit every imported or entered field, switch templates without data loss, and receive a correct multi-page PDF.
- A second user cannot read another user’s CV, upload, profile asset, import, or download through either the UI or direct requests.
- An ordinary user cannot enter or operate the admin area; administrative actions are recorded.
- Every launch template is original, mobile-previewable, printable, and checked with long content.
- The free entitlement works today while premium templates/features can be enabled later through server-side entitlements.

## Technical details requiring final implementation validation

- Confirm Edge-compatible PDF/DOCX extraction libraries and PDF font licensing before choosing packages.
- Configure production email sender/domain, custom domain, storage limits, and privacy retention durations before the account features are released.
- Seed initial templates and categories through migrations so development, preview, and production have a repeatable baseline.