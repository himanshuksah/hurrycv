# Phase 4: Full CV Builder and Templates

## Outcome

Turn the existing CV editor into a complete, flexible builder where a job seeker can shape, reorder, duplicate, customise, and preview a CV before Phase 5 adds downloadable PDF output.

## Builder workflow

- Expand the editor into a clear, step-by-step workspace covering personal details, summary, experience, education, skills, projects, certifications, languages, interests, awards, volunteering, publications, references, and custom sections.
- Add section visibility controls, drag-and-drop section ordering, and per-section progress so users can focus only on the content relevant to an application.
- Add undo and redo for document changes, with a bounded history that survives normal editor interactions without affecting saved CV data.
- Add one-click duplication for individual repeatable entries such as a job, education record, project, award, publication, reference, or custom section.
- Retain visible autosave state, save recovery, CV completion, and the current AI suggestions workflow.

## Templates and customisation

- Let users choose from the existing original templates without re-entering their content; save the chosen template on the CV record.
- Add a template browser and in-editor template switcher with an accurate live preview.
- Introduce a browser-safe design settings contract for shared options such as font family, font size, accent colour, spacing, page size, and section visibility/order.
- Add template-specific options only where the template supports them, such as header alignment, sidebar emphasis, divider treatment, and information density.
- Keep every option validated and normalised before saving, so future PHP/MySQL migration remains straightforward.

## Photo handling

- Add optional profile photo upload, replacement, preview, and removal within the personal details step.
- Store images in a private account-scoped location; only the CV owner can read or change their own photo.
- Validate image type and file size before upload, and keep the editor usable without a photo.

## Preview and accessibility

- Replace the basic preview with a template-rendering layer that uses the same structured document and design settings as the editor.
- Keep the preview responsive, readable, and consistent across desktop and mobile.
- Make keyboard focus, labels, button names, empty states, and error feedback clear for every editor control.

## Data, privacy, and testing

- Reuse the existing owner-scoped CV record and its selected-template field; persist new design settings inside the portable CV document contract unless a separate indexed field is required.
- Keep all private CV operations behind authenticated server functions and preserve owner-only access rules.
- Add focused tests for undo/redo, section duplication, design-setting normalisation, and invalid photo-file rejection.
- Verify the complete authenticated workflow: create CV, choose template, edit and reorder sections, undo/redo, duplicate an entry, change customisation, upload/remove a photo, leave and return with saved state, at desktop and mobile widths.

## Phase 4 acceptance

- A user can make a professional multi-section CV without losing edits, and can undo or redo recent changes.
- A user can select and switch templates while keeping their content intact.
- A user can adjust supported template design options and see the live preview update immediately.
- A user can duplicate or reorder relevant content and sections without retyping them.
- A profile photo is optional, private, validated, and removable.
- All CV data, settings, and photos remain visible only to their owner.