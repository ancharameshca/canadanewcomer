# AGENTS.md — Newcomer Hub

Instructions for any AI coding assistant working in this repo (GitHub Copilot,
Claude Code, Cursor, Codex, …) and a quick orientation for humans.
This is the single source of these rules — `CLAUDE.md` and
`.github/copilot-instructions.md` only point here. Edit this file, not those.

Read `SPEC.md` before making changes; it is the source of truth for what to build.
Then read `docs/STATUS.md`: current status, open items and past decisions (and why).
Update `docs/STATUS.md` in the same pull request whenever you finish or add an item.

## Rules

- Next.js (App Router) + TypeScript + Tailwind. The app lives at the repo root
  (Vercel's default Root Directory — do not move it without updating Vercel).
- Mobile-first, plain language, large tap targets.
- Images: only use photos we have the rights to (own photos, CC0/CC BY, Unsplash/Pexels
  licences). Never copy stock photos from site builders (e.g. Airo/GoDaddy Getty images).
  Every CC BY photo must have an accurate credit in `src/content/images.ts`.
- Privacy: nothing personal leaves the browser. No names, emails, IPs,
  documents or immigration status are ever sent to a server (SPEC.md §9).
  Persona, landing date and done ticks stay in the browser's localStorage.
- Secrets never go in the repo or in `NEXT_PUBLIC_*` variables. The repo is public.
- Work on a branch and open a pull request; never push directly to `main`.
  CI (lint + build) and the Vercel preview must be green before merge.
- Run `npm run lint && npm run build` before opening a pull request.
- When the project moves to a new phase, update "Current phase" below.

## Current phase

Site: New2Calgary (Calgary-focused) home page at `/`, matching the Airo design;
inner pages are "coming soon" placeholders.

Plan (`/plan`): content is read from the Google Sheet via `backend/Code.gs`
(`?action=content`), loaded server-side in `src/content/load.ts` with ISR
(5 minutes). `src/content/sample.ts` is the fallback and must stay in sync with
the `SEED` block in `backend/Code.gs`.

- Keep the Apps Script URL and key server-only (`APPS_SCRIPT_URL`, `APPS_SCRIPT_KEY`).
- Sheet column names follow SPEC.md §6; never rename them in code without the Sheet.
- The backend is deployed by hand for now (docs/BACKEND_SETUP.md); clasp + GitHub
  Actions automation and DEV/PROD Sheets come next.

Telemetry (SPEC.md §8): anonymous only. `src/lib/telemetry.ts` keeps a random UUID in
the browser and batches `landing`, `welcome_done` and `complete_service` events to
`POST /api/event`, which allow-lists fields, rate-limits by IP (never stored) and
forwards to Apps Script `?action=event` → the `Events` tab. Never add names, emails,
dates, free text or anything else personal to an event; any new field must also be
added to the allow-lists in `src/app/api/event/route.ts` and `backend/Code.gs`, and to
`/privacy`. Usage numbers: Sheet menu **Newcomer Hub → Usage report** (Usage tab).

## Where things are

| Path | What |
|---|---|
| `src/app/page.tsx` | New2Calgary home page (design copied from Airo) |
| `src/content/site.ts` | Home page text and links (nav, guides, checklist, PR pathways) |
| `src/content/images.ts`, `src/content/images/` | Site photos (Wikimedia Commons, CC0/CC BY) and their credits, shown on `/credits` |
| `src/components/site/` | Site header, footer, icons, photo and coming-soon components |
| `src/app/{housing,schools,jobs,events,recreation,contact}` | "Coming soon" pages |
| `src/app/plan`, `src/components/HubApp.tsx` | Personalised Day 0 → Beyond plan (reads the Sheet), not in the nav yet |
| `src/content/{types,load,sample}.ts` | Plan content types, Sheet loader, sample fallback |
| `src/lib/telemetry.ts`, `src/components/Telemetry.tsx`, `src/app/api/event` | Anonymous visit counting |
| `src/app/privacy` | Privacy notice (what is and isn't collected) |
| `backend/Code.gs` | Apps Script backend, pasted into the Sheet |
| `docs/STATUS.md` | Current status, open to-dos and decisions — keep it updated |
| `docs/BACKEND_SETUP.md` | One-time owner setup for the Sheet + Vercel |
| `.github/workflows/ci.yml` | Lint + build on every pull request |
