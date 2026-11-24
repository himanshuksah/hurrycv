# Whole-site visual refresh

## What will change
- Give HurryCV one confident visual language across the public site, sign-in, CV workspace, account, plans, and administrator screens.
- Keep the existing blue brand, white canvas, professional CV focus, existing pages, content, permissions, and workflows.
- Make hierarchy, spacing, typography, navigation, cards, forms, previews, filters, and actions feel more deliberate and consistently polished on desktop and mobile.

## Design direction
- Use a crisp editorial workspace aesthetic: generous white space, strong blue moments for primary actions, calm blue-gray supporting surfaces, precise borders, and document-inspired details.
- Establish shared reusable presentation patterns for page intros, data panels, preview surfaces, status indicators, and conversion sections rather than redesigning each page in isolation.
- Preserve real CV documents and template previews as the product focus; avoid decorative visual noise.

## Implementation
1. Refine global design tokens, typography, elevation, interaction states, and responsive foundations in the shared styling system.
2. Rebuild the shared header, footer, public page shells, template cards, and pricing surfaces around the updated visual system.
3. Refresh landing, template, feature, information, legal, pricing, and authentication pages using consistent section rhythm and clear calls to action.
4. Refresh the signed-in dashboard, CV library cards, editor workspace, plan/account experiences, and admin console while preserving every existing action and privacy safeguard.
5. Validate desktop and mobile presentation on representative public, signed-in, editor, plan, and admin flows; run focused tests and confirm no build errors.

## Technical details
- This is a frontend presentation refresh only: no schema, entitlement, CV content, or administrator permission logic changes.
- Shared UI remains built from existing semantic design tokens and shadcn controls.
- Existing route-level metadata, accessibility labels, and responsive behavior will be retained and improved where visual changes require it.