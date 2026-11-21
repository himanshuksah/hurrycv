# Phase 2: Account Data Controls

## Outcome

Signed-in users can review their account data, download a portable copy of their profile and CV information, and submit or cancel a clearly confirmed account-deletion request.

## Experience

- Add an Account settings page linked from the private workspace.
- Provide a one-click data export that downloads the user’s profile, CV content, and saved AI suggestions as a JSON file in the browser.
- Add a deletion area that requires the user to type `DELETE MY ACCOUNT` before a request can be submitted.
- Explain the request state clearly and allow a pending request to be cancelled from the same page.

## Security and data handling

- Add a private deletion-request record with owner-only access and a pending/cancelled state.
- Build the export server function from authenticated, owner-scoped reads only; it returns no other user’s records.
- Submit deletion requests through an authenticated server function and sign the user out after submission.
- Do not delete CVs, private files, or authentication records automatically in this increment. Final irreversible deletion requires the planned retention, email, and session-revocation implementation.

## Routes and validation

```text
/_authenticated/settings  Account data, export, and deletion request
```

- Add route coverage and tests for the typed deletion confirmation rule.
- Verify export, deletion request, cancellation, and sign-out with a temporary authenticated account.