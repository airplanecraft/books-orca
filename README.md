# Orca, Step by Step

The code of the book *Orca, Step by Step*, edition 2026-12: **ShelfOtter**, a lending register for a community library, and the scripts that go with it. Every listing in the book is a named region of a file in this repository.

Repository: https://github.com/airplanecraft/books-orca.git

## What you need

- Node 24.9 or newer. DeepSeek Harness asks for it, and the project is plain TypeScript that Node runs directly. `node -v` prints the version you have.
- git.
- Orca 1.4.294 (the book pins it; chapter 2 shows how), and DeepSeek Harness (`npm i -g @deepseek-ai/dsh`), for the chapters that let an agent do the work. Chapter 2 installs both.
- A DeepSeek key for those chapters. The agent keeps it in its own credentials file after **Sign in**, or, for a team, Orca holds it as a secret of the project; chapter 2 shows both. No file in this repository holds a key.

The project itself has **no dependencies**: nothing to install, no lockfile. The tests use Node's own test runner.

## Three steps

```text
node scripts/seed.ts     # writes the starting records to data/ (ten books, four members, six loans)
npm test                 # 214 tests, offline, no key
node src/server.ts       # the register on http://127.0.0.1:3000 (PORT to change it)
```

The first two need nothing but Node. The third opens nothing by itself; point a browser at the address, or let Orca's worktree browser show it to you in chapter 5.

## The application

| Part | File | What it does |
|---|---|---|
| Dates | `src/dates.ts` | Calendar dates as ISO strings, added day by day |
| Records | `src/store.ts` | Books, members, and loans as three JSON files in `data/` |
| Loans | `src/loans.ts` | Lend, return, and list what is overdue, with the date passed in |
| Home page | `src/pages.ts` | What is overdue right now, as one HTML table |
| Report | `src/report.ts` | One month at a glance: what is overdue, the fines owed, and the reservations, with the date passed in |
| Server | `src/server.ts` | `node:http`: `GET /`, `GET /health`, `GET /books`, `GET /books.csv`, `GET /books/search`, `GET /loans`, `GET /loans/overdue`, `GET /loans/fines`, `GET /members`, `POST /loans`, `POST /returns`; from `src/routes.ts`: `GET /reservations`, `POST /reservations`, `GET /reservations/page`, `GET /reports/monthly` |

Agents add to it as the book goes: the `health` endpoint in chapter 2, the overdue endpoint, the CSV export, and the home page's Days out column in chapter 3, fines and the member loan limit in chapter 5, the search by author in chapter 7, reservations in chapter 9, the monthly report in chapter 14. Each chapter ends with a git tag (`ch01-end`, `ch02-end`, `ch03-end`, …) that shows the project as it stood. The book has you make a local branch at a tag (`git switch -c ch03-start ch02-end`) before you start from it.

## Starting tags

Besides the `chNN-end` tags, five tags mark a starting point that is not the end of the previous chapter. The chapter tells you when to use each.

| Tag | What it is for |
|---|---|
| `ch06-base` | Chapter 6: the project with the six jobs of chapters 2 to 5 taken out again, as six `feature/*` branches to merge one by one. |
| `ch07-before` | Chapter 7: the project before the instruction files, where the agent's search job starts. |
| `ch07-rules` | Chapter 7: the project with `AGENTS.md` and the skill in place, for the second run of the same job. |
| `ch09-before` | Chapter 9: the project before the reservations feature that the coordinator splits among workers. |
| `ch14-before` | Chapter 14: the project before the monthly report, with the briefs, the prompt and the checks. |

## Chapters

