# Runbook: Event-week smoke check

**Spec**: `specs/007-production-readiness/` (T011, T021) · **Research**: `research.md` R6

Two halves, and they prove different things. `npm run smoke` proves the machine is up and
still locked down — it is read-only, takes seconds, and can be run as often as you like. The
click-through proves a real vendor can get all the way through and a real organizer can
answer them, which no automated check can establish, because it depends on email actually
arriving in a mailbox. Target for both together: ten minutes (SC-004).

Run this before event week, after every promotion to `main`, and whenever a hosted project
has just woken from a free-tier pause.

> **The click-through writes real rows into whichever project you point it at.** One event,
> one vendor, one application, one answer set, one file in the `attachments` bucket, and two
> emails. Use the reserved test identity in section 0 for every field that takes one —
> section 3's cleanup finds the rows by that identity, and anything typed off-script it will
> not find.

---

## 0. Before you start

- The three `SMOKE_*` values for the target environment (section 1). They are documented,
  commented out, in `.env.example`.
- An organizer login on that project (T014 for dev, T015 for prod).
- A mailbox you can read, for the vendor side, and one small PDF (under 1 MB).

Project refs:

| Project | Ref |
|---|---|
| Holigay-Dev | `kcokcufmzyckbodelqpb` |
| Holigay Events YYC (prod) | `hgmfjvjlxrhdojwlkgap` |

The test identity, fixed so the cleanup can be exact:

| Field | Value |
|---|---|
| Event name | `SMOKE TEST — DELETE ME <YYYY-MM-DD>` |
| Vendor business name | `Smoke Test Co` |
| Vendor email | `smoke+<YYYY-MM-DD>@<your domain>` |

The vendor email is the cleanup key, and it must be an address no real vendor uses.
`vendors.email` is UNIQUE and `submit_public_application` upserts the vendor by address, so
reusing a real vendor's address would attach the test application to their record — and the
cleanup would then try to delete a real vendor.

---

## 1. `npm run smoke`

```bash
SMOKE_APP_URL=https://<production host> \
SMOKE_SUPABASE_URL=https://hgmfjvjlxrhdojwlkgap.supabase.co \
SMOKE_SUPABASE_ANON_KEY=<prod anon key> \
npm run smoke
```

Shell only — never `.env.local`, never committed. The script loads no env file precisely so
that a production host cannot end up in the repo by way of a checked-in `.env`.

Use the **anon** key, never the service role key. These five checks prove what an anonymous
visitor can and cannot reach; a service key would pass all five while proving nothing.

For the local stack, with `npm run dev` running in another shell:

```bash
SMOKE_APP_URL=http://localhost:3000 \
SMOKE_SUPABASE_URL=http://127.0.0.1:54321 \
SMOKE_SUPABASE_ANON_KEY=$(npx supabase status -o env | sed -n 's/^ANON_KEY="\(.*\)"/\1/p') \
npm run smoke
```

### 1.1 What each check proves

| Check | Proves | Usual cause when it fails |
|---|---|---|
| `app-pages` | `/` and `/apply` answer 200 | The deploy failed, or the production env guard refused the build (`resend.dev` sender, missing key) |
| `private-tables-closed` | anon reads nothing from `vendors`, `applications`, `attachments`, `application_answers` | A policy re-added by hand in the dashboard; migration 011 missing on this project |
| `questionnaire-invariant` | no active event has a questionnaire with zero questions. An event with no questionnaire at all is shown on `/apply` as not accepting applications (no form); those are counted in the note, not failed | Every question deleted in the builder before publishing, or a questionnaire row created from SQL |
| `submit-rpc-event-gate` | `submit_public_application` exists, anon may call it, and it rejects an unknown event before writing | Migration 011 not applied, or anon's EXECUTE revoked — either way the public form is down |
| `organizer-rpcs-denied` | anon cannot call the two organizer-only RPCs | Migration 011 not applied on this project |

### 1.2 Exit codes

`0` every check passed · `1` at least one failed, and the failed names are repeated on the
last line · `2` one of the three variables is missing.

`PASS questionnaire-invariant (no active events)` is a real pass and a real warning: the
check is a statement about active events, and there were none, so nothing was verified. The
populated form carries the count — `(2 active events)` — for the same reason. Read the note,
not just the word PASS.

