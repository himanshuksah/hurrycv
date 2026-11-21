# Phase 7 — Administrator CV and resume review

## What administrators will be able to do
- Open a protected **Admin** area available only to accounts with the existing administrator role.
- Search and review every submitted CV, including its owner, template, completion, country, last update, and full structured CV content.
- Edit CV titles and structured CV content through an administrator-only editor, then save the corrected version.
- Permanently remove a CV with an explicit confirmation step.
- Search and review uploaded resumes, including owner, file name/type/size, parsing state, failures, parsed sections, and confidence by section.
- Update parsed resume data when a review correction is needed, or permanently remove an import record and its private original.
- See an audit trail for each administrator edit or removal.

## Security and privacy
- Add a separate administrator route under the existing signed-in area; it verifies the administrator role before rendering.
- Put every administrator read, edit, and removal behind authenticated server operations that re-check the administrator role server-side.
- Use the privileged backend client only after that role check, so ordinary users cannot access another person’s CVs, imports, or files by changing a URL.
- Keep uploaded resume originals private. The review workspace will show file information and parsed content; any file removal also removes its private original.
- Require a typed confirmation before permanently deleting any person’s CV or upload.
- Record administrator actions in an append-only activity log.

## Implementation
1. Add the activity log needed for auditable administrator actions, with protected access rules.
2. Add administrator-only server operations for listing, searching, viewing, updating, and deleting CVs and resume imports.
3. Add an `/admin` review workspace with separate CV and Resume imports views, filters, detail panels, editable parsed/CV sections, and confirmed removal dialogs.
4. Add an Admin link only for verified administrators in signed-in navigation.
5. Add focused tests for role enforcement, validation, and destructive-action confirmation; verify the full administrator flow in the browser.

## Acceptance criteria
- A verified administrator can find, inspect, correct, and remove a CV or resume import.
- An ordinary signed-in user cannot open or operate the administrator workspace, even through direct requests.
- Upload originals remain private and are removed alongside a confirmed import deletion.
- Every administrator correction or removal appears in the activity log.

## Technical details
- Reuse the existing portable CV document and resume-confidence contracts for review and editing.
- Reuse the existing protected route layout and server authentication attachment.
- No public storage URLs or client-held administrator permissions will be introduced.