# Handoff — organizer notes review and the next three pieces of work (2026-12-25)

Written at the end of a status-and-planning session so that each piece of work below can start
in a fresh session with this file as its context. Nothing was implemented in that session.
Sequencing lives in `docs/backlog/2026-10-06-uat-and-go-live.md`, Phase 7.

## Where the project stood

Production live, no open PRs or issues, CI green, `dev` three docs-only commits ahead of `main`,
every spec shipped except 008 (deferred). Open before this session: BL-12 (real organizers'
invites on prod, Owen), UAT2-6 (email copy, waiting on the organizers), optional BL-25–BL-27.

## The organizers' notes document, checked against `dev`

Owen keeps a Google Doc of the organizers' notes ("Website Notes"). Most of it was triaged on
2026-10-31 (`docs/handoffs/2026-10-31-vendor-uat-findings.md`). Read again on 2026-12-25:

| Note                                                                              | Status                                       |
| --------------------------------------------------------------------------------- | -------------------------------------------- |
| No phone number                                                                   | Done — spec 011                              |
| "Where can we view your products?", several links, first one required             | Done — spec 011                              |
| Booth options with table and chair details                                        | Done — UAT2-3                                |
| Corner lottery note and acknowledgement                                           | Done — UAT2-4                                |
| Sign-off and footer wording                                                       | Done — UAT2-7                                |
| Greeting uses the first name only                                                 | **Open**                                     |
| Reference number: drop it, or an event acronym plus a running number              | **Open** — needs a decision                  |
| "What Happens Next" wording (who reviews; payment instructions and deadlines)     | **Open**                                     |
| Application timeline: reviewed → accepted → vendor confirms → payment → countdown | **Open** — new feature, not tracked till now |

The corner note in the doc now reads "for successful applicants"; the app's help text does not
say that. Small copy point for the organizers to confirm.

The three open email notes are wording the organizers want to control, which is what the
editable-email feature below gives them. The timeline is a separate feature: it adds
application statuses (vendor confirmation, awaiting payment, paid, withdrawn) and therefore
new emails.

## Security inputs gathered

- **Supabase's weekly advisor mail** (since late September, both projects) reports
  `auth_users_exposed`, which points at the `users_with_roles` view. Migration `016` made that
  view return rows to admins only, so the exposure it describes is expected to be closed; the
  advisor keeps flagging it because the view reads `auth.users` and `authenticated` can select
  from it. Not re-tested on the hosted projects on 2026-12-25. Replacing the view with an
  admin-only function would also stop the warning.
- **GitHub advisory mails** in the maintainer's inbox are about other repositories. Dependabot
  alerts are **disabled** for this repository, so it receives none.
- **`npm audit` on `dev` (2026-12-25):** 29 advisories, 11 in production dependencies. `next`
  is on 16.0.7 and the audit's fix is 16.5.3 (not a major bump); `zod` and `resend` also have
  fixes available. Which `next` advisories apply on Vercel has not been worked out.
- **Already recorded:** `docs/ROADMAP.md` Tier 3 (the submission RPC's vendor upsert by email,
  the broad event read, the every-column vendor update, a missing `revalidatePath`) and the
  "Noticed while planning" list in `docs/superpowers/plans/2026-11-21-post-launch-hardening.md`.

## Decisions (Owen, 2026-12-25)

1. The work is split into three pieces, each in its own session, in this order: the dependency
   update (BL-28), organizer-editable email content (BL-29), a full security review (BL-30).
   The application timeline is listed under Deferred until the organizers confirm they want it.
2. **Editable emails: one shared set of wording for all events**, not per-event wording.
3. **Editable emails: organizers edit the text; look and style stay with the maintainer.**
4. The security review covers the whole application — input validation, Supabase, front end and
   back end — because the site is public and its audience may well try to break it.

## BL-29 — what the brainstorm still has to settle

Today (`src/lib/email/`): two templates — application received, and status update with four
variants (approved, waitlisted, not selected, pending). Each builds an HTML and a plain-text
body from hard-coded strings; a fixed details box (event, date, status, reference number), an
optional organizer-note box, a "mailbox not monitored" line, and the sign-off and footer from
`src/lib/constants/brand.ts`. Callers: `src/lib/actions/answers.ts` (received) and
`src/lib/actions/applications.ts` (status). The sign-up, invite and password-reset mails are
Supabase dashboard templates, not app code.

Open questions, in rough order:

- Which emails are editable — the five app emails only, or the three Supabase auth mails too
  (those would need a different mechanism)?
- What an organizer edits per email: subject, heading, body paragraphs, the list blocks
  ("What Happens Next", "Next Steps")? Are the sign-off and the "not monitored" line editable?
- Placeholders: which ones (first name, business name, event name, event date, reference), how
  an organizer inserts them, and what happens when one is misspelt.
- First-name greeting and the reference-number decision — defaults of this feature or separate
  small changes?
- Who may edit (organizers and admins, or admins only), and whether a change needs a preview
  or a test send before it goes live.
- Reset to the built-in wording; behaviour when no custom wording has been saved.
- Limits: length, plain text only (no HTML from the editor), escaping on the way into the HTML
  body.

UAT2-6 (the drafted copy in the 2026-10-31 handoff) becomes the starting wording an organizer
edits, rather than a PR of its own.

## BL-30 — shape of the security review

Phase 1 is a read-only audit that ends in a ranked findings list; phase 2 turns findings into
fixes, each with its own spec or backlog item. Areas: every server action (authorization,
validation, error leakage), every form field and Zod schema, RLS policies and `SECURITY DEFINER`
functions, storage rules and upload handling, sign-in / sign-up / invite / reset flows, the
middleware, the API routes (`preview-email`, `test-email`, `keepalive`), response headers,
abuse limits on the public submission and auth endpoints, secrets and environment handling,
dependencies, and the hosted projects' auth settings.

**Open question for Owen before the audit starts:** this repository is public. A list of
unfixed weaknesses in a live site should not be committed to it. Either the findings stay out
of the repository until each is fixed, or the repository goes private first.
