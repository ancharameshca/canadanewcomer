# New2Calgary (canadanewcomer)

A simple, mobile-first guide for newcomers settling in Calgary: housing, schools,
jobs, events, recreation, a first-week checklist and PR pathways. A personalised
Day 0 → Week 1 → Month 1 → Beyond plan lives at `/plan`.

- **Spec:** [SPEC.md](SPEC.md) is the source of truth.
- **Rules for AI assistants** (Copilot, Claude, …): [AGENTS.md](AGENTS.md).
- **Status, open to-dos and decisions:** [docs/STATUS.md](docs/STATUS.md).
- **Live (beta):** https://canadanewcomer.vercel.app

## Status

Content (checklist items, stages, personas, settings) lives in a Google Sheet and
is served by a small Apps Script backend (`backend/Code.gs`). Setup steps:
[docs/BACKEND_SETUP.md](docs/BACKEND_SETUP.md). If the Sheet isn't connected or
can't be reached, the site falls back to `src/content/sample.ts`.

Personal answers (persona, landing date, done ticks) are stored only in the
visitor's browser.

## Run locally

```bash
npm install
cp .env.example .env.local   # optional: fill in to read the real Sheet
npm run dev
```

Open http://localhost:3000.

## How deploys work

- Every push to `main` → Vercel deploys to production automatically.
- Every pull request → Vercel posts a preview URL on the PR, and GitHub Actions
  (`.github/workflows/ci.yml`) runs lint + build. Merge only when both are green.
- Nobody deploys from a laptop.
