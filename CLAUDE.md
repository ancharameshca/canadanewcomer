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

UI only, sample content in `src/content/sample.ts`, shaped like the Sheet columns
in SPEC.md §6 so the backend can replace it later without UI changes.
