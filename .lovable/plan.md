# Admin operations workspace

## Goal

Build one protected administrative workspace for operating HurryCV without giving administrators unrestricted access to private CV content.

## What users will be able to manage

1. **Overview**
   - Registered and active account totals, CV totals, download totals, uploaded document totals, popular templates, and recent administrative activity.
2. **User accounts**
   - Search and filter accounts, inspect account-level information, activate, deactivate, suspend, remove, and assign the existing user or administrator role.
   - Every cross-account change is recorded in the activity log.
3. **Templates and categories**
   - Create, edit, publish, unpublish, feature, mark free or premium, assign categories, set a default template, and upload an optional public thumbnail.
   - New template records select from the existing supported design layouts and accents so their live preview remains reliable.
4. **CV oversight**
   - Show aggregate CV statistics and list CV metadata only. Private CV body data will no longer be opened by default.
   - Add a separate, intentional “exceptional access” action that requires a reason and creates an audit entry before a private CV can be opened for a short review.
5. **Operations modules**
   - Manage categories, FAQ entries, contact messages, editable public-page content, site settings, email notification settings, activity history, and basic system-health checks.

## Data and access rules

- Add administrator-owned records for template categories, templates, public content, FAQ entries, contact enquiries, site settings, email settings, and audited exceptional CV access.
- Add account status and last-activity fields to profiles; ordinary signed-in people can read and edit only their own profile, while administrator actions use secured server functions.
- Preserve the existing `user_roles` table for roles. Role changes are server-verified, never controlled in the browser.
- Create a public image bucket for template thumbnails and restrict write/delete access to verified administrators.
- Keep template thumbnails and published template metadata readable publicly; all other new records are administrator-only except public FAQ/page reads.

## Interface

- Replace the current review-first page with a compact, consistent administrator dashboard: metrics first, a simple module rail, then a focused work area.
- Use tables and inspector panels for account and template management, with clear status chips and confirmation dialogs for destructive actions.
- Keep every module usable on mobile by stacking the list and inspector views.

## Technical details

- Use authenticated server functions for every administrator operation, validating the administrator role before each action and writing an activity-log event after each change.
- Use the existing browser-safe template definitions as the design vocabulary. Persist only the supported layout/accent choices and template catalogue metadata.
- Record a CV exceptional-access grant with the administrator, CV, reason, and expiry. Private CV content is fetched only when a valid, unexpired grant exists.
- Add focused tests for account-status validation, template configuration validation, and exceptional-access expiry.
- Update route metadata for the administrator workspace and verify the main admin flows at desktop and mobile sizes.