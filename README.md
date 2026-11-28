# Newcomer Hub (canadanewcomer)

A simple, mobile-first guide for people newly arrived in Canada, organised by
Day 0 → Week 1 → Month 1 → Beyond and personalised by why they came.

- **Spec:** [SPEC.md](SPEC.md) is the source of truth.
- **Live (beta):** https://canadanewcomer.vercel.app

## Status

UI-only phase. Content comes from `src/content/sample.ts`; the Google Sheets +
Apps Script backend is not wired in yet. Personal answers (persona, landing
date, done ticks) are stored only in the visitor's browser.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## How deploys work

- Every push to `main` → Vercel deploys to production automatically.
- Every pull request → Vercel posts a preview URL on the PR, and GitHub Actions
  (`.github/workflows/ci.yml`) runs lint + build. Merge only when both are green.
- Nobody deploys from a laptop.
