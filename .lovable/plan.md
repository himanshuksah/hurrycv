# Plans and upgrade experience

## Goal

Give every HurryCV account a clear Free Forever plan from sign-up, a Premium plan destination, and a safe upgrade-request flow while payment pricing is still being decided.

## What will be built

1. **Free Forever by default**
   - Add a protected account-plan field with `free` as the default for every existing and newly created account.
   - Ensure users cannot change their own plan from the browser.
2. **Pricing page**
   - Add a public `/pricing` page that clearly compares Free Forever and Premium.
   - Keep Premium pricing unset for now rather than inventing a price; the Premium card explains that final checkout will appear once pricing is confirmed.
3. **Account plan page**
   - Add a protected `/plan` page that shows the member’s current plan, Free Forever entitlement, Premium benefits, and upgrade status.
   - Let a user submit one Premium upgrade request. Show a clear pending state after submission.
4. **Navigation and admin visibility**
   - Add “Premium plan” to the profile menu on desktop and mobile.
   - Add a plan summary to account settings.
   - Add upgrade-request visibility and status management to the administrator workspace, with every administrator decision written to the activity log.

## Safety and payment readiness

- The Free Forever plan remains the default for every sign-up and preserves the existing promise to build, import, edit, and download CVs for free.
- No money is collected until a price, business country, and payment setup are confirmed. The initial upgrade action records interest only; it does not promise a paid benefit or change access.
- Account-plan changes remain server-verified and administrator-audited.

## Technical details

- Extend profiles with a server-managed plan key and create owner-visible upgrade-request records.
- Use authenticated server functions for plan reads, upgrade requests, and administrator status changes.
- Add focused tests for Free Forever normalization and preventing duplicate pending upgrade requests.
- Create the public and protected route files together, each with unique page metadata.