<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep mobile navigation in the shared root layout with safe-area spacing so every page remains reachable without hiding its content.
- Validate analysis code names in a shared browser-safe module and persist the selected code with report requests; code names are styles, not claims of human review.
- Referral credit is granted server-side only for email-confirmed accounts under 7 days old; referral tables are service-role only so users cannot inflate counts.
- Scope opening-page visual treatments under .homepage-light; keep tool-page tokens unchanged so homepage revisions do not restyle calculations.
- Calculate Composite page results locally with the existing composite engine; show its uncertainty and alternatives without inventing houses, compatibility scores, or transits.
- Composite 12-month transits: daily scan of Jupiter–Pluto against composite points (1.5° orb) in src/lib/composite-transits.ts; texts are deterministic templates, no AI.

- End sessions through the shared account-session helper and clear account-bound query caches on identity changes; private state must never survive account switching.
- Generate VIP daily/synastry reports and staff Horary in authenticated server functions with current entitlement checks; UI visibility is not authorization.
- Keep partner and message reads gated by active VIP or admin in database policies; expired accounts retain rows but not access.
- Load message history with a timestamp-plus-ID cursor and fetch each inbox preview independently in batches of at most six; busy conversations must not hide other clients.
- Use unique IDs for every birth-form instance and invalidate selected place coordinates when its text changes; labels and calculations must target the same person/place.
- Mark composite windows active beyond the selected date range; clipped dates must not appear to be the true beginning or ending.

- Keep public signup/preregistration closed and paid activation rejected in decision validation and approve_vip; consulting gifts remain admin-only so direct calls cannot bypass owner-controlled access.
- Keep legal pages in public routes with a shared LegalPage layout; retain draft notices until controller identity, retention and transfer terms are verified. Describe actual providers and analytics settings rather than promising no third-party sharing.

- Public pages expose daily sky only, no personal astrology computation entry; keep dormant mini-analysis code pure and browser-local, with city-only geocoding, so it cannot store birth data if reused.

- Preserve the client platform with its original table grants and row-level access; reverse temporary access suspensions through forward migrations, never by deleting legacy client rows.

- Keep hosted public signup disabled (all providers) and preregistration RPC revoked; only the invitation-registration server handler may provision an unconfirmed account after validating the email-bound code. The signup trigger repeats validation and consumes hashed, expiring, single-use codes with row locking; email confirmation and admin-granted entitlement remain separate.
- Keep WhatsApp contact and personal invitation message construction in the browser-safe whatsapp-contact module; send manually, never include codes in app URLs or claim provider delivery.
- Disable legacy shared referral access; friends submit requests and administrators issue personal codes to prevent uncontrolled registration.
- Strip partner names before persistence and require separate notice/authority declarations with version/timestamp; these declarations never substitute for the partner’s legal consent.
- Track deletion requests with owner/admin RLS and administrator responses; status changes are not deletion fulfillment and must never claim otherwise.
- Administrator tool entitlement is role-derived, separate from client gifts; reject gifts to administrator accounts so self-approval cannot mint membership.
