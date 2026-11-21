# Dashboard experience refresh

## What users will see
- The signed-in dashboard, CV editor, and account pages will use the same HurryCV logo, navigation style, spacing, and mobile menu language as the public site.
- Signed-in navigation will prioritize **My CVs**, **Templates**, **Account**, and a clear **Create CV** action, with sign-out contained in the account menu area.
- The dashboard will become a focused job-seeker workspace: a welcome area, clear progress overview, quick ways to create or continue a CV, searchable CV library, and a template discovery strip.
- Empty, loading, archived, search, and mobile states will remain complete and easy to understand.

## Implementation
1. Extract the shared brand lockup and responsive header into a reusable browser-safe component with public and signed-in variants.
2. Replace the existing workspace header everywhere it appears, preserving sign-out and all existing protected links.
3. Refresh the dashboard hierarchy and CV cards using the current design tokens: strong primary action, compact status metrics, visual completion indicators, action menus, and clear archive controls.
4. Add a dashboard template discovery section using the existing template definitions and links to the public gallery; no new template data or private data access is introduced.
5. Validate desktop and mobile layouts with signed-in browser checks, preserve CV create/continue/archive/restore behavior, and run the related tests.

## Technical details
- This is a frontend-only refresh. Existing owner-scoped CV operations and routes remain unchanged.
- Shared navigation will use the existing TanStack routes and shadcn buttons.
- Existing semantic color and spacing tokens in `src/styles.css` remain the visual source of truth.
