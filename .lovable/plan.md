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

- `profiles`: one profile per authenticated account (full name, avatar path, locale, onboarding state, deletion state, and save-recovery preferences); created by a signup trigger. English is the initial interface locale, with Unicode-safe fields and readiness for future translations.
- `user_roles`: separate role assignments (`user`, `admin`) with a security-definer role-check helper; roles never live on profiles or client storage.
- `plans`, `entitlements`, `subscriptions`: future-ready catalog and account capability records. The initial free plan grants all launch capabilities.
- `activity_logs`: actor, action, entity, metadata, and timestamp for administrative and sensitive account events.
- `login_security_events`: account/email fingerprint, outcome, rate-limit window, device/session metadata, and timestamp to support login-attempt protection without exposing account details.
- `account_deletion_requests`: confirmed deletion request, grace-period end, completion status, and audit reference; export jobs are recorded in the audit log and expire automatically.

### CV domain

- `cvs`: owner, title, selected template, paper size, target country/resume convention, design settings, template-specific settings, section order, visibility, version, timestamps, and soft-delete state.
- `cv_sections`: normalized, ordered section records with an enabled state and JSON content for built-in and custom sections.
- `cv_assets`: profile photo and other CV-safe asset references, owned by the CV user.
- `resume_imports`: private original-file metadata, content fingerprint for duplicate detection, extraction status, source text, parsed draft JSON, error state, and timestamps.
- `cv_versions`: immutable, owner-scoped snapshots used for undo/redo checkpoints, automatic recovery, conflict recovery, and future history/restore.

### Content and operations

