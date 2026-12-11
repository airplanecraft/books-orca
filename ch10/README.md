# Chapter 10

| File | What it does | Run |
|---|---|---|
| `scripts/cost.ts` | What one agent session cost, read from the session's own log: every answer's tokens, priced by the hour | `node scripts/cost.ts replay/session-events.jsonl` |

`replay/session-events.jsonl`, one folder up, holds the two kinds of event the script reads from a real session of the author's: the request's context (which model) and each answer's tokens. Nothing of the conversation is in it. A session log of your own is compressed; the script reads it through the `zstd` command when the name ends in `.zstd`.

The test is `tests/ch10-cost.test.ts`, run by `node --test 'tests/*.test.ts'`.

Written with that chapter; the chapter's text says where the log is and what the prices are.