`(2 active events, 1 without a questionnaire)` means one event has no questionnaire row, so
`/apply` shows it as not accepting applications — vendors cannot apply to it. Every event
since spec 005 is created with a questionnaire, so this should not appear; if it does, give
that event a questionnaire the next time it is a draft. (Before spec 011 the note read
`on the legacy form` and such an event served the fixed form.)

---

## 2. The ten-minute click-through

Start a timer. Each step names the rows it creates; section 3 deletes them in that order.

### 2.1 Create the test event as a **draft** (organizer)

`/dashboard/events/new`. Name it from the test identity, give it a date a few weeks out, and
leave the status at **Draft**.

Draft is not optional here, and getting it wrong is the most common way to get stuck: the RLS
policies on `event_questionnaires` and `event_questions` only permit writes while the parent
event is `status = 'draft'` (migration 009), so an event created straight to Active can never
be given a questionnaire. Build first, publish second.

*Creates:* one `events` row.

### 2.2 Give it a questionnaire, still as a draft (organizer)

On the event's edit page, add at least one question of each kind you care about, including
one `file_upload`, and save.

*Creates:* one `event_questionnaires` row and one `event_questions` row per question.

### 2.3 Publish it (organizer)

Set the status to **Active** — a draft event is not offered at `/apply`.

The draft → active transition fires `lock_event_questionnaire`, which stamps `locked_at` on
the questionnaire. That is intentional and one-way: from here the questions are frozen, so if
you find a mistake, fix it before publishing rather than after.

### 2.4 Submit as a vendor, with a PDF (public, signed out)

Use a private window — signed in as an organizer you would be testing a different path.
`/apply` → pick the test event → fill the dynamic form with the test identity → attach the
PDF → submit.

The contact block has no phone field: under "Where can we view your products?" Link 1 is
required and Links 2–3 are optional. Type Link 1 without `https://` (for example
`etsy.com/shop/smoke`); the review page in 2.6 must show it as `https://etsy.com/shop/smoke`,
opening in a new tab.

### 2.4a Signed-in apply (optional, after a promotion that touches linking)

Signed in as a vendor account whose address is the test identity's (invite it as Vendor from
the Team page first), `/apply` shows that address in Email, read-only, with "Taken from your
account. Applications are matched to this address." Submit, then `/vendor-dashboard` must list
the application on the first load. Cleanup in section 3 also deletes that account
(`DELETE FROM auth.users WHERE email = '<test identity>'`, last).

*Creates:* one `vendors` row, one `applications` row, one `application_answers` row per
answered question, one `attachments` row, and one object under `uploads/` in the
`attachments` bucket.

### 2.5 The confirmation email

It must arrive **from the verified domain**. Which sender you see tells you where you are:

- On a **preview** deployment, `onboarding@resend.dev` is the expected fallback until the
  domain is verified and `EMAIL_FROM_ADDRESS` is set (T002/T003). Resend's test sender
  delivers only to the Resend account owner's mailbox, so on a preview nobody else receives
  anything.
- On **Production** it cannot happen: `src/lib/env.ts` refuses a `resend.dev` sender and a
  missing `EMAIL_FROM_ADDRESS` at build time when `VERCEL_ENV=production`. If you see the
  test sender, you are not looking at a Production deploy — check which URL you submitted on.

### 2.6 Review it and download the attachment (organizer)

`/dashboard/applications/[id]` → the attachment list → download. The link is a short-lived
signed URL minted when you click, so a link copied out of an old tab expiring is not a
failure. A 404 on a fresh click is: it means the `attachments` row and the storage object
have diverged.

### 2.7 Change the status and read the status email (organizer)

Set the status to Approved (or Rejected) and confirm the status-update email arrives, again
from the verified domain. Stop the timer and record it against SC-004's ten minutes.

---

## 3. Cleanup

### 3.1 Find everything the run created