| Chapter | Folder | What it holds |
|---|---|---|
| 1 | `ch01/` | Two small programs without Orca: a temporary repository with two worktrees, and two folders editing the same file name without touching each other. |
| 2 | `ch02/` | `hello-dsh.sh`, the first run of the agent outside Orca, and the `health` region of `src/server.ts` that the agent writes in chapter 2. |
| 3 | `ch03/` | `orca.yaml`, `.worktreeinclude`, `src/server.ts` (the overdue route), `src/export.ts`, and `src/pages.ts`: the setup script, the overdue endpoint, the CSV export, and the Days out column. |
| 4 | `ch04/` | `scripts/env-names.sh` and its test: which environment variables the agent can see (names only, never values); `permission-check.sh`, one prompt put to the agent in a named permission mode. |
| 5 | `ch05/` | `scripts/review.ts`, `scripts/notes.ts` (reads `replay/notes.json`), `ch05/page.sh`: the review, the notes sent back, and a page read in the browser of the workspace. |
| 6 | `ch06/` | `scripts/merge-plan.ts`, two demos in a temporary repository (a conflict, the hook), `.githooks/pre-commit`, and `scripts/make-remote.sh`: what may conflict, the hook, and a local bare repository as the remote. |
| 7 | `ch07/` | `AGENTS.md` and the skill `.agents/skills/add-endpoint/SKILL.md` (both at the repository root), three scripts that show which of them reach the agent, and the `defaultTabs` region of `orca.yaml`. |
| 8 | `ch08/` | `scripts/board.ts`, `scripts/wait-for-agent.ts`, and the recorded Orca CLI output in `replay/`. |
| 9 | `ch09/` | Three task briefs, `ch09/brief-overlap.ts`, `src/routes.ts`, and `scripts/team.ts`: you as the coordinator, one Run, three tasks, a decision gate, three workers. |
| 10 | `ch10/` | `scripts/cost.ts`, `ch10/spend-table.ts`, `ch10/memory.ts`: the spend from the session logs at peak and off-peak prices, a table of several sessions, and the memory of Orca and your workspaces. |
| 11 | `ch11/` | `automations/nightly-tests.md`, `scripts/weekday.sh` and `ch11/runs.ts`: the scheduled prompt, its precheck, and the run history as a table. |
| 12 | `ch12/` | `bot/OtterKeeper/SOUL.md`, `ch12/soul.ts` and `ch12/draft-soul.md`: the bot's soul, a check that its rules are stated, and a weak soul to try the check on. |
| 13 | `ch13/` | `scripts/doctor.ts`: four checks, from "is Orca running" to "can orca.yaml scripts run", and four lines that report; four small scripts that bring a failure back or look into a log without printing what it holds. |
| 14 | `ch14/` | `ch14/briefs/`, `ch14/brief-check.ts`, `ch14/coordinator-prompt.md`, `docs/runbook.md` and `scripts/release-check.ts`: two task briefs and a check for them, the coordinator's prompt, the run book, and the pre-release check. The monthly report the workers built is in `src/report.ts` and `src/routes.ts`. |
| 15 | `ch15/` | `ch15/count-proxy.ts`, `ch15/shelf-mcp.ts`, `ch15/mcp.cordis.yml`, `ch15/mcp.example.json`, `ch15/pi-models.json`, `ch15/plugin-look.sh`, and `scripts/serve.sh`: a proxy that counts an agent's requests, an MCP server with one tool and the overlay that connects it to DeepSeek Harness, an `.mcp.json` example, Pi's `models.json` fragment, a read-only look at Orca's plugins, and what serving Orca with no window would run. |

## Versions and errata

The book was recorded with Orca 1.4.294, DeepSeek Harness 0.2.2-rc.5, and `deepseek-flash`, in December 2026, on two machines: Node 25.6 for chapters 1 to 5 and 13, Node 25.9 for the others (see the preface). The code asks for Node 24.9 or newer, and 25.9 is a safe place to start. The repository carries chapter tags only (`ch01-end` and so on), no release tag. Corrections are listed in `ERRATA.md`; please report one through this repository's issues.

## Licence

Code: MIT License. The licence text is in `LICENSE`.