- `templates`, `template_categories`, and `template_category_links`: original template definitions, category mapping, preview metadata, published/featured status, entitlement requirement, and per-template customization schema/defaults.
- `template_revisions`: private draft/published revisions, preview payload, reviewer, publish timestamp, and rollback reference for the administrator template workflow.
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
/_authenticated/settings        Profile, security sessions, export, account deletion
/_authenticated/admin/*         Users, template drafts/previews/publishing, categories, messages, settings, analytics, logs
```

Each public page receives its own title, description, Open Graph metadata, and social-card configuration.

## CV data contract and editor

- Canonical CV document consists of `personal`, `summary`, `experience[]`, `education[]`, `skills[]`, `projects[]`, `certifications[]`, `languages[]`, `awards[]`, `volunteering[]`, `publications[]`, `references[]`, `interests[]`, and `customSections[]`.
- Records have stable IDs, ordering, visibility, and typed fields. Dates, URLs, bullets, labels, and optional fields are modeled explicitly so a template can render them predictably across scripts and languages. Photo, date of birth, address, nationality, and other country-sensitive personal fields remain optional.
- Editor state separates content from presentation: template key, target country/resume convention, font choice, color theme, page size (A4/US Letter), optional photo selection, enabled sections, drag-sort order, and validated template-specific options such as header treatment, accent placement, spacing, or sidebar behavior.
- The builder provides a stepper for focused editing and a live desktop/mobile preview beside it. Users can add/remove/reorder/hide sections, duplicate an entire section or individual record, change template, and never need to re-enter shared information.
- Implement local in-session undo/redo for typed and structural edits, with durable autosave recovery checkpoints. The interface shows `Saving`, `Saved`, `Offline changes`, `Retrying`, or `Recovery available` states and lets users restore an interrupted edit safely.
- Calculate a non-punitive CV completion indicator from essential profile, experience/education, skills, summary, and contact data. Show actionable missing areas without blocking export or using a score that implies hiring likelihood.

## Reusable template rendering engine

- Define a versioned `TemplateDefinition` contract: metadata, supported sections, layout tokens, typography rules, and renderer components.
- Keep CV content independent of template markup. Every template consumes the same validated CV document, enabling instant template switching.
- Build original launch templates across professional, modern, minimalist, ATS, creative, student, executive, and technical categories. Start with 10 complete templates and grow to 15 from the same engine. Template typography and layout must safely render Unicode, long names, missing profile photos, and country-appropriate content choices.
- Use a shared section renderer, reusable date/contact/link primitives, overflow/page-break rules, accessible previews, and visual regression checks for long multi-page CVs. Preview layout tokens and PDF layout tokens are tested as a matched pair, so the on-screen preview closely represents the downloaded PDF.

## PDF generation

- Create a dedicated PDF adapter using the canonical CV contract and `@react-pdf/renderer` (or an Edge-compatible equivalent confirmed during implementation). It generates selectable text, embedded approved fonts, clickable links, photo support, A4/US Letter documents, and controlled multi-page breaks.
- Keep screen-preview renderers and PDF renderers separate but driven by the same template definition. Test each launch template with realistic short, typical, lengthy, and multi-page CV fixtures, including missing-photo, international-character, and long-name cases; compare preview/PDF layout behavior to catch clipping, overlaps, broken links, and page-break regressions.
- Generate downloads only for the owner through authenticated operations; no public document URLs or cross-user document access.

## Existing CV import and parsing

- Accept PDF and DOCX with explicit type/size validation. Calculate a privacy-preserving content fingerprint to warn about potential duplicate uploads, then store originals only in the private `resume-imports` bucket.
- Parse in an authenticated, Edge-compatible pipeline: extract text from PDF/DOCX, map detectable entities into the canonical CV draft, retain detected columns/reading order, record field-level and overall confidence/status, then present an editable review before creating a CV.
- For scanned PDFs, use a private OCR step after text extraction detects no usable text. OCR output is explicitly marked lower-confidence, reviewable, and never treated as authoritative.
- Preserve source text and parsed draft for recovery, never overwrite a user’s existing CV automatically, and fall back gracefully to manual entry when text extraction, multi-column ordering, or OCR confidence is poor. A duplicate warning offers review or intentional re-import; it never merges CVs automatically.
- Validate the chosen parsing packages against the Edge runtime before implementation. If a capability needs a non-Edge document service, isolate it behind a server route and keep all files private; no secrets reach the browser.

## Security, privacy, and resilience

- Defense in depth: RLS, owner-scoped queries, server-side identity checks, role function, private storage policies, signed URLs, input validation, rate limits on authentication/contact/import endpoints, credential-stuffing protection, and login-attempt monitoring.
- Provide a security settings area to review active sessions/devices and revoke sessions where the authentication provider supports it. Password changes and account deletion revoke active sessions; sign-in and recovery messages avoid account-enumeration leaks.
- Sanitize untrusted imported text and custom-section content before preview/PDF output; restrict file MIME types, size, and filenames; scan or quarantine uploads if a scanning provider is added.
- Protect against IDOR, privilege escalation, cross-site scripting, CSRF on external callbacks, leaked signed links, oversized document denial of service, and admin audit tampering.
- Offer account data export in a portable, owner-authenticated archive of profile and CV data, with a short-lived protected download. Secure account deletion requires re-authentication and confirmation, observes the chosen grace/retention policy, deletes private source files and CV assets, and leaves only minimal non-personal security/audit evidence when legally required.
- Publish privacy/terms content covering uploaded resumes, retention/deletion, email verification, sessions, exports, and analytics. Add backup/restore, migration, and incident-response runbooks before production launch.

## Implementation phases

1. **Foundation and brand** — build HurryCV design tokens/wordmark, blue-and-white public shell, responsive homepage, template gallery and individual previews, Features, How It Works, About, Contact, FAQ, Privacy, and Terms pages; add route-specific SEO and the TechnicalHimanshu attribution. Establish English as the first locale with Unicode-ready visible copy and data conventions. **Acceptance:** every public route is responsive, accessible, branded, metadata-complete, original, and has no placeholder content; desktop, tablet, and mobile navigation all work. No authentication, database-dependent feature, CV editor, PDF generation, or resume parsing ships in this phase.
2. **Identity and authorization** — schema migrations, secure profile trigger, roles, email authentication, verification/recovery/reset, security-session controls, login-attempt protection, export/deletion foundations, protected route gate, and tests for access rules. **Acceptance:** verification/recovery work, session revocation is secure, deletion/export demand confirmation, and users/admins can access only authorized data and screens.
3. **CV data and dashboard** — CV schema, RLS, dashboard, create/duplicate/archive/list flows, editable profile, completion indicators, version checkpoints, autosave, visible save state, recovery, and target-country/resume-convention selection. **Acceptance:** multiple independent CVs persist safely; interrupted changes can be recovered; completion feedback is accurate and never blocks a user; sensitive personal information remains optional.
4. **Builder and templates** — canonical CV forms, stepper, live preview, undo/redo, drag ordering, section/record duplication, section controls, design controls, validated template-specific customizations, template gallery/details, and 10 original launch templates. **Acceptance:** every section stays editable, all editor operations are reversible, template changes preserve data, and each template supports its declared options.
5. **PDF quality** — PDF adapter, A4/Letter, font/image/link support, long-document fixtures, download UI, preview/PDF parity tests, and comprehensive visual multi-page testing. **Acceptance:** all templates produce non-overlapping, selectable, correctly paginated PDFs whose output closely matches their previews.
6. **Resume import** — private upload, duplicate detection, PDF/DOCX extraction, OCR planning and implementation for scans, multi-column parsing safeguards, confidence indicators, structured draft review/correction, import-to-new-CV flow, failure handling, and security tests. **Acceptance:** originals remain private, duplicate uploads are clearly surfaced without automatic merging, users see confidence and can correct every field, and poor/scanned/multi-column inputs degrade safely to review rather than corrupting a CV.
7. **Administration** — secured admin dashboard, user/template/category/message/site-settings management, draft template preview, revision review, publish/unpublish/rollback workflow, featured controls, activity logs, and analytics. **Acceptance:** only authorized administrators can preview/publish templates; public galleries show only published revisions; all publishing actions are auditable.
8. **Production hardening** — performance profiling, accessibility review, responsive browser validation, abuse controls, data-retention behavior, full security and multi-page regression suite, custom-domain configuration, monitoring, and launch checklist. **Acceptance:** critical flows pass end-to-end tests, private-access checks resist direct-request attempts, launch monitoring is active, and `hurrycv.com` is production-ready.

## Acceptance gates

- A user can register, verify, recover access, manage sessions, export/delete their data securely, create multiple independent CVs, select appropriate international CV conventions, edit every imported or entered field, use undo/redo and recovery, switch templates without data loss, and receive a preview-matched multi-page PDF.
- A second user cannot read another user’s CV, upload, profile asset, import, or download through either the UI or direct requests.
- An ordinary user cannot enter or operate the admin area; administrative preview/publishing actions are recorded and reversible through controlled template revisions.
- Every launch template is original, mobile-previewable, printable, checked with short/long/multi-page, missing-photo, Unicode, and long-name content, and has only safe declared customization options.
- The free entitlement works today while premium templates/features can be enabled later through server-side entitlements.

## Technical details requiring final implementation validation

- Confirm Edge-compatible PDF/DOCX extraction libraries and PDF font licensing before choosing packages.
- Configure production email sender/domain, custom domain, storage limits, and privacy retention durations before the account features are released.
- Seed initial templates and categories through migrations so development, preview, and production have a repeatable baseline.