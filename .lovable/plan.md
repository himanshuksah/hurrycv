# Minimal dashboard and CV walkthrough plan

## What will change
- Reduce the dashboard to a focused start action and an uncluttered CV library.
- Add a direct remove option to each CV, protected by the existing typed confirmation step.
- Keep archive, restore, and duplicate actions available without competing with the primary edit action.
- Complete one full CV and verify its PDF download after the user supplies the actual details to use.

## Technical details
- Refine the existing signed-in dashboard component while retaining its owner-only server actions.
- Reuse the current confirmation dialog and PDF workflow; no changes to CV ownership or data access.
- Check the signed-in dashboard and complete the selected template, editing, and PDF flow with the supplied CV details.
