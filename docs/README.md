# ride-com docs

Living documentation for the group ride app monorepo.

## The rule

Every commit that changes code or behaviour carries a docs entry, written as
part of the commit itself:

1. Add `docs/log/<YYYY-MM-DD>-<slug>.md` using the template below.
2. Add a row to the Log index here, newest first.

No code or behaviour change lands without one.

## Entry template

    # <title>

    **Commit:** <short hash> · **Date:** <YYYY-MM-DD> · **Feature:** <what was worked on>

    ## What was completed
    <bullets — the outcome, not the process>

    ## How the code works
    <prose — the mechanics a reader needs to modify it safely>

    ## Where it lives
    <path — what is there>

## Log index

| Date | Entry | Commit |
| --- | --- | --- |
| 2026-12-27 | [Monorepo scaffold + enforcement gates](log/2026-12-27-monorepo-scaffold.md) | `62629f2` |
| 2026-12-27 | [Architecture and feasibility document](log/2026-12-27-architecture-doc.md) | `b594d4d` |

## Environment (machine setup, not repo code)

- Skills: `@prajwalraopersonal/agent-skills` 0.4.0 — 50 skills installed to
  `~/.agents/skills`, `~/.config/opencode/skills`, `~/.claude/skills`; RTK
  plugin and hook registered.
- Remote: private GitHub repo `prajwalhr0803-hash/ride-com`, branch `main`.
- Branch protection: blocked on the free plan for private repos — the local
  pre-commit hook is the active enforcement until the repo plan changes.
