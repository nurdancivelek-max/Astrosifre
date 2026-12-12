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
- Use stable label keys for mobile navigation items because the chart and signed-in account shortcuts may share a destination.
- Validate analysis code names in a shared browser-safe module and persist the selected code with report requests; code names are styles, not claims of human review.
- Referral credit is granted server-side only for email-confirmed accounts under 7 days old; referral tables are service-role only so users cannot inflate counts.
- Define the site-wide look only through semantic tokens in src/styles.css; pages never hard-code colors, so public pages and tools change theme together.
- Keep on-screen copy to one short sentence per block and legal texts behind footer links; long notices on working screens were rejected by the owner.
- Calculate Composite page results locally with the existing composite engine; show its uncertainty and alternatives without inventing houses, compatibility scores, or transits.
- Composite 12-month transits: daily scan of Jupiter–Pluto against composite points (1.5° orb) in src/lib/composite-transits.ts; texts are deterministic templates, no AI.

- End sessions through the shared account-session helper and clear account-bound query caches on identity changes; private state must never survive account switching.
- Generate VIP daily/synastry reports and staff Horary in authenticated server functions with current entitlement checks; UI visibility is not authorization.
- Keep partner and message reads gated by active VIP or admin in database policies; expired accounts retain rows but not access.
- Load message history with a timestamp-plus-ID cursor and fetch each inbox preview independently in batches of at most six; busy conversations must not hide other clients.
- Use unique IDs for every birth-form instance and invalidate selected place coordinates when its text changes; labels and calculations must target the same person/place.
- Mark composite windows active beyond the selected date range; clipped dates must not appear to be the true beginning or ending.

- Email/password applications create pending memberships without mandatory activation links; keep paid activation rejected and gifts admin-only.
- Keep legal pages in public routes with a shared LegalPage layout; retain draft notices until controller identity, retention and transfer terms are verified. Describe actual providers and analytics settings rather than promising no third-party sharing.

- Public pages may expose personal astrology calculators; visitor birth data stays browser-local and unsaved, while stored charts, account details and messages remain owner-only.

- Preserve the client platform with its original table grants and row-level access; reverse temporary access suspensions through forward migrations, never by deleting legacy client rows.

- Signup creates pending memberships regardless of metadata; administrator approval does not depend on email confirmation. Google remains disabled.
- Keep any WhatsApp contact construction browser-safe; never claim automatic provider delivery.
- Retire invitation-code and shared-referral entry points without deleting historical rows; friends apply directly and administrators approve access.
- Strip partner names before persistence and require separate notice/authority declarations with version/timestamp; these declarations never substitute for the partner’s legal consent.
- Track deletion requests with owner/admin RLS and administrator responses; status changes are not deletion fulfillment and must never claim otherwise.
- Administrator tool entitlement is role-derived, separate from client gifts; reject gifts to administrator accounts so self-approval cannot mint membership.

- Keep code-free application validation and signup in browser-safe club-registration.ts; pass no role, entitlement or invitation metadata.

- Keep synastry and daily-sky readings in deterministic, concise Turkish templates; retain visible planet names, aspect names and orb values, and avoid guaranteed outcomes.
- Derive synastry conclusions from the existing weighted aspect model; label scores as symbolic balance, never success probability, and omit scores without aspects.
- Build PDF reports from plain data in browser event handlers with embedded Unicode fonts; prepare before download/share, preserve uncertainty, and never persist or auto-send drafts.
- Compose composite summaries locally from unambiguous calculated aspects; share one text between screen and PDF to avoid invented narrative.
- Show reports in the in-page viewer (copy, share, print); never open a blob URL in a new tab, because iOS Safari fails with WebKitBlobResource.
- Build client-facing report text in src/lib/client-report.ts: aspect names stay, calculation jargon and position tables stay on the desk screen only.

- Keep homepage traffic reports admin-authorized server-side; label captured reports with their period and never imply live counts, unique people, or unsupported city data.

- Keep the homepage a compact tool directory with the shared daily-sky summary; full sky details belong at /gokyuzu. Public tools use browser-local calculations, and only the administrator workspace retains its route gate.

- Keep administrator tools out of the public homepage directory and messaging links only in the entitled member portal navigation; visibility must not replace server authorization.

- Store nonmember email contacts separately in admin-only managed_clients; never create credentials or attach private records to accounts automatically by email.
- Keep /rektifikasyon as a standalone public information route without loaders or forms, so a future external-project redirect cannot affect account or calculation flows.