```sql
-- Run this FIRST and keep the output. Once the answer and attachments rows are gone you have
-- lost the object paths, and the object in the bucket becomes an orphan you cannot locate.
-- The dynamic form stores an upload's path in its file answer (answer_path) and writes no
-- attachments row, so attachment_path is null for every application made with it — the only
-- form since spec 011.
SELECT e.id   AS event_id,
       e.name AS event_name,
       v.id   AS vendor_id,
       v.email,
       a.id   AS application_id,
       ans.value->>'path' AS answer_path,
       att.file_path      AS attachment_path
FROM vendors v
JOIN applications a ON a.vendor_id = v.id
JOIN events e       ON e.id = a.event_id
LEFT JOIN application_answers ans
       ON ans.application_id = a.id AND ans.value->>'kind' = 'file'
LEFT JOIN attachments att ON att.application_id = a.id
WHERE v.email = 'smoke+<YYYY-MM-DD>@<your domain>';
```

```sql
-- Does this vendor have applications OTHER than the test one? If this returns any row, the
-- address was reused: delete the application but KEEP the vendor (3.3 leaves it alone).
SELECT a.id, e.name
FROM applications a
JOIN events e  ON e.id = a.event_id
JOIN vendors v ON v.id = a.vendor_id
WHERE v.email = 'smoke+<YYYY-MM-DD>@<your domain>'
  AND e.name <> 'SMOKE TEST — DELETE ME <YYYY-MM-DD>';
```

### 3.2 Delete the storage object — through Storage, not SQL

> **`DELETE FROM storage.objects` is the wrong tool.** On a hosted project it removes the
> metadata row while the bytes stay in the backing store: the file disappears from the
> dashboard, still counts against quota, and can no longer be found or removed. The Storage
> API deletes both. Use SQL against `storage.objects` only to *read* — to confirm a path
> exists, or to confirm it is gone.

Pick one, using the path from 3.1 — `answer_path`, or `attachment_path` on an older row
(written `<file_path>` below):

```bash
# Dashboard: Storage → attachments → uploads/ → select the file → Delete. Simplest for one file.

# CLI. Needs the CLI linked to this project AND `SUPABASE_DB_PASSWORD` exported first —
# `storage --linked` initialises a database role and fails without it (backup-restore.md
# section 1, and its "Verified behaviour" row 6). --experimental is required, not optional,
# despite the help text (row 5); --yes suppresses the confirmation prompt (row 9).
npx supabase storage rm ss:///attachments/<file_path> --linked --experimental --yes
```

### 3.3 Delete the rows, in this order

```sql
-- Supabase SQL Editor, on the project you just tested. Replace both placeholders throughout.
-- If the editor rejects the explicit transaction, run the statements one at a time in
-- exactly this order; the order alone is what makes it safe.
BEGIN;

-- 1. REQUIRED, and it must be first.
--    application_answers.event_question_id references event_questions ON DELETE RESTRICT
--    (migration 009). Step 5's event delete cascades down two chains at once —
--    applications → answers, and questionnaires → questions — and RESTRICT is enforced
--    immediately, so leaving the answers in place can abort the event delete with
--    "violates foreign key constraint". Nothing else in this script has that property.
DELETE FROM application_answers
WHERE application_id IN (
  SELECT a.id FROM applications a
  JOIN vendors v ON v.id = a.vendor_id
  WHERE v.email = 'smoke+<YYYY-MM-DD>@<your domain>'
);

-- 2. Belt and braces: attachments cascades from applications. Explicit so the row count
--    tells you whether the upload in 2.4 actually recorded a row, and so this stays
--    visibly paired with 3.2's object delete.
DELETE FROM attachments
WHERE application_id IN (
  SELECT a.id FROM applications a
  JOIN vendors v ON v.id = a.vendor_id
  WHERE v.email = 'smoke+<YYYY-MM-DD>@<your domain>'
);

-- 2a. Belt and braces (since migration 016): application_notes cascades from applications.
--     Explicit so the row count tells you whether the click-through's note was saved.
DELETE FROM application_notes
WHERE application_id IN (
  SELECT a.id FROM applications a
  JOIN vendors v ON v.id = a.vendor_id
  WHERE v.email = 'smoke+<YYYY-MM-DD>@<your domain>'
);

-- 3. Belt and braces: cascades from both events and vendors. Explicit so you can stop here,
--    keeping the event for a second run.
DELETE FROM applications
WHERE vendor_id IN (
  SELECT id FROM vendors WHERE email = 'smoke+<YYYY-MM-DD>@<your domain>'
);

-- 4. REQUIRED. Nothing cascades into vendors — not from events, not from applications. The
--    NOT EXISTS is the guard for a reused address: if this vendor still has any application
--    left, it is not a test vendor and this deletes nothing.
DELETE FROM vendors v
WHERE v.email = 'smoke+<YYYY-MM-DD>@<your domain>'
  AND NOT EXISTS (SELECT 1 FROM applications a WHERE a.vendor_id = v.id);

-- 5. REQUIRED, and it must be last. This cascades to event_questionnaires and
--    event_questions, which step 1 made safe. Do it in SQL, not the UI: the UI refuses to
--    delete an event that has applications and offers "set the status to Closed" instead —
--    right for a real event, not for this one. By now the applications are gone, so the UI
--    would work too.
DELETE FROM events
WHERE name = 'SMOKE TEST — DELETE ME <YYYY-MM-DD>';

COMMIT;
```

