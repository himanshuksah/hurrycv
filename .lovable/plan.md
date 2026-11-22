# Dashboard draft library refinement

## What will change
- Rework the “Your drafts” area into a cleaner library header with a compact Drafts/Archive switch and aligned search and country filters.
- Make saved-CV previews use the same small, readable thumbnail format as the Sample templates shelf.
- Simplify each CV card so the title, last-updated status, completion, and actions are easier to scan without oversized preview space.
- Preserve all existing CV actions: continue, duplicate, share, archive/restore, and permanent removal.

## Technical details
- Update only `src/components/cv-dashboard.tsx`.
- Reuse the existing `ResumePreview`, design tokens, button components, filtering logic, and server-side CV data.
- Verify the updated dashboard at desktop and mobile widths with a signed-in preview session.
