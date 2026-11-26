# Admin workflow upgrade

## What will change
- Add a focused dashboard summary for total users, Premium conversions, CVs created, and template usage, with clear popular-template activity.
- Add an administrator-only “Invite user” flow: name, email, initial plan, and role. It will create the account through the managed authentication system and record the action.
- Simplify template creation so the chosen built-in layout and accent automatically generate a matching visual thumbnail; manual image upload will no longer be required.
- Improve the template list so administrators can see the generated preview before publishing or editing a template.
- Add focused tests for the new admin user input and template-thumbnail rules, then verify the main administrator flow in the running app.

## Flow to verify
1. A verified administrator opens `/admin` and sees the four requested dashboard numbers.
2. The administrator creates an invited Free or Premium user and sees the account appear in the user list.
3. The administrator creates a template, sees its automatically generated visual preview, publishes it, and finds it in the managed catalogue.
4. A non-administrator remains unable to access administrator actions.

## Technical details
- Keep all cross-account changes in the existing authenticated, administrator-verified server functions and activity log.
- Derive automatic thumbnails from the browser-safe CV preview renderer and saved layout/accent settings, avoiding image uploads and keeping the catalogue portable.
- Use the managed authentication invitation mechanism rather than storing or exposing passwords.
