# Chapter 8

| File | What it does | Run |
|---|---|---|
| `scripts/board.ts` | The state board: one line per workspace, with the state of the agent in it | `node scripts/board.ts` |
| `scripts/wait-for-agent.ts` | Waits for the agent of one workspace to stop working | `node scripts/wait-for-agent.ts cli-board ../replay/agents-working.json ../replay/agents-done.json` |

Both read the recorded answers in `replay/`, one folder up, so they run without Orca and without a key. With `--live`, `wait-for-agent.ts` asks the running Orca instead.

Written with that chapter; the chapter's text says what else the command line can do.
