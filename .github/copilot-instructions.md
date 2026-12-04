# Copilot instructions

Follow the project rules in [AGENTS.md](../AGENTS.md) at the repo root — it is the
single source of rules for every AI assistant here. Read it, `SPEC.md` and `docs/STATUS.md` (current status and decisions) before
suggesting changes.

The most important rules, in short:

- Work on a branch and open a pull request; never commit straight to `main`.
- Never put secrets in the repo or in `NEXT_PUBLIC_*` variables — the repo is public.
- No personal data (names, emails, IPs, documents, immigration status) is ever sent to a server.
- Run `npm run lint && npm run build` before opening a pull request.
- Update `docs/STATUS.md` when you finish or add an item.
