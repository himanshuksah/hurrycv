# Phase 2: Editable CV Workspace and AI Suggestions

## Outcome

Authenticated job seekers can create multiple private CVs, edit structured content in a focused workspace, see a live CV preview, receive visible autosave feedback, and ask Lovable AI for editable, job-specific improvement suggestions.

## Experience

- Replace the temporary dashboard with a CV library showing each CV’s title, last saved time, and completion level.
- Add a new-CV flow that starts from a clean, editable structure.
- Add a responsive editor with a section navigator, structured forms for personal details, summary, experience, education, skills, projects, certifications, languages, and interests, plus a live document preview.
- Save changes automatically after a short pause and show `Saving`, `Saved`, `Retrying`, or `Unable to save` status without losing the user’s in-progress edits.
- Calculate a transparent completion indicator from contact information, a summary, work or education history, and skills.
- Add a target-job panel where a user can paste a job description and request concise, actionable suggestions. Suggestions are saved privately with the CV and can be applied, edited, or dismissed individually.

## Data and access

- Add owner-scoped CV records with title, document content, selected template key, completion value, and save timestamps.
- Add owner-scoped suggestion records holding the source job description, AI result, and the user’s applied/dismissed choices.
- Enforce owner-only create, read, update, and delete policies for both record types. The client never selects another person’s data.
- Use stable JSON IDs for repeatable records so edits remain safe to reorder and extend in later builder phases.

## AI suggestion flow

- Send only the selected CV content and pasted job description from an authenticated server function to Lovable AI.
- Keep the gateway key and instruction prompt on the server; use the workspace default model through the Responses API and return a structured suggestion list.
- Validate input size and response shape, handle empty or unavailable responses clearly, and persist only the user’s private suggestion result.
- Frame output as optional improvement advice, never as a hiring prediction or fabricated work history.

## Routes

```text
/_authenticated/dashboard       CV library
/_authenticated/cvs/new         New structured CV
/_authenticated/cvs/$cvId/edit  Editable workspace and live preview
```

## Validation

- Add focused tests for completion scoring and owner-scoped CV routes.
- Test a temporary authenticated account can create a CV, autosave, reload the saved content, open the editor, and sign out.
- Verify the editor at desktop and mobile widths, including the live preview and save state.
- Verify the AI call through the gateway and inspect its returned suggestion shape before claiming the feature works.

## Boundaries for this phase

- This increment uses an original, screen-preview template only. Full template switching, undo/redo history, PDF download, file import/OCR, and administrative publishing remain in later planned phases.
- The existing Phase 2 identity work stays in place; this adds the first protected product data and workspace experience.