### 3.4 Confirm nothing is left

```sql
SELECT 'vendors' AS what, count(*) FROM vendors
  WHERE email = 'smoke+<YYYY-MM-DD>@<your domain>'
UNION ALL
SELECT 'events', count(*) FROM events
  WHERE name = 'SMOKE TEST — DELETE ME <YYYY-MM-DD>'
UNION ALL
SELECT 'objects', count(*) FROM storage.objects
  WHERE bucket_id = 'attachments' AND name = '<file_path>';
-- All three must be 0. A non-zero `objects` after 3.2 means the delete went through SQL
-- somewhere, or the CLI path was wrong.
```

Then re-run `npm run smoke`. `questionnaire-invariant` should be back to its pre-run count.

---

## 4. When a check fails

| Symptom | Look here |
|---|---|
| `app-pages` fails, everything else passes | The deployment, not the database. Vercel's build log — the production env guard refuses a missing `RESEND_API_KEY`/`EMAIL_FROM_ADDRESS` or a `resend.dev` sender |
| Every Supabase check fails with `PGRST301` / HTTP 401 | The anon key is wrong or belongs to another project |
| Every Supabase check fails with an empty code | The request never reached PostgREST: DNS, connection refused, or the 10 s timeout. A paused free-tier project presents as NXDOMAIN |
| `private-tables-closed` names a table | A policy was added by hand. Compare against `011_close_public_data_exposure.sql`; the probe in `specs/006-close-public-data-exposure/quickstart.md` narrows it |
| `questionnaire-invariant` names an event | That event has a questionnaire row with no questions, so `/apply` is offering it with nothing to fill in. It cannot be unpublished from the UI (the only transition from active is closed) and its questionnaire is locked, so close it and create a replacement with its questions. An event with no questionnaire at all is *not* reported here — `/apply` shows it as not accepting applications, and it appears in the PASS note instead |
| `submit-rpc-event-gate` returns `PGRST202` or `42883` | Migration 011 is not applied to this project — the public form cannot submit at all |
| `organizer-rpcs-denied` reports anon was allowed | Stop and treat it as an incident: anon can create events. Check migration 011's REVOKE and migration 012's in-function role gate |

---

## Verified behaviour

Observed while building this runbook (2026-09-18). Re-check if the schema or CLI changes.

