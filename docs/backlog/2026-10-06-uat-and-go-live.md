# Backlog — organizer UAT and go-live

Compiled 2026-10-06 from every open branch, PR, spec task list, quickstart "owed" row,
the ROADMAP M3 checklist and the 2026-09-27 UAT findings. This is the single ordered
list of what stands between today and (a) inviting real organizers to the training
deployment and (b) going live on production with a clean environment.

**Status 2026-11-22:** (b) is done — production has been live since 2026-10-07. Phases 0–3
are complete and archived (see below); Phase 4 has BL-12 open; Phase 5 (the organizers'
vendor-side UAT feedback, triaged 2026-10-31) reached prod in BL-17 on 2026-11-03 — UAT2-6
(email copy) remains for a later promotion. Phase 6 (post-launch hardening) is on prod:
BL-19–BL-23 in BL-24 (2026-11-21), spec 012 on 2026-11-22; only the optional BL-25–BL-27
remain.

**Status 2026-12-25:** Phase 7 added after a status review — a dependency security update, the
organizers' editable email wording, and a full security review. Record:
`docs/handoffs/2026-12-25-organizer-notes-and-next-work.md`.

Decisions this list is built on (Owen, 2026-10-06):

- **Go-live stack is Vercel + hosted Supabase.** Spec 008 (self-hosting) is a
  post-launch track and sits in the Deferred section.
- **"Clean slate" means all of:** dev/UAT data reset, a prod reset right before the
  first real event, repo hygiene, and truing up the stale docs.
- The organizer-invite path already works end to end on `uat-holigay-yyc.vercel.app`
  (spec 010 rows D1–D8). Organizers _could_ be invited today; Phase 1 is what spec 010
  itself said should land first.

## How to work this list

- **One item = one branch off `dev` = one PR**, commit tagged `[<ID>]`, gated by
  `npm run lint && npm test && npm run build` (plus `npm run test:security` when the
  change touches SQL or RLS). Tick the box only after the PR merges. This is the
  constitution's workflow; the list does not replace it.
- **Nothing starts without Owen naming the item.** Agents may prepare, but not begin.
- **IDs:** an existing spec task keeps its ID (`007-T019`); a UAT finding keeps its
  number from `docs/handoffs/2026-09-27-uat-findings.md` (`UAT-6`) or, for the October
  2026 vendor-side round, from `docs/handoffs/2026-10-31-vendor-uat-findings.md`
  (`UAT2-5`); new items are `BL-nn`.
- **Owner:** `agent` (repo work), `Owen` (dashboard, decisions, prod), or
  `joint` (Owen drives Chrome or types passwords while the agent follows).
- **Prod rule:** anything that reads or writes the production project needs the
  session in default permission mode (auto mode denies prod-touching commands) and an
  inventory read → confirm → write → verify sequence. Dev writes go through the
  Management API and are fine in either mode.
- **Evidence:** manual items are done when their row in the owning spec's
  `quickstart.md` is filled. New manual items record evidence in this file, under the
  item.
- No Claude co-authoring trailers on commits or PRs.

Phases are ordered. Inside a phase, items are ordered by dependency, then by value.
Items marked `[P]` can run in parallel with their neighbours.

---

## Phases 0–3 — complete (archived)

