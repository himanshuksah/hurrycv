# Phase 6 — Resume import and confidence review

## What users will be able to do

1. Upload a private PDF or DOCX resume from the CV workspace.
2. Have its content extracted and organised into editable CV sections.
3. Review each imported section with a clear confidence label before applying it.
4. Import only the sections they want, without overwriting their existing CV until they confirm.
5. Continue editing, saving, previewing, and downloading the imported CV as usual.

## Build approach

- Add a private `resume-imports` file area with strict owner-only access, accepting PDF and DOCX files up to a safe limit.
- Add an owner-scoped import record that stores file details, processing state, extracted document data, confidence by section, and safe error details.
- Add portable validation and import-review rules for supported file types, file size, confidence normalization, and merge decisions.
- Extract PDF content through the AI-powered document workflow and handle both text PDFs and scanned pages; DOCX content will be converted to text before analysis. The parser prompt will account for multi-column resumes and return a strict editable CV document plus section confidence values.
- Keep all parsing, file access, and AI calls inside authenticated server operations. No uploaded resume is publicly addressable, and no user can access another user’s file or import result.
- Add an import action to the dashboard and a focused review panel in the builder, showing detected sections, confidence, and choices to replace or add content before saving the result.
- Add tests for file validation, confidence mapping, selective section import, and preservation of existing CV data. Verify upload, processing, review, and save with a signed-in browser session.

## Technical details

- Use the existing CV document contract as the import target, so imported CVs retain templates, PDF output, autosave, and future PHP/MySQL portability.
- Use the existing owner-authenticated server-function pattern and Lovable AI Gateway Responses API. The AI request remains server-side and returns a plain structured result.
- Store only metadata, the parsed result, and section confidence in the database; originals stay in private storage. Failed imports keep a user-friendly status without exposing processing details.
- OCR for scans is handled by the document-aware AI request, while the saved import result records that scanned-content review may be needed.

## Acceptance criteria

- PDF and DOCX uploads are validated, private, and available only to their owner.
- A resume imports into editable CV sections with an understandable confidence indicator for every relevant section.
- Users can choose what to bring into their CV, and unselected existing content remains unchanged.
- Text-first, multi-column, and scanned-PDF paths degrade safely with a reviewable result or a clear retry message.
- The imported CV renders correctly in the shared screen/PDF preview and keeps existing autosave behavior.
- Focused automated tests and signed-in desktop/mobile checks pass.