| # | Observed | Why it matters |
|---|---|---|
| 1 | `application_answers.event_question_id` is `ON DELETE RESTRICT`; every other FK in the chain (`applications → events`, `applications → vendors`, `attachments → applications`, `event_questionnaires → events`, `event_questions → event_questionnaires`) is CASCADE | The answers must be deleted before the event. An event-first delete can abort mid-cascade, which is why 3.3 step 1 is not optional |
| 2 | Nothing cascades into `vendors` | 3.3 step 4 is load-bearing; steps 2 and 3 are not, and are kept only for auditability and the stop-early case |
| 3 | `vendors.email` is UNIQUE and the submission RPC upserts the vendor by address | A real address turns the test into a mutation of a real vendor record |
| 4 | The UI refuses to delete an event that has applications, offering "Closed" instead (`src/lib/actions/events.ts`) | The cleanup is SQL by necessity, not preference |
| 5 | The write policies on `event_questionnaires` and `event_questions` require the parent event to be `status = 'draft'`, and the draft → active transition fires `lock_event_questionnaire`. The UI's only transition out of active is closed | An event created straight to Active can never be given a questionnaire, and a published one cannot be edited or unpublished. Section 2 builds the questionnaire first and publishes second for this reason |
| 6 | `/apply` shows "This event is not accepting applications right now." for an event with no `event_questionnaires` row (`src/app/(public)/apply/page.tsx`; until spec 011 it rendered the legacy static form); every event since spec 005 gets the default questions seeded | No questionnaire is a supported state, so the smoke check counts it in the PASS note rather than failing it. A questionnaire with zero questions is the fault, and it is reachable: the builder has no minimum and publishing does not count questions |
| 7 | Deleting a `storage.objects` row by SQL orphans the bytes on hosted projects | Use the dashboard or `supabase storage rm`; SQL for reading only |
| 8 | Attachment download links are signed URLs valid for 60 seconds, minted per click | A stale tab's expired link is not a failure; a 404 on a fresh click is |
| 9 | `submit_public_application`'s event gate is its first executable statement, ahead of all other validation | The smoke check's nil-uuid probe reliably returns `P0002` without writing anything |
| 10 | Anon has unrestricted SELECT on `event_questionnaires` and `event_questions`, and sees only `status = 'active'` rows in `events` | The questionnaire invariant is checkable with the anon key alone, in one embedded query |
| 11 | `PASS questionnaire-invariant (no active events)` is vacuous | Read the note, not just the word PASS |

---

## Rehearsals

- **2026-09-18, local stack (T011).** The five checks were exercised against the real local
  stack: a green run exited 0, a bogus app port exited 1 with the other four still green, and
  a missing variable exited 2. The questionnaire invariant was proved in all three states
  against a temporary local-only fixture, because an empty database exercises only its
  vacuous path: a questionnaire with a question → `PASS (1 active event)`; the same
  questionnaire with its question deleted → `FAIL … has a questionnaire with no questions`;
  no questionnaire row at all → `PASS (1 active event, 1 on the legacy form)`. The
  click-through in section 2 has not yet been run end to end; T021 is the first live run.
- **2026-10-08, production (007 T021).** First live run: `npm run smoke` 5/5 twice (before and
  after a full click-through with one dynamic-form submission, both emails, review, signed-URL
  download and cleanup). Record: `specs/007-production-readiness/quickstart.md` T021 rows.
- **2026-10-08, production (backlog BL-09).** Final go-live smoke after the Phase 4 promotion
  (`main` = `e342cf6`): 5/5, exit 0, `questionnaire-invariant` vacuous (0 active events — read
  the note, gotcha 11). Prod data 0 events / 0 vendors / 0 real bucket objects. Next run: before
  event week and after every promotion to `main`, per the top of this runbook.
- **2026-11-03, production (backlog BL-17 / spec 011 T015).** After migrations `014` and `015`
  reached prod and `main` fast-forwarded `5003918..b6ea7e5`: `npm run smoke` 5/5 before and after
  (`questionnaire-invariant` vacuous both times). Click-through with a signed-in vendor (section
  2.4a's shape, a throwaway `+011-prod` address instead of the smoke identity, no PDF — the
  default questionnaire has no file question): new event seeded with the five booth spaces and
  the corner acknowledgement, email locked on `/apply`, the application listed on the vendor
  dashboard's first load, the product link on the review page, Approved → status mail, both
  mails from the verified domain. Cleanup in one transaction plus the throwaway account; prod
  back to 0 events / 0 vendors / 0 real bucket objects. Record: 011 quickstart row P2.
