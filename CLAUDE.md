# CLAUDE.md — Newcomer Hub

Read SPEC.md before making changes; it is the source of truth.

## Rules

- Next.js (App Router) + TypeScript + Tailwind, app lives at the repo root
  (Vercel's default Root Directory — do not move it without updating Vercel).
- Mobile-first, plain language, large tap targets.
- Privacy: nothing personal leaves the browser. No names, emails, IPs,
  documents or immigration status are ever sent to a server (SPEC.md §9).
- Secrets never go in the repo or in `NEXT_PUBLIC_*` variables. The repo is public.
- Work on a branch and open a PR; never push directly to `main`.
  CI (lint + build) and the Vercel preview must be green before merge.
- Run `npm run lint && npm run build` before opening a PR.

## Current phase

Phase 1a: content is read from the Google Sheet via `backend/Code.gs`
(`?action=content`), loaded server-side in `src/content/load.ts` with ISR
(5 minutes). `src/content/sample.ts` is the fallback and must stay in sync with
the `SEED` block in `backend/Code.gs`.

- Keep the Apps Script URL/key server-only (`APPS_SCRIPT_URL`, `APPS_SCRIPT_KEY`).
- Sheet column names follow SPEC.md §6; never rename them in code without the Sheet.
- The backend is deployed by hand for now (docs/BACKEND_SETUP.md); clasp + GitHub
  Actions automation, telemetry (`Events`) and DEV/PROD Sheets come next.
