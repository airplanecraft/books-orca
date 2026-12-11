# Chapter 10 · Keeping Watch: Status, Sessions, Usage, and Your Phone

| File | Listing | Section | What it does | Run |
|---|---|---|---|---|
| `scripts/cost.ts` (`price` region) | 10.1 | 10.5 | What one agent session cost, read from the session's own log: every answer's tokens, priced by the hour, in two totals | `node scripts/cost.ts replay/session-events.jsonl` |
| `ch10/spend-table.ts` (`table` region) | 10.2 | 10.6 | Several session logs in one table: answers, tokens, and dollars by the hour and all off-peak, with a total line. The prices stay in `scripts/cost.ts` | `node ch10/spend-table.ts replay/parallel-a.jsonl replay/parallel-b.jsonl replay/parallel-c.jsonl replay/parallel-d.jsonl replay/parallel-e.jsonl replay/parallel-f.jsonl` |
| `ch10/memory.ts` (`memory` region) | 10.3 | 10.6 | The memory of Orca itself and of one project's workspaces (terminals and chats), from `orca diagnostics memory`, in MiB | `node ch10/memory.ts replay/memory-three.json books-orca`, or `node ch10/memory.ts --live <project>` |
| `replay/session-events.jsonl` | none | 10.5 | One real session, cut down to the context event and the tokens of each answer | read by `scripts/cost.ts` |
| `replay/parallel-a.jsonl` to `parallel-f.jsonl` | none | 10.6 | The six sessions of section 10.6, cut down the same way: `parallel-a` to `parallel-c` are the first three jobs, and `parallel-d` to `parallel-f` the same three prompts again | read by `ch10/spend-table.ts` |
| `replay/memory-three.json` | none | 10.6 | One answer of `orca diagnostics memory`, taken while `watch-d` to `watch-f` worked and `watch-a` to `watch-c` had finished; only this project's workspaces are in it | read by `ch10/memory.ts` |
| `tests/ch10-cost.test.ts`, `tests/ch10-watch.test.ts` | none | 10.5, 10.6 | The price, the table and the memory reading, offline | `node --test tests/ch10-cost.test.ts tests/ch10-watch.test.ts` |
| `solutions/ch10_ex1.ts`, `ch10_ex2.ts`, `ch10_ex3.md`; `tests/ch10-solutions.test.ts` | none | 10.12 | The three exercises: the same answers at peak prices, three workspaces against Orca itself, and a clock terminal that outlives a quit | `node solutions/ch10_ex1.ts`, `node solutions/ch10_ex2.ts` |

Run all of them from the repository root. Key line of `node scripts/cost.ts replay/session-events.jsonl`: `model deepseek-flash, 6 answers`. Last line of `node ch10/spend-table.ts` on the six sessions: the row `total` with 13 answers and US$0.0058. First line of `node ch10/memory.ts replay/memory-three.json books-orca`: `Orca itself: 1211 MiB (main 345, renderer 327, other 539)`.

All three scripts run offline on the files in `replay/` and need neither Orca nor a key. A session log of your own is compressed: both `scripts/cost.ts` and `ch10/spend-table.ts` read it through the `zstd` command when its name ends in `.zstd`, and `ch10/spend-table.ts` takes the workspace name from the folder it lives in. `ch10/memory.ts --live` asks the running Orca and needs the `orca` command; the command sweeps every process on the machine, so do not run it in a loop.

The files in `replay/` keep only the time and tokens of each answer, and the memory of each workspace. None of the conversation is in them, and the folder names of the author's machine are replaced by `~`.
