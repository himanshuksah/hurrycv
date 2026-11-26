# Free and Premium template access

## What will change

1. Mark the first three established templates as Free and the remaining templates as Premium in the shared template catalogue.
2. Enforce plan access in the account functions:
   - Free Forever can own one CV total, including archived CVs.
   - Premium can create and duplicate CVs without a limit.
   - Both plans can start and edit any template.
   - The app’s PDF download action is blocked for a Free Forever CV using a Premium template.
3. Update the editor so Free Forever users can work on a Premium template with a visible background watermark and a clear Premium upgrade prompt instead of downloading it.
4. Add Free / Premium labels in both the signed-in template picker and the public template gallery, with All, Free, and Premium filters on the public gallery.
5. Update plan comparison wording to accurately reflect one CV and three Free templates versus unlimited Premium access.
6. Add focused tests for the three-template Free allowance, the one-CV Free limit, and Premium download eligibility.

## Technical details

- The existing `profiles.plan_key` field remains the source of truth; no new database table is needed.
- Limits are checked in authenticated server functions, so they cannot be bypassed from the browser.
- Template access is represented in the browser-safe shared template catalogue so previews, filters, and editor labels stay consistent.
- Watermark rendering is a reusable preview option; the actual Download PDF control is disabled for protected templates until Premium is active.
