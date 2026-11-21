# Phase 5 — PDF Quality & Download Plan

## Goal

Let signed-in users download a polished PDF of each CV while keeping the on-screen preview and PDF layout aligned across A4 and US Letter pages.

## What will be built

1. **Shared CV document renderer**
   - Move the current editable-preview presentation into a reusable, print-safe renderer.
   - Preserve the selected template, accent, font choice, density, header alignment, visible sections, custom section order, and private profile photo.
   - Use the same renderer for the builder preview and PDF source so a user sees the same content before downloading.

2. **PDF download control**
   - Add a clearly labelled download action to the CV builder.
   - Generate a PDF entirely in the browser from the owner’s currently saved CV; no public document endpoint or new document storage will be introduced.
   - Name the downloaded file from the CV title with a safe fallback.

3. **Paper and pagination rules**
   - Respect the existing A4 and US Letter selection.
   - Add print-specific page margins, repeatable spacing, page breaks that keep headings with their first item where possible, and clean multi-page continuation.
   - Keep long summaries, multi-item experience entries, expanded custom sections, Unicode text, and optional profile photos readable instead of clipped.

4. **Accurate preview state**
   - Add a PDF preview mode to show the selected paper dimensions, page boundaries, and continuation pages before downloading.
   - Keep the editing interface separate from the print surface so builder controls never appear in the PDF.

5. **Quality safeguards**
   - Wait for custom fonts and private image loading before exporting.
   - Give useful feedback if the PDF cannot be created and keep the user’s unsaved CV content intact.
   - Support reduced motion and keyboard access for the download control.

## Technical details

- Add a browser-only PDF export library only after the shared renderer exists; lazy-load it so normal editing remains fast.
- Keep the PDF source in frontend modules with no server-side PDF job, database table, or public file URL. This preserves private CV data and remains portable to the future PHP/MySQL backend.
- Use the CV document contract’s `pageSize` and selected-template field as the sole export inputs. No schema change is required.
- Add print CSS only for the dedicated CV document surface, using fixed paper dimensions and controlled page-break rules.

## Testing & acceptance criteria

- A user can download an A4 and a US Letter PDF from their own CV.
- The downloaded PDF includes the currently selected template, design options, visible sections, and optional photo.
- A two-or-more-page CV has no clipped text, overlapping sections, or builder controls in the output.
- The preview mode and downloaded output have matching section order, header treatment, and content.
- Tests cover filename sanitizing, page-size mapping, multi-page layout markers, Unicode text, long names, and hidden-section exclusion.
- Desktop and mobile checks confirm the download action remains usable; a generated multi-page PDF is inspected visually before Phase 5 is marked complete.