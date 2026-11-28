# Newcomer Hub: Product and Technical Spec

Working title. Beta proof of concept (POC). Prepared 14 Nov 2026.

This file is the source of truth for the build. When code and this spec disagree, fix one of them in the same change.

---

## 1. Purpose

A single, mobile-first place for people newly arrived in Canada to find what to do next. The experience is personalised by why they came and how long ago they landed. Services are paid for over time in a later phase. We measure how many people arrive, return, and finish what they start.

Success for the beta:

- 10 to 20 real users or settlement-agency staff use it without help.
- The dashboard shows users, repeat users, retention (D1, D7, D30) and funnel completion that match what we observe.
- An editor can add, change or remove a service with no code change.

## 2. Principles

1. **Content is data.** Every service, stage, persona and page is a row in a Google Sheet. Code never hardcodes content.
2. **Next critical thing first.** The home page answers "what should I do now?", not "what do you offer?".
3. **Anonymous by design.** We collect no names, emails, IP addresses or documents. Payer data lives only in Stripe.
4. **Simple for the newcomer.** Few taps, short copy, no account, works on a low-end phone.
5. **Zero code for routine changes.** Code changes only for a new page type or a new integration.
6. **Small and staged.** Each phase ends with something usable and a number we can read.

## 3. Out of scope for the beta

User accounts and logins, push or email notifications, in-app chat, document upload, immigration-status collection, native mobile apps, multi-tenant or multi-region deployments.

---

## 4. Concepts

### 4.1 Persona

The newcomer's reason for being in Canada, chosen once in the welcome check and editable later.

| id | Label | `show_settling_stages` |
|---|---|---|
| `work` | Working | true |
| `study` | Studying | true |
| `family` | With family | true |
| `pr` | Moving for good | true |
| `visit` | Visiting | false |
| `business` | Business trip | false |
| `other` | Other / prefer not to say | true |

Personas live in the `Personas` tab, so they can be added or renamed without code. `other` always shows the general list.

### 4.2 Stage

A time window measured in days since landing. Defaults:

| id | Label | Days since landing |
|---|---|---|
| `d0` | Day 0 (first 72 hours) | 0 to 2 |
| `d1` | Day 1-7 (first week) | 3 to 7 |
| `w2` | Weeks 2-4 (first month) | 8 to 30 |
| `m2` | Month 2 onward | 31 and up |

The stage is computed in the browser from the landing date. The user can also browse other stages manually. An optional `pre` stage ("Before you land") applies when the landing date is in the future.

For personas with `show_settling_stages = false`, show a single "Your trip" view instead of the stage timeline.

### 4.3 Priority (criticality)

| Value | UI label | Meaning |
|---|---|---|
| `critical` | Do now | Legal, safety, or money deadline. Pinned first. Counted in progress. |
| `soon` | Do soon | Important for daily life; a few days of slack is fine. |
| `later` | When ready | Helpful extras and paid services. Never above critical items. |

A settlement expert must approve every `critical` item before it goes live.

### 4.4 Service types

| Type | Behaviour |
|---|---|
| `guide` | Renders `body_markdown` in the app. |
| `link` | Short summary and a button to an official external site. |
| `form` | Embeds a Google Form URL. (Phase 2) |
| `paid` | Shows price and plan options; the button opens a Stripe link. (Phase 3) |

### 4.5 Visibility rule

A service is shown to a user when all of these hold:

- `status = live`
- `lang` matches the user's language
- `audience` is `all` or contains the user's persona
- `regions` is `all` or contains the user's province code
- `stage` matches the selected stage (or the service is pinned as "Still to do", see 5.4)

---

## 5. User experience

### 5.1 Welcome check (first visit, skippable)

Three short steps. Answers are stored in `localStorage`; nothing identifying is sent to the server.

1. What brings you to Canada? (persona)
2. Where will you be? (province or "not sure")
3. When did you land, or when will you land? (date)

