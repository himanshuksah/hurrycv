# Phase 2 Completion: Account Security and Profile Controls

## Outcome

Finish the account-level foundations around the existing editable CV workspace, so each job seeker can manage their profile, review active sign-in sessions, revoke unfamiliar sessions, export their private data, and submit or cancel a protected deletion request.

## Experience

- Extend Account settings with editable display name and locale preferences.
- Add a clear session list showing the current browser separately from other active sessions, with one action to end another session and a separate action to sign out everywhere else.
- Preserve the existing download-data and confirmed deletion-request controls.
- Keep status and errors visible without exposing session tokens or private account details.

## Security and access

- Handle all profile and session operations through authenticated server functions or the managed authentication client; browser code never chooses another user ID.
- Validate and normalize profile input on the server.
- Revalidate authentication for every private request through the existing bearer middleware and owner-only data rules.
- Maintain password breach checks, email confirmation, password-reset flow, and existing sign-in provider settings.
- Document that login-attempt limits are enforced by managed authentication, rather than storing passwords or attempt counters in the application.

## Validation

- Add focused tests for profile input normalization and session-action input validation.
- Verify an authenticated user can update profile preferences, see the current session, end another session, export their data, and submit/cancel deletion requests.
- Re-check desktop and mobile account settings and the existing CV save/recovery flow.

## Phase 2 acceptance

- Users can safely create, edit, autosave, recover, and review private CVs with job-specific AI suggestions.
- Users can manage their profile and sessions, export their data, and request or cancel account deletion.
- Private data remains owner-scoped; sign-in, reset, and account actions remain protected by the managed authentication service.
- The Phase 2 workspace and account experience pass focused tests and signed-in browser verification.