- **2026-11-21, production (backlog BL-24).** `main` fast-forwarded `1f171b4..6c6a9cc` (BL-19–BL-23,
  no migration; Vercel Production deployment `7970874842` success). `npm run smoke` 5/5 before the
  push, after the deploy and after cleanup (`questionnaire-invariant` vacuous each time). Click-through
  signed out, smoke identity on a Gmail `+smoke-2026-11-21` alias: event created as a draft with the
  **deadline blank**, default questions plus one optional `file_upload`, published (locked). BL-20:
  the event was listed on `/` and `/apply`. Submitted with a 608-byte PDF → confirmation mail. BL-23: a
  second submission with the same address (no file) was refused, and "You have already submitted an
  application for this event" stayed on screen as an inline alert after the toast had gone; no second
  application, no second bucket object. Review page showed every answer and Link 1 as `https://…`
  (new tab); a fresh click on the file served the PDF from a signed URL; Approved → status mail. Both
  mails from `noreply@holigayeventsyyc.ca`. Timer 9 min 27 s, inside SC-004's ten minutes. Cleanup: the
  object through the dashboard, then 3.3 in one Management API request (3 answers, 0 attachments, 1
  application, 1 vendor, 1 event); 3.4 all 0; prod back to 0 events / 0 vendors / 0 real bucket
  objects. **Gap in 3.1:** it reads the object path from `attachments.file_path`, but the dynamic form
  writes no `attachments` row — the path is in the file answer (`application_answers.value->>'path'`),
  so 3.1 as written returns a null path and the object would be missed. *(Fixed in 012-T013: 3.1
  now selects `answer_path`.)*
- **2026-11-22, production (spec 012 T012).** Migration `016` reached prod first (012 quickstart row
  P1), then `main` fast-forwarded `6c6a9cc..4027ce7` (Vercel Production deployment `7986069147`
  success). `npm run smoke` 5/5 before the push, after the deploy and after cleanup
  (`questionnaire-invariant` vacuous each time; `submit-rpc-event-gate` still `P0002`, ahead of
  `016`'s deadline and file-claim gates). Click-through in section 2.4a's signed-in shape with a
  throwaway `+012-prod` vendor invited from the Team page: draft event with the default questions plus
  one optional `file_upload`, published; signed-in apply with a 605-byte PDF; **the vendor opened their
  own file** from `/vendor-dashboard/applications/[id]` (signed URL, new tab), and the organizer opened
  it from the review page; **a note** saved without a reload, still there after one, and carried in the
  Approved mail's "Note from the Organizer" block. Both mails from `noreply@holigayeventsyyc.ca`. Timer
  5 min 41 s. The invite link's session was used as is: no password is typed on prod. Cleanup: object
  path read from `application_answers.value->>'path'` (section 3.1's gap, above), object through the
  dashboard, rows in one Management API transaction (3 answers, 0 attachments, 1 `application_notes`,
  1 application, 1 vendor, 1 event, the throwaway account); prod back to 0 events / 0 vendors / 0 real
  bucket objects, admin + organizer only. Since `016`, 3.3 should also delete `application_notes`
  before the application (it cascades, but the explicit step gives the count). Record: 012 quickstart
  row P2. *(Fixed in 012-T013: 3.3 step 2a.)*
- **2026-12-25, production (backlog BL-28).** `main` fast-forwarded `4027ce7..3bfb00a` (Next.js 16.5.3 and
  the other dependency updates, no migration; Vercel Production deployment `8852645575` success).
  `npm run smoke` 5/5 before the push, after the deploy and after cleanup (`questionnaire-invariant`
  vacuous each time); ten routes answered with the same status and redirect before and after.
  Click-through signed out, smoke identity on a Gmail `+smoke-2026-12-25` alias: draft event with a blank
  deadline, default questions plus one optional `file_upload`, published; submitted with a 4.0 MB PDF;
  review page showed every answer and Link 1 as `https://…`; the file opened from a signed URL; a note
  saved, was still there after a reload and was carried in the Approved mail. Both mails from
  `noreply@holigayeventsyyc.ca`. Timer about 3 min. The signed-out half ran on the deployment's own
  `*.vercel.app` address, not `vendors.holigayeventsyyc.ca`: the browser profile held the admin session on
  the real domain, and the deployment address serves the same build with separate cookies. Cleanup: the
  object through the dashboard, then 3.3 in one SQL Editor run (3 answers, 0 attachments, 1
  `application_notes`, 1 application, 1 vendor, 1 event); prod back to 0 events / 0 vendors / 0 real
  bucket objects, 2 accounts. **Keep the test file under about 4.5 MB:** Vercel refuses a larger upload
  (BL-31).