"Skip" selects `other`, province unknown, landing date today. A "Change my situation" link under More reopens the check.

### 5.2 Home

- Header: name, language switch.
- Stage chips (the active stage is highlighted; unfinished critical items from earlier stages appear as "Still to do").
- Progress bar: "N of M critical items done" for the current stage.
- Sections in order: Do now, Do soon, When ready.
- Footer line: "We count visits anonymously."

### 5.3 Service page

Title, body or summary, type-specific action (read, open official site, open form, start plan), and a "Mark as done" toggle. Marking done is self-reported and stored on the phone plus a `complete_service` event.

### 5.4 Still to do

If an earlier-stage `critical` item is not marked done, it is pinned at the top of the current stage.

### 5.5 More

Change my situation, language, About, privacy notice, contact.

### 5.6 Phase 3 payment UI

The paid service page offers "Pay once" and, where configured, an installment plan (for example 3 x CAD 40). The button opens the service's Stripe link. Only one paid service is offered at first.

---

## 6. Data model (Google Sheet)

One spreadsheet per environment: `NewcomerHub-DEV` and `NewcomerHub-PROD`. Header row is row 1. Column names are snake_case. Editors may add rows freely; they must not rename headers.

### 6.1 `Services`

| Column | Type | Notes |
|---|---|---|
| `id` | string | Unique, stable, kebab-case. Used in events. |
| `title` | string | |
| `summary` | string | One or two sentences. |
| `type` | enum | `guide`, `link`, `form`, `paid` |
| `body_markdown` | text | For `guide`. |
| `url` | url | Official site, form, or external page. |
| `stage` | enum | A `Stages.id` |
| `priority` | enum | `critical`, `soon`, `later` |
| `audience` | csv | `all` or persona ids, for example `work,pr` |
| `regions` | csv | `all` or province codes, for example `ON,BC` |
| `lang` | string | `en` to start |
| `status` | enum | `live`, `hidden`, `draft` |
| `sort` | number | Order within a priority group |
| `price_cad` | number | Paid only |
| `billing` | enum | `one_time`, `installments` |
| `installments_n` | number | Paid only |
| `stripe_link` | url | Paid only |
| `reviewed_by` | string | Name of the expert who approved a `critical` item |
| `updated_at` | date | |

### 6.2 `Stages`

`id, label, sub, day_from, day_to, order`

### 6.3 `Personas`

`id, label, icon, order, show_settling_stages`

### 6.4 `Pages`

`slug, title, body_markdown, lang, status` (About, Privacy, Contact)

### 6.5 `Config`

`key, value`. Initial keys: `site_name`, `tagline`, `banner_text`, `default_lang`, `contact_email`, `privacy_url`.

### 6.6 `Events` (append-only)

| Column | Notes |
|---|---|
| `ts` | ISO timestamp, set by the server |
| `anon_id` | Random ID from the browser |
| `event` | See section 8 |
| `service_id` | Blank when not applicable |
| `stage` | Current stage id |
| `persona` | Persona id |
| `region` | Province code or `unknown` |

No IP address, user agent, name or email is stored.

### 6.7 `Payments` (Phase 3, append-only)

`ts, anon_id, service_id, amount_cad, status, stripe_event_id`. `stripe_event_id` is unique and used for idempotency. No payer name, email or card details.

---

## 7. API contract

All JSON, UTF-8. The Apps Script URL is never exposed to the browser; the browser talks only to Next.js routes.

### 7.1 Apps Script web app (backend)

| Method | Action | Purpose |
|---|---|---|
| GET | `?action=content&key=...` | Returns `{ services, stages, personas, pages, config }`. Cached with `CacheService` for 5 minutes. |
| POST | `?action=event&key=...` | Appends validated rows to `Events` under a lock. |
| POST | `?action=payment&key=...` | Appends a row to `Payments` if `stripe_event_id` is new. (Phase 3) |
| POST | `?action=clearCache&key=...` | Clears the content cache. Called by the Publish menu. |

Rules:

- Every call needs the shared `key` (stored in Script Properties).
- Only `live` rows are returned by `content`.
- Event rows are validated against section 8; unknown events or fields are rejected.
- Writes are append-only; nothing edits or deletes existing rows.

### 7.2 Next.js routes (Vercel)

| Route | Purpose |
|---|---|
| `GET /api/content` | Server-side fetch of `content`; used by pages with ISR (`revalidate: 300`). |
| `POST /api/event` | Accepts a batch of up to 20 events, allows only the fields in 6.6, rate-limits per IP, forwards to Apps Script. IP is used for limiting only and never stored. |
| `POST /api/revalidate` | Called by the Sheet's Publish menu with a shared secret; clears the Apps Script cache and revalidates pages. |
| `POST /api/stripe/webhook` | Verifies the Stripe signature, then calls `payment`. (Phase 3) |

### 7.3 Publish flow

Editor edits a row, then Sheet menu **Publish**. The menu calls `clearCache`, then `POST /api/revalidate`. The site reflects the change within about a minute.

### 7.4 External integrations

| Integration | Phase | Notes |
|---|---|---|
| Google Sheets and Apps Script | 0 | Datastore and backend. |
| GitHub, GitHub Actions with `clasp` | 0 | CI and backend deploy. |
| Vercel Git integration | 0 | Frontend build and deploy, preview per pull request. |
| Looker Studio Sheets connector | 1 | Dashboards on `Events`. |
| Google Forms embed | 2 | Form services. |
| Stripe Payment Links, Checkout, webhooks | 3 | CAD, installments. Test mode first. |

---

## 8. Telemetry

### 8.1 Identity

On first visit the browser generates a random `anon_id` (UUID v4) stored in `localStorage` and a first-party cookie. It is not derived from anything about the person.

### 8.2 Events

| Event | When |
|---|---|
| `landing` | First load of a browser session |
| `welcome_done` | Welcome check completed or skipped |
| `view_service` | A service page is opened |
| `start_service` | User presses the primary action (read start, open site, open form) |
| `complete_service` | "Mark as done" is turned on |
| `pay_start` | Stripe link opened (Phase 3) |
| `pay_success` | Stripe webhook confirms payment (Phase 3, server-side) |

Events are batched in the browser and sent every few seconds or on page hide.

### 8.3 Metric definitions

| Metric | Definition |
|---|---|
| Users | Distinct `anon_id` with any event in the period |
| Repeat users | `anon_id` with events on 2 or more distinct calendar days |
| Retention Dn | Of the cohort first seen on day 0, the share with an event on day n (n = 1, 7, 30) |
| Funnel per service | `view_service` → `start_service` → `complete_service` (→ `pay_success`) |
| Critical-path completion | Share of users in a stage who complete every `critical` service in it |
| Drop-off | The `critical` service where the most users stop |

### 8.4 Reporting rules

- Dashboards are built in Looker Studio on `Events` and `Payments`.
- Hide any segment with fewer than 10 users.
- Completion is self-reported for free services. Only `pay_success` is confirmed.

---

## 9. Privacy and security

- **PIPEDA posture:** collect the minimum. No names, emails, IP addresses, documents or immigration status. Purpose of visit is stored as a coarse persona only.
- **On the phone only:** persona, province, landing date, completed items.
- **In the Sheet:** `anon_id`, event, service id, stage, persona, region.
- **In Stripe only:** name, email, card details.
- A visible privacy notice and the footer line "We count visits anonymously." ship in Phase 1.
- Secrets (Apps Script key, revalidate secret, Stripe keys) live in Script Properties and Vercel environment variables, never in the repo or the browser.
- Validate all input on the server; allow-list event names and fields.
- Rate-limit `/api/event`.
- Review the privacy notice with a professional before general launch.

---

## 10. Tech stack

| Layer | Choice |
|---|---|
| Content and data | Google Sheets |
| Backend API | Google Apps Script web app |
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS |
| Hosting | Vercel (Hobby for the beta; Pro before taking payments) |
| Source control and CI | GitHub, GitHub Actions |
| Backend deploy | `clasp` with a fixed deployment ID |
| Analytics | Looker Studio |
| Payments | Stripe, CAD (Phase 3) |
| URL | `*.vercel.app` for the beta; custom domain later |

### 10.1 Repository layout

```
newcomer-hub/
  SPEC.md
  CLAUDE.md              Conventions and rules for Claude Code sessions
  apps/web/              Next.js app
  backend/               Apps Script source (clasp)
  sheet-template/        CSV files, one per tab, for import
  docs/
    OWNER_SETUP.md       One-time setup steps for the owner
    RUNBOOK.md           Day-to-day: edit, Publish, deploy, rotate secrets
    STATUS.md            Current phase, what is done, what is next
    PROMPTS.md           Ready-to-paste prompts for the next tasks
  .claude/
    settings.json        Shared permissions for Claude Code
    commands/            Project slash commands (for example /status)
  .env.example           Every environment variable, with no values
  .github/workflows/     CI and backend deploy
```

### 10.2 Environments

| Environment | Frontend | Backend | Sheet |
|---|---|---|---|
| Production | Vercel production (`main`) | Apps Script PROD deployment | `NewcomerHub-PROD` |
| Preview | Vercel preview per pull request | Apps Script DEV deployment | `NewcomerHub-DEV` |

### 10.3 Pipeline

1. Pull request: lint, typecheck, `next build`, Vercel preview.
2. Merge to `main`: Vercel deploys the site; GitHub Actions runs `clasp push` and `clasp deploy -i <id>`.
3. Branch protection on `main` requires CI to pass.

---

## 11. Known limits

- Google Sheets and Apps Script have quotas and no real concurrency control. Caching and append-only writes keep the beta safe. Move `Events` to Postgres (for example Supabase) once traffic or privacy needs grow; keep the API shape so the frontend does not change.
- Apps Script cannot read the Stripe signature header, so the webhook runs on Vercel.
- The Sheet has no per-row access control, so keep personal data out of it.
- Completion for free services is self-reported.

---

## 12. Roadmap and acceptance criteria

### Phase 0: Foundations (about 1 week)

Accounts, repository, Sheet template, Apps Script, deploy pipeline, "Hello" page that reads one row.
**Accept:** editing a cell and pressing Publish changes the live site.

### Phase 1: Day 0 and Day 1 onboarding, beta core (about 2 to 3 weeks)

- Welcome check, personas, Day 0 and Day 1-7 stages, criticality ordering.
- `guide` and `link` services only; 15 to 20 reviewed services.
- Mark as done, progress bar, "Still to do" pinning.
- `landing`, `welcome_done`, `view_service`, `start_service`, `complete_service` events.
- Looker Studio dashboard: users, repeat users, funnel per service.
- Privacy notice and anonymous-count footer.

**Accept:** 10 to 20 real users complete the welcome check and at least one critical item; dashboard numbers match a manual count of the test sessions; every `critical` service has a `reviewed_by` value.

### Phase 2: Retention and the rest of the journey (about 2 to 3 weeks)

Weeks 2-4 and Month 2+ stages, auto-advancing stage, `form` services, second language if needed, D1/D7/D30 reporting, small-segment suppression.
**Accept:** retention by persona is reported; the top drop-off critical item is identified.

### Phase 3: Paid over time (about 3 to 4 weeks)

Stripe account and test mode, Vercel Pro, payment links per service, webhook, `Payments` tab, `pay_start` and `pay_success` events, privacy and refund wording, one paid service.
**Accept:** one real installment plan completes and reconciles against Stripe with no duplicate rows.

### Phase 4: Productionise (after beta results)

Postgres for events, custom domain, monitoring and backups, security and privacy review.

Timings assume part-time effort. Content writing and expert review in Phase 1 is usually the longest task.

---

## 13. Open decisions

| # | Decision | Default until decided |
|---|---|---|
| 1 | Project name and domain | "Newcomer Hub", `*.vercel.app` |
| 2 | Link a payment to the anonymous ID for a full funnel? | Decide in Phase 3; if yes, say so in the privacy notice |
| 3 | Persona list: split or rename any? | The seven in 4.1 |
| 4 | Province scope for the beta | One province (Ontario) |
| 5 | Languages for the beta | English only |
| 6 | Who signs off `critical` items? | A settlement expert, named before Phase 1 content is written |
| 7 | Include the "Before you land" stage? | Yes, as an optional stage row |

---

## 14. Ownership and handover

The owner of this project is the friend whose Google account was created for it (referred to here as "the owner"). The person scaffolding it is a collaborator. Build everything so the owner can take over and keep working with Claude Code from the repository alone.

### 14.1 The owner owns every account from day one

| Asset | Owner | Collaborator access |
|---|---|---|
| Google Sheets (DEV, PROD) and the Apps Script project | Owner's Google account | Editor |
| GitHub organization and repository | Owner's GitHub account | Org member with write access, removed at handover if wanted |
| Vercel project | Owner's Vercel account, connected to the repository | None needed: pushes to GitHub deploy automatically |
| Stripe (Phase 3) | Owner | Added later only if needed |
| Looker Studio dashboard | Owner's Google account | Viewer or editor |
| Claude Code subscription | Owner's own | Not shared; context lives in the repo |

Nothing is created under the collaborator's personal accounts, so handover is removing access, not transferring assets. Never share passwords between people.

### 14.2 Deploys never depend on one person's laptop

- Backend deploys run only in GitHub Actions, using the owner's `clasp` credentials stored as the secret `CLASPRC_JSON`. The collaborator never logs in to the owner's Google account.
- Frontend deploys run on Vercel from `main`.
- Every secret lives in GitHub secrets, Vercel environment variables, or Apps Script Script Properties. `.env.example` lists every variable name with no values.
- A single `npm run setup` (or a documented equivalent) gets a new machine ready.

### 14.3 Context lives in the repository

A new Claude Code session on the owner's machine must be able to continue with no history from earlier sessions:

- `CLAUDE.md` points to `SPEC.md`, states the principles in section 2, and requires every session to update `docs/STATUS.md` before it ends.
- `docs/STATUS.md` records the current phase, what is done, what is next, and known issues.
- `docs/PROMPTS.md` holds ready-to-paste prompts for the next steps (start Phase 1, add a service type, add a language, add a stage).
- `docs/RUNBOOK.md` covers non-code operations: editing the Sheet, Publish, reading the dashboard, rotating secrets.
- `.claude/commands/` holds project slash commands, for example `/status` (summarise STATUS.md and open work) and `/next` (start the next item in STATUS.md).
- Decisions are written into `SPEC.md` (section 13) when made, not left in chat.

### 14.4 Handover checklist

1. Owner has completed `docs/OWNER_SETUP.md` and Phase 0 acceptance passes.
2. Owner clones the repository, runs setup, opens Claude Code in the folder, and runs `/status`.
3. Owner makes one small change end to end (a Sheet edit and Publish, and one code change through a pull request).
4. Collaborator's access is reduced or removed as agreed.

## 15. Glossary

- **Anon ID:** random identifier in the browser, not tied to a person.
- **Stage:** time window since landing.
- **Priority:** Do now, Do soon, When ready.
- **Publish:** Sheet menu action that refreshes caches and the live site.
- **ISR:** Next.js incremental static regeneration, used to cache pages.