Phase 0 (repo hygiene, 2026-10-06), Phase 1 (before the first organizer invite, 2026-10-06,
PRs #46–#51), Phase 2 (organizer UAT, 2026-10-06/07, PRs #52 and #55–#57) and Phase 3
(production rollout, 2026-10-07/08, PRs #58/#59 plus the dashboard work recorded in the
007/009/010 quickstarts) are all ticked. Their items and evidence records moved verbatim to
`docs/archive/backlog-2026-10-06-phases-0-3.md` on 2026-10-08 (BL-10). Outcome: `dev` → `main`
promoted 2026-10-07 (`66fc1dd..94e6f6d`), production live on `vendors.holigayeventsyyc.ca`,
prod smoke 5/5 with a live submission 2026-10-08, prod data 0 events / 0 vendors / 0 objects.

Housekeeping 2026-10-08 (BL-02-style, Owen's go in chat): the squash-merged remote branches
`uat-3-signup-session-message` and `uat-9-signup-subtitle` (#59, #58) deleted; `main` still
awaits the single Phase 4 promotion (Owen runs it — auto mode denies pushes to `main`).

---

## Phase 4 — Go-live clean slate and docs truth-up

- [x] **BL-08** (run 2026-10-08, near no-op — see record) — Prod reset right before the first real event, using BL-04. Keep Owen's
      admin and the real organizers; remove every test event, vendor, application,
      attachment, bucket object and throwaway user from Phase 3. Inventory read →
      Owen confirms → write → verify. (Prod was last wiped 2026-09-19; Phase 3 adds test
      rows again.)
      Owner: Owen's go, agent executes in default mode · Shape: SQL + storage ·
      Blocked by: 007-T021, 009-T018 · Done when: verify query recorded under this item.
      **Record (2026-10-08, ~22:00 MDT; Management API read path, default mode, prod
      `hgmfjvjlxrhdojwlkgap`).** Runbook §1.1 inventory: `events` 0, `event_questionnaires` 0,
      `event_questions` 0, `vendors` 0, `applications` 0, `application_answers` 0, `attachments` 0,
      `questionnaire_templates` 0, `template_questions` 0, `user_profiles` 2, `auth.users` 2,
      `storage.objects` (attachments) 1 — only `uploads/.emptyFolderPlaceholder` (0 bytes). §1.2:
      the maintainer's admin (created 2025-12-26) and the `+prod-org` organizer from 009 P7
      (created 2026-10-08), both confirmed. Phase 3's smoke rows were already removed by 007
      T021, so **no write was needed**. Decision (Owen, in chat): the `+prod-org` organizer
      **stays** — it is the maintainer's own alias and the only organizer seat on prod until
      BL-12. Verify query (re-run after BL-13): `events` 0, `vendors` 0, non-placeholder bucket
      objects 0. Observation, not acted on: `questionnaire_templates` is 0 on prod, so the
      builder's "seed from template" has nothing to offer there until a template is created.
- [x] **BL-09** (run 2026-10-08) — Final `npm run smoke` against prod after the reset; record the date
      in `docs/runbooks/event-week-smoke.md`.
      Owner: agent · Shape: terminal · Blocked by: BL-08.
      **Record (2026-10-08, 22:11 MDT).** Run right after the Phase 4 promotion
      (`94e6f6d..e342cf6`) reached Production (Vercel status `success`; `/`, `/apply`, `/login`,
      `/signup` → 200, `/api/keepalive` without a header → 401, the #58 sign-up subtitle live):
      `PASS app-pages`, `private-tables-closed`, `questionnaire-invariant (no active events)`,
      `submit-rpc-event-gate`, `organizer-rpcs-denied` — all 5, exit 0. Anon key from
      `supabase projects api-keys`. Dated entry in `docs/runbooks/event-week-smoke.md`.
- [x] **009-T019** (PR #60 merged 2026-10-08) — Docs and constitution PATCH per FR-031: CLAUDE.md Epic 4 row
      ("Partial … pending service-role client" is wrong — spec 009 shipped it),
      `docs/ARCHITECTURE.md` line 224 ("one TODO (`team.ts` invite stub)" no longer
      exists), `docs/ROADMAP.md` current-state row "Organizer invites: UI only", notes
      under 007 T013/T015 and 008 T008/T013, archive TASKS 4.2.x, constitution 1.1.2.
      Owner: agent · Shape: PR · Blocked by: 009-T018 (dates).
- [x] **007-T022** (PR #61 merged 2026-10-08) — M3 close-out: tick every M3 checklist box in `docs/ROADMAP.md` with
      PR or date (Resend domain → T002/T003 2026-09-20; keep-alive → T008; backups and
      drill → T010 2026-09-17; env module → PR #10; organizer accounts → BL-06/P7;
      smoke → T011/T021); set the 007, 009 and 010 rows in `specs/README.md` to shipped
      with PRs and dates; rewrite the "Current Development Phase" and "Recent Changes"
      paragraphs in CLAUDE.md; remove the dead `docs/uat/<date>-organizer-dry-run.md`
      reference from `docs/M3-PLAN.md`; confirm `git diff main dev` is empty.
      Owner: agent · Shape: PR · Blocked by: 007-T021, 009-T019.
- [x] **BL-10** (PR #62 merged 2026-10-08) — Mark M3 done and M4 entered in `docs/ROADMAP.md` "Milestones to
      production"; move spec 008 to a "post-launch" note in `specs/README.md`; tick the
      M3 exit criteria in `docs/M3-PLAN.md`; archive this backlog's completed phases
      with a closing note.
      Owner: agent · Shape: PR · Blocked by: 007-T022.
- [ ] **BL-12** (also covers **prod**: 009 P7 on 2026-10-08 was a rehearsal with `+prod-org`, so the real organizers are invited on both hosts here) — Invite the real organizers from `/dashboard/team` (role picker →
      Organizer). Until then the organizer seat is Owen on the `+uat-org` account (BL-06).
      Record who (role only, no addresses) and when in
      `specs/010-invite-only-uat/quickstart.md`, and tell them what to test.
      Owner: Owen · Shape: UI · Blocked by: BL-10 · Done when: the organizers have signed
      in and land on `/dashboard`.
      **Observation (2026-10-31, dev inventory for UAT2-5):** two real organizers were invited on
      the training site on 2026-10-11 and have signed in (each also holds a `+vendor` alias
      account). The training half is done in practice; prod not checked — tick when both are.
- [x] **BL-13** (added and run 2026-10-08) — `/forgot-password` live mail on
      **prod**: the reset template was set (009 row P4) but never exercised by a real mail.
      Request a reset for an existing prod account (Owen's admin or the `+prod-org`
      organizer) → mail from `noreply@holigayeventsyyc.ca` with the §2 body → link →
      `/set-password` signed in → new password → `/dashboard`. Record the date and link host
      under this item and cross-reference 009 quickstart P4. Run alongside BL-09.
      Owner: joint · Shape: UI + mailbox · Blocked by: nothing · Done when: recorded here.
      **Record (2026-10-08, ~22:15 MDT).** Agent (Chrome extension) submitted
      `/forgot-password` on `vendors.holigayeventsyyc.ca` for the maintainer's admin address →
      neutral "If that address has an account, a reset link is on its way." Owen: mail from
      `noreply@holigayeventsyyc.ca`, link host `vendors.holigayeventsyyc.ca` (`/auth/confirm`,
      type recovery) → landed signed in on `/set-password` → new password → `/dashboard`.
      Corroborated by a read-only prod query: `auth.users.last_sign_in_at` 2026-10-09 04:16Z
      (the link's `verifyOtp`), `updated_at` 04:18Z (the password change). 009 quickstart P4
      annotated. Pass.
- [x] **BL-14** (added and run 2026-10-09) — Serve the training deployment at
      `training.holigayeventsyyc.ca`: Vercel branch domain (Preview / `dev`) on the
      `holigay-yyc` project, one GoDaddy CNAME `training` → `2dca14a070d5bcca.vercel-dns-017.com`
      (the same per-project target as `vendors`), dev Supabase `site_url` → the new host and
      the host appended to `uri_allow_list`.
      Design: `docs/superpowers/specs/2026-10-09-uat-custom-domain-design.md`; plan:
      `docs/superpowers/plans/2026-10-09-uat-custom-domain-plan.md`.
      Owner: joint (agent drives Chrome + Management API, Owen signed in) · Shape: dashboards +
      API + docs PR · Blocked by: nothing · Done when: an emailed link's host is the new domain.
      **Record (2026-10-09).** Vercel row Valid Configuration on branch `dev` (`vendors` still
      Production); GoDaddy zone 12 → 13 records (reached through Delegate Access → Access now);
      HTTPS `200 0` after a ~2 min certificate wait; `/signup` 404 on the new host (invite-only
      intact). Management API read-back `site_url` = `https://training.holigayeventsyyc.ca`,
      allow-list = git-dev, uat vercel.app, training (each `/**`). `/forgot-password` on the
      new host for `+uat-org` → neutral message → Owen opened the mail and clicked the link →
      landed signed in on `training.holigayeventsyyc.ca/dashboard`. (A first mail, opened late,
      reported the link expired; a fresh request worked.) `uat-holigay-yyc.vercel.app` and
      `vendors.holigayeventsyyc.ca` 200; `vendors`/`send`/`rsend`/`resend._domainkey` unchanged
      (dig diff empty). Pass.

---

## Phase 5 — Vendor-side UAT feedback (October 2026)

Source: `docs/handoffs/2026-10-31-vendor-uat-findings.md` — the organizers tested the vendor
side of the training site on 2026-10-11; Owen triaged the notes with the agent on 2026-10-31
and every decision is recorded there (phone out; three product links with the first required;
new default booth question with the lottery acknowledgement; the unlinked-application cause
and fix; sign-off and footers; email copy draft). `UAT2-n` IDs keep their number from that
doc. Items 2, 3 and 5 are independent `[P]`; the organizers review each on the training site
as it merges.

- [x] **BL-15** (PR #66 merged 2026-10-31) — This record: the handoff doc, this phase, the BL-12 observation and the
      Deferred CRM note.
      Owner: agent · Shape: docs PR · Blocked by: nothing · Done when: merged to `dev`.
- [x] **UAT2-7** (PR #67 merged 2026-10-31; training mail confirmed the same day) — Sign-off "Yours in Holigay Cheer, Lauren, Sandy, Tony, and Beans" and
      footer "© {year} Holigay Events YYC. Don't steal, that's not cool." in both email templates
      (HTML and text), the email wrapper and the public site footer, from one constants module;
      unit tests assert the templates carry the constants.
      Owner: agent · Shape: PR · Blocked by: nothing · Done when: a training-site confirmation
      mail shows both lines.
- [x] **UAT2-3 + UAT2-4** (PR #68 merged 2026-10-31; migration `014` on dev the same day; checked on the training site with the throwaway active event "UAT2-3 Booth Default Check (delete me)", `49761999`, left for the organizers to see) — Default booth question re-seeded from
      `src/lib/questionnaire/default-questions.ts`: the five spaces (keys and labels in the
      handoff), the tables-and-chairs plus lottery help text, a required yes/no acknowledgement
      shown only when `corner` is chosen, and radio rendering for single-select questions with
      up to six options. Takes migration `014` (seed RPC accepts per-question `id` and
      `show_if`; spec 011's migration becomes `015`).
      Owner: agent · Shape: PR · Blocked by: nothing · Done when: a **new** event on the training
      site shows the five options, the help text, and the acknowledgement appears on choosing
      Corner (published questionnaires are locked, so the existing event will not change).
- [ ] **UAT2-6** — Email body copy. The draft is in the handoff doc; Owen takes it to the
      organizers and brings back their wording; the PR lands once settled. Auth emails (confirm,
      invite, reset) are dashboard templates on each project, changed by hand if wanted.
      Owner: joint · Shape: copy, then PR · Blocked by: organizer feedback.
      **Update (2026-12-25):** to be absorbed by BL-29 — once organizers can edit the wording
      themselves, the draft becomes the starting text rather than a PR of its own. Tick with BL-29.
- [x] **BL-18** `[P]` (added 2026-11-03; seen in spec 011's training walkthrough, row D2; closed 2026-11-04 with no change) — Vendor
      invites carry organizer copy. The Supabase "Invite user" template (spec 009
      `contracts/email-templates.md` §1, the same on dev and prod) says "An admin has invited you to
      help run the Holigay Vendor Market", but since spec 010 the Team page also invites vendors, and
      they get that sentence too. Two ways: (a) one wording that fits both roles — a dashboard edit
      on both projects, no code; (b) role-specific wording — `inviteOrganizerCore`
      (`src/lib/team/invite-organizer-core.ts`) passes the role as user metadata
      (`inviteUserByEmail(email, { data: { invited_role } })`) and the template branches on
      `{{ .Data.invited_role }}`. Whichever lands, update the 009 contract to match.
      Owner: joint (Owen picks the wording and edits both dashboards; agent for (b)'s PR) · Shape:
      copy + dashboard, optionally a PR · Blocked by: nothing; fits UAT2-6's copy pass · Done when: a
      Vendor invite on the training site reads as a vendor invitation and prod's template matches.
      **Closed (Owen, 2026-11-04): not needed.** On prod, vendors create their own accounts; on the
      training site, a vendor invite goes to someone helping with UAT, so the wording doesn't matter.
      If an admin does pick Vendor on prod's Team page, the email reads oddly but the link works and
      the role is right. The Invite user template stays as spec 009's contract has it.
- [x] **BL-16** `[P]` (PR #70 merged 2026-11-02; `specs/README.md` lists 011) — Write spec 011 (`specs/011-vendor-linking-and-contact-fields/`:
      `spec.md`, `plan.md`, `tasks.md`) from the outline in the handoff: story 1 account ↔ vendor
      linking (UAT2-5), story 2 contact block (UAT2-1, UAT2-2), story 3 legacy form retirement;
      one migration `015` (`014` went to UAT2-3+4).
      Owner: agent · Shape: docs PR · Blocked by: nothing · Done when: `specs/README.md` lists 011.
- [x] **011 tasks** (T002–T015 and T017 done 2026-11-02/03 — PRs #71, #72, #74–#79; `015` on dev 2026-11-02 and prod 2026-11-03; evidence rows D1–D9, P1–P2 in the 011 quickstart; T016 is this docs close) — Spec 011 implemented task by task, one PR each, on Owen's go per task;
      migration `015` to dev → training walkthrough (apply signed in; apply signed out then
      invite; invite then apply) → migration to prod in default mode with the inventory → confirm
      → write → verify sequence.
      Owner: agent; Owen for prod · Shape: PRs + SQL · Blocked by: BL-16.
- [x] **BL-17** (run 2026-11-03 as spec 011 T015; UAT2-6 goes out in a later promotion — Owen's call) — Promotion `dev` → `main` after the round; `npm run smoke` against prod; a new
      event on prod shows the new default questionnaire; record in the event-week runbook.
      Owner: joint · Shape: promotion · Blocked by: everything above.
      **Record (2026-11-03, default mode, Owen present).** Migrations `014` and `015` applied to prod
      first (011 quickstart row P1; prod history now ends `013`, `014`, `015`). Promotion: fast-forward
      `5003918..b6ea7e5` (24 commits: BL-14, BL-15, UAT2-7, UAT2-3+4, spec 011), Vercel Production
      `success`. `npm run smoke` against prod 5/5 before and after the click-through. A new event
      (`SMOKE TEST — DELETE ME 2026-11-03`) was seeded with the five booth spaces, the help text and
      the corner acknowledgement (`show_if` corner — shown only on Corner on `/apply`); a signed-in
      submission by a throwaway vendor listed on its dashboard first load, the review page showed the
      product link, Approved sent the status mail, both mails from the verified domain. Test data
      removed in one transaction; prod back to the admin + `+prod-org`, 0 events / 0 vendors / 0
      bucket objects. Full record: 011 quickstart row P2; dated entry in
      `docs/runbooks/event-week-smoke.md`.

---

## Phase 6 — Post-launch hardening (November 2026)

Source: the 2026-11-21 status review. Plan, triage and per-task steps:
`docs/superpowers/plans/2026-11-21-post-launch-hardening.md`. One task per PR, on Owen's go.

- [x] **BL-19** (PR #82 merged 2026-11-21) — This record: the plan file and this phase.
      Owner: agent · Shape: docs PR · Blocked by: nothing.
- [x] **BL-20** (PR #83 merged 2026-11-21) — Active events with a blank deadline are listed on `/` and `/apply`; the
      deadline is compared as an Edmonton calendar day.
      Owner: agent · Shape: PR · Owen chose "list them"; review also fixed the organizer list's past-deadline colour.
- [x] **BL-21** (PR #84 merged 2026-11-21) — `requireRole('organizer')` on the five organizer reads in
      `applications.ts` and `events.ts`.
      Owner: agent · Shape: PR · Blocked by: nothing.
- [x] **BL-22** (PR #85 merged 2026-11-21) — Action tests for `updateUserRole` and `updateEventStatus`; the three
      `as Role` casts removed.
      Owner: agent · Shape: PR · Blocked by: BL-21 (both edit ROADMAP Tier 3).
- [x] **BL-23** (PR #86 merged 2026-11-21) — A refused submission stays on screen as an inline alert (F-005).
      Owner: agent · Shape: PR · Blocked by: nothing.
- [x] **BL-24** (`main` `1f171b4..6c6a9cc` 2026-11-21) — Promotion `dev` → `main` after BL-20–BL-23; event-week smoke runbook.
      Owner: joint · Shape: promotion · Blocked by: BL-20–BL-23.
- [x] **Spec 012** (PRs #87–#89 merged 2026-11-22; `016` on dev and prod; promoted `6c6a9cc..4027ce7`) — Vendor data isolation: attachment read/delete rules, the
      `users_with_roles` read, organizer notes, the submission deadline check (Owen, 2026-11-21), and a
      cross-vendor isolation suite. Migration `016`.
      Owner: agent; Owen for dev/prod · Shape: Speckit spec · Blocked by: nothing.
- [ ] **BL-25** `[optional]` — Mobile pass at 375 px (Epic 6.10).
- [ ] **BL-26** `[optional]` — File previews on the apply form (Epic 6.9).
- [ ] **BL-27** `[optional]` — Questionnaire answers in the CSV export (F-001).

---

## Phase 7 — Security and organizer email wording (December 2026)

Source: the 2026-12-25 status review, the organizers' notes document and the security mail in
the maintainer's inbox. Record and decisions:
`docs/handoffs/2026-12-25-organizer-notes-and-next-work.md`. One session per item, on Owen's go.

- [ ] **BL-28** (PRs #91, #92 merged 2026-12-25; `main` `4027ce7..3bfb00a` 2026-12-25; **left: Dependabot
      alerts**) — Dependency security update. `npm audit` on 2026-12-25: 29 advisories, 11 in
      production dependencies; `next` 16.0.7 → the audit's fix (16.5.3), `zod`, `resend`, then
      `npm audit fix` for the rest without major bumps. Gate, training-site check, promotion with
      the event-week smoke. Also turn on Dependabot alerts for this repository (they are off).
      Owner: agent; Owen for the promotion and the GitHub setting · Shape: PR + promotion ·
      Blocked by: nothing.
      **Record (2026-12-25).** `next` and `eslint-config-next` 16.5.3, `zod` 4.6.7, `resend` 6.51.2,
      dev tooling by `npm audit fix`. Audit 29 → 2, production dependencies 11 → 0; the two left are
      the Supabase CLI and its `tar`, held (BL-32). The newer React hooks lint rule flagged five
      effects, fixed in code (both dashboard layouts, the applications filter, the admin and team
      pages). #92 turns off the `AGENTS.md` that `next dev` writes since 16.3. Training: ten routes
      answer as before, smoke 5/5, full click-through, test data removed. Production: the 2026-12-25
      entry in `docs/runbooks/event-week-smoke.md`. Found on the way: BL-31.
- [ ] **BL-29** — Organizer-editable email wording: organizers edit the text of each app email,
      one shared set for all events; look and style stay in code (Owen, 2026-12-25). Brainstorm →
      Speckit spec (next free number) → plan → tasks. Absorbs UAT2-6 and the three open email
      notes (first-name greeting, reference number, "What Happens Next" wording).
      Owner: agent; Owen for decisions and dev/prod · Shape: Speckit spec · Blocked by: nothing
      for the design; implementation after BL-30's audit phase.
- [ ] **BL-30** — Full security review. Phase 1: a read-only audit of the whole application
      ending in a ranked findings list. Phase 2: fixes, each as its own spec or item. Known
      inputs: ROADMAP Tier 3, the Supabase advisor warning on `users_with_roles`, the hardening
      plan's "Noticed while planning" list. Decide first where findings are kept — this
      repository is public.
      Owner: agent; Owen for hosted-project reads and decisions · Shape: audit, then specs ·
      Blocked by: BL-28 (audit the patched tree).
- [ ] **BL-31** — Uploads over about 4.5 MB fail on Vercel. The apply form accepts 10 MB and
      `next.config.ts` allows 11 MB, but Vercel refuses a larger request body before the app sees it
      (`413 FUNCTION_PAYLOAD_TOO_LARGE`). Measured on training 2026-12-25: a 4.2 MB body passes and a
      5.2 MB one is refused, on the build before BL-28 and the one after; BL-11's check passed because
      its file was 4.0 MB. The form then stays on "Submitting…" with no message (the missing
      try/catch in the 2026-11-21 plan's "Noticed while planning" list), so fix both together.
      Decide: upload from the browser straight to Supabase Storage (keeps 10 MB), or lower the limit
      to 4 MB and say so on the form. Off Vercel, Next itself keeps only the first 10 MB of a body
      behind the middleware (`experimental.proxyClientMaxBodySize`), which matters to spec 008.
      Owner: Owen (decision), agent (PR) · Shape: PR · Blocked by: nothing.
- [ ] **BL-32** — Supabase CLI 2.65.6 → a version without the `tar` advisory (2.122.1 on 2026-12-25).
      Dev-only, never deployed; held out of BL-28 (Owen, 2026-12-25) because it changes the local
      stack. Move the exact pin in `package.json` and `setup-cli` in `.github/workflows/ci.yml`
      together, check the `supabase start -x` service names, and run the security suite on the new
      stack.
      Owner: agent · Shape: PR · Blocked by: nothing.
- [ ] **BL-33** — Rename `src/middleware.ts` to `proxy.ts`. Next 16 deprecates the old name and prints a
      notice on every build. Not only a rename: `proxy` runs on the Node.js runtime, not edge, so
      check the route protection and the invite-only 404 on a preview.
      Owner: agent · Shape: PR · Blocked by: nothing.

---

## Deferred — listed, not prioritized

Not needed for UAT or go-live on the current stack.

- **Spec 008 self-hosted infrastructure**, T002–T027 (26 open tasks), plus the eight
  findings in `specs/008-self-hosted-infrastructure/review-2026-09-19.md` (BL-01) to fix
  in the spec before any task starts. Post-launch.
- **Application timeline** (organizers' notes, read 2026-12-25) — progress steps a vendor can
  see: received → reviewed → accepted / waitlisted / declined → vendor confirms or withdraws
  (with a deadline) → awaiting payment (with a deadline) → payment received → a countdown to
  the day. Adds application statuses and emails, so it needs its own brainstorm and spec once
  the organizers confirm they want it. BL-29's email set should be built so new emails slot in.
- **CRM for vendor email** (Owen, 2026-10-31) — wait until the organizers say what they want to
  do with it. Tiers, cheapest first: an in-app log of every email sent per application;
  organizer-edited templates plus "email all approved vendors for this event"; a third-party
  CRM sync (easy to call, but a second copy of vendor data outside Supabase, and anything
  beyond transactional mail needs consent under Canada's anti-spam law). Scope the first two
  tiers as a spec when asked.
- ~~**Deadline-less events never reach `/apply`** (observed 2026-10-31 while checking UAT2-3):
  `getActiveEvents` in `src/lib/actions/applications.ts` requires `application_deadline` to be
  in the future, so an active event saved with the optional deadline blank is invisible to
  vendors and `/apply?event_id=` says "Event not found". Decide between listing deadline-less
  events and making the deadline required on the event form. → **BL-20**.~~ Fixed by BL-20.
- ~~**UAT-10** — `attachments_authenticated_select` (migration 011) lets any signed-in
  user read or sign any object in the bucket. Scoping reads to organizers plus the
  owning vendor is an RLS change, so it needs a spec (ROADMAP Tier 3 candidate). → **spec 012**.~~
  Fixed by spec 012 (migration `016`, on prod 2026-11-22): `attachments_select_own_or_organizer`.
- **ROADMAP Tier 3 leftovers:** shared `ActionResponse<T>`; `requireVendor()` helper;
  `requireRole('organizer')` on organizer-facing reads in `applications.ts`/`events.ts`;
  split `applications.ts`; atomic `updateTemplate`; cross-vendor isolation security
  suite; tests for `admin.ts` role changes and `updateEventStatus`; the `as Role` cast
  in `admin.ts`. (`requireVendor()` is partly met by spec 011's `resolveVendorId()`; the
  legacy-submit attachment orphaning went with the legacy form.) Read-auth, the tests and the cast are BL-21/BL-22; cross-vendor isolation is spec 012 (shipped 2026-11-22); the rest is parked with reasons in the 2026-11-21 plan.
- **ROADMAP Tier 4:** ~~retire the legacy form~~ (spec 011, 2026-11-03); role in JWT claims; email via `after()`;
  structured logging; Epic 6.9 file previews; Epic 6.10 mobile polish (375 px pass,
  44 px touch targets); shared icon module.
- **Organizer judgement calls, decided 2026-10-07** (Phase 2 session, verbatim answers in
  the rehearsal log): CSV export lacks questionnaire answers (F-001) — "backlog"; its blank
  legacy Booth/Categories/Requirements columns were dropped by spec 011's eleven-column export; the
  duplicate-application refusal is a four-second toast with no inline message (F-005) —
  "later"; fixed by BL-23; closed events cannot be reopened (F-003) — "backlog with the close copy change"
  (copy shipped in #55; reopen itself waits on the organizers). Unsaved-notes-in-email
  (F-002) and the missing event filter (F-006) were fixed in Phase 2.

---

## Sources

- Branches and PRs: `git branch -a --merged dev`, `gh pr list` on 2026-10-06.
- `specs/007-production-readiness/tasks.md` (T008, T014–T022 open),
  `specs/009-organizer-invites/tasks.md` (T017–T019),
  `specs/010-invite-only-uat/tasks.md` (T011, T012),
  `specs/006-close-public-data-exposure/quickstart.md` (two "Still owed on prod" boxes).
- `docs/handoffs/2026-09-27-uat-findings.md` (items 1, 4–8, 10, 11 open; 2, 3, 9 moved
  to prod).
- `docs/ROADMAP.md` M3 checklist and Tiers 3–4; `docs/M3-PLAN.md` exit criteria.
- `docs/ARCHITECTURE.md` §10 weak points.
