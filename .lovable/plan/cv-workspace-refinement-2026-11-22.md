# CV workspace refinement

## What will change
- Make the workspace account control a true circular avatar button with a clear default person icon when no photo is available.
- Replace the typed deletion phrase with a short permanent-deletion warning and two choices: **Keep CV** and **Delete CV**.
- Rebuild the CV editing page into a desktop three-column workspace and a mobile editor-first workspace with the full live preview underneath and a hidden CV-section picker opened from the header menu:
  - left: compact CV-section navigator with completion check marks;
  - center: the active section’s clean, compact editing form;
  - right: a stable full CV preview sized for readable review.
- Keep one section active at a time: Personal details opens first, and choosing another section closes the prior one.
- Make the preview use the selected template without the narrow-column text wrapping shown in the screenshot.

## Rules and safety
- Keep all CV data private and continue saving changes automatically.
- Preserve the existing template selector, PDF download, photo upload, import flow, and AI suggestions.
- Keep the mobile layout stacked and usable.
- Update the permanent-deletion test to confirm that the owner-facing alert is the required final confirmation.

## Technical details
- Add a browser-safe section-completion helper for the left navigator.
- Simplify the delete server function input because the final alert confirmation replaces the typed phrase.
- Reuse the existing CV document renderer for the right-side preview and print output.