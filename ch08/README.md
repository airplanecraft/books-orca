# Chapter 8 · The Orca CLI: Let Programs and Agents Drive Orca

| File | Listing | Section | What it does | Run |
|---|---|---|---|---|
| `replay/worktrees.json` | 8.1 | 8.3 | A recorded answer of `orca worktree list`: two workspaces, cut down to the fields a board needs | `node scripts/board.ts` reads it |
| `replay/agents-done.json` | 8.2 | 8.3 | A recorded answer of `orca agent list`: the agent of `cli-board`, done | `node scripts/board.ts` reads it |
| `scripts/board.ts` (`board` region) | 8.3 | 8.5 | The state board: one line per workspace, with its branch and the state of the agent in it | `node scripts/board.ts` |
| `scripts/board.ts` (`live` region) | 8.4 | 8.5 | The same board from the running Orca: one `worktree list`, then one `agent list` per workspace, by its `id:` selector | `node scripts/board.ts --live name:books-orca` |
| `scripts/wait-for-agent.ts` (`wait` region) | 8.5 | 8.6 | Ask for the state of one workspace's agent until it is anything but `working` | `node scripts/wait-for-agent.ts cli-board replay/agents-working.json replay/agents-done.json` |
| `scripts/wait-for-agent.ts` (`run` region) | 8.6 | 8.6 | The command line of the wait: recorded answers, or `--live` for the running Orca (5 s between asks, at most 60) | `node scripts/wait-for-agent.ts cli-agent --live` |
| `tests/ch08-replay.test.ts` | none | 8.6 | The two scripts on the recorded answers, offline | `node --test 'tests/ch08-replay.test.ts'` |
| `solutions/ch08_ex1.ts`, `ch08_ex2.ts`, `ch08_ex3.md`; `tests/ch08-solutions.test.ts` | none | 8.11 | The three exercises: a column for the last question, three selectors per workspace, and a board in a terminal that Orca opened | `node solutions/ch08_ex1.ts`, `node solutions/ch08_ex2.ts` |

Run all of them from the repository root. Key line of `node scripts/board.ts`: `cli-board       feature/cli-board       done (dsh)`. Key line of the wait: `cli-board: done after 2 recorded answers`.

Without `--live`, both scripts read the recorded answers in `replay/` (`worktrees.json`, `agents-working.json`, `agents-done.json`), so they need neither Orca nor a key. With `--live` they ask the running Orca, and need the `orca` command: in a terminal of an Orca workspace it is already there; in any other terminal, register it first (section 8.2). The wait ends at `done`, and also at `blocked` or `waiting`, which mean the agent needs you; it exits 0 only for `done`.
