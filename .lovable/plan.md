# Phase 3: CV Data and Dashboard

## Outcome

Give job seekers a richer, internationally ready CV data model and a dashboard that makes every CV easy to find, assess, duplicate, archive, and continue editing.

## CV data

- Extend personal details with optional headline, website, date of birth, nationality, work authorization, and profile-photo reference fields; no sensitive detail is required.
- Add target country and CV convention fields so users can prepare country-appropriate applications without changing their core content.
- Add structured awards, volunteer experience, publications, references, and named custom sections while retaining all existing content.
- Normalize all new values safely and preserve Unicode, long names, absent photos, and empty optional fields.

## Dashboard

- Add an at-a-glance summary for total CVs, completion progress, and recently updated work.
- Support keyword search and filters for completion and target country.
- Add clear actions to continue editing, duplicate a CV, archive it, restore it, or permanently remove it after a confirmation step.
- Keep archived CVs out of the default workspace while retaining an accessible archive view for the owner.

## Data and security

- Extend existing private CV records with additive owner-scoped fields for country, convention, and archive state.
- Add owner-only server functions for listing active/archived CVs, duplication, archive/restore, and confirmed permanent removal.
- Preserve existing row-level access so a signed-in user can only see or change their own CVs and suggestions.

## Validation

- Add focused tests for optional international personal data, new section normalization, and archive/delete confirmation.
- Verify an authenticated user can create rich CV data, find a CV via search/filter, duplicate it, archive and restore it, and permanently delete only after confirmation.
- Verify dashboard and CV data entry at desktop and mobile widths.

## Phase 3 acceptance

- A user can maintain all planned CV content categories without being forced to provide sensitive personal information.
- Users can find, duplicate, archive, restore, and remove only their own CVs from the dashboard.
- Existing CV content remains intact and editable after the data model expands.