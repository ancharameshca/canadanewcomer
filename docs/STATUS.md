# Project status and decisions

The shared memory for this project: where things stand, what's left, and *why* things are
the way they are. Any person or AI assistant picking up the work should read this after
`AGENTS.md`. **Keep it current:** update it in the same pull request as any change that
finishes an item, adds a new one, or makes a decision.

No secrets or personal details in this file. The repo is public.

_Last updated: 2026-12-04_

## Where things stand

| Area | Status |
|---|---|
| Website | Live at https://canadanewcomer.vercel.app (Vercel, auto-deploys from `main`) |
| Custom domain `new2calgary.ca` | **Not connected yet.** Registered at GoDaddy (GoDaddy DNS), still showing GoDaddy's "Coming Soon" page. Steps below. |
| Google Sheet backend | **Not connected yet.** Vercel has `APPS_SCRIPT_URL` and `APPS_SCRIPT_KEY`, but `/api/health` reports `not_json`: Google returns a web page instead of data. |
| `/plan` content | Showing the built-in sample content until the backend connects |
| Anonymous visit counting | Built and live; events are dropped until the backend connects |
| Inner pages (Housing, Schools, Jobs, Events, Recreation, Contact) | "Coming soon" placeholders |
| Contact email | `info.new2calgary@gmail.com` (footer, Contact, Privacy) |

**Check the backend any time:** https://canadanewcomer.vercel.app/api/health. It never shows
the URL or key. `"reason":"ok"` means connected. Other reasons:

| reason | meaning / fix |
|---|---|
| `not_configured` | A Vercel variable is missing |
| `not_json` | Google returned a page, not data. The web app's **Who has access** isn't **Anyone**, or the URL is a `/dev` test URL |
| `backend_unauthorized` | The key in Vercel doesn't match **Newcomer Hub → Show API key** |
| `empty_tab` | The Sheet answered, but Personas/Stages/Services are empty or invalid |
| `http_NNN` / `network_error` / `timeout` | The backend couldn't be reached |

## Open items

### Before launch (owner: Ramesh, since these need his accounts)

- [ ] **Fix backend access.** Apps Script → Deploy → Manage deployments → ✏️ → *Who has access: Anyone*
  (not "Anyone with Google account") → *Version: New version* → Deploy. Check `/api/health`.
- [ ] **Connect the domain.**
  1. Vercel → Settings → Domains → add `new2calgary.ca`, with `www` redirecting to it.
  2. GoDaddy DNS: disconnect any GoDaddy/Airo website or forwarding.
  3. Set `A @ → 76.76.21.21` (replacing `160.153.0.160`) and `CNAME www → cname.vercel-dns.com`, or whatever values Vercel shows.
  4. Leave the NS records alone.
- [ ] **Logo rights.** `public/images/logo.png` was generated in GoDaddy Airo. Confirm Airo's terms
  allow using it on a non-GoDaddy site, or redraw it.
- [ ] **Name check.** Search "New2Calgary" in the Canadian Trademarks Database, and confirm
  `new2calgary.ca` is in the owner's GoDaddy account.
- [ ] **Sheet content.** If `setup` already ran, change the `health-card` row in Services to the Alberta
  (AHCIP) wording now in `src/content/sample.ts`, then **Publish changes**.

### Soon (low risk, not blocking)

- [ ] Soften "every resource is vetted" in the "Why newcomers trust" section (`src/content/site.ts`).
- [ ] The RentFaster card's "Start here" badge reads like an endorsement; consider neutral wording.
- [ ] The `/plan` heading reads "Ramesh A Welcome to Canada" (`src/components/HubApp.tsx`); it looks like a test edit.
- [ ] Some photos show recognisable people (classroom, office, Stampede crowd), and two aren't Calgary
  (Tennessee classroom, Vancouver Service Canada). Replace them before any paid services launch.
- [ ] Have a lawyer review the Privacy page before a big public launch (SPEC.md §9).
- [ ] Fill in the "coming soon" pages.

### Later (from SPEC.md)

- [ ] Backend deploys via `clasp` + GitHub Actions; separate DEV and PROD Sheets.
- [ ] Looker Studio dashboard on the `Events` tab.
- [ ] More events (`view_service`, `start_service`) once service pages exist.

## Decisions (and why)

- **Photos come only from free-licence sources** (Wikimedia Commons CC0/CC BY), credited on `/credits`.
  The Airo design's photos were Getty images licensed only for GoDaddy sites, so they were *not* used.
  Every licence was checked against Commons on 2026-12-04.
- **Visit counting is anonymous** (SPEC.md §8–9; PIPEDA and Alberta PIPA).
  - What's sent: a random browser ID, the event name, and coarse persona/stage.
  - Never sent: names, emails, IP addresses, landing dates or free text.
  - Browsers with Global Privacy Control on aren't counted.
  - Any new event field must be added to both allow-lists (`src/app/api/event/route.ts` and `backend/Code.gs`) and to `/privacy`.
- **Secrets live only in Vercel env vars and Apps Script Script Properties.** The API key is never
  emailed, chatted, or committed. The browser only talks to Next.js routes, never to Apps Script.
- **The disclaimer is required on immigration content.** The site is an independent guide, not affiliated
  with any government, and not legal or immigration advice. For personal advice it points people to a
  licensed consultant (RCIC) or a lawyer. Immigration advice is regulated in Canada.
- **Facts must match official pages.** These were checked on 2026-12-04 and corrected:
  - AHCIP: no 3-month wait for arrivals from abroad. Apply within 3 months of establishing residency.
  - Caregiver PR pilots: closed.
  - AAIP: current stream names.
  - Alberta Registry: link fixed.

  Re-check immigration and health facts at least every few months. Rules change.
- **Dependencies:** `npm audit` was clean on 2026-12-04 (postcss is pinned via `overrides`). The shipped
  code is all permissive licences (MIT, Apache, ISC, BSD). `sharp` is LGPL, used unmodified, which is allowed.
- **The repo is public.** A history scan on 2026-12-04 found no secrets.

## Working together

- Each person can use their own AI assistant (Claude Code, Copilot, …) on this repo. They all read
  `AGENTS.md` and this file, so nobody needs the other's chat history.
- Always work on a branch and open a pull request. CI (lint and build) and the Vercel preview must pass
  before merging. Use one pull request per change, so two people's work doesn't collide.
- Update this file when you finish or add an item.
