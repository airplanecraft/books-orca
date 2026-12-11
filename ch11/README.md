# Chapter 11 · Automations: Running It When Nobody Is Watching

| File | Listing | Section | What it does | Run |
|---|---|---|---|---|
| `automations/nightly-tests.md` | 11.1 | 11.1 | The prompt of the nightly automation, six lines: run `npm test` once, change nothing, write one line into the workspace's comment, reply with it | `cat automations/nightly-tests.md` |
| `scripts/weekday.sh` (`weekday` region) | 11.2 | 11.4 | The precheck: exit 0 on Monday to Friday, 1 at the weekend, 2 for something that is not a date. With no date it uses today, by the host clock | `sh scripts/weekday.sh 2026-12-12` |
| `ch11/runs.ts` (`table` region) | 11.3 | 11.5 | The run history of one automation as a table: when each run was scheduled, how it started, how late, its status and workspace, and a line that counts the statuses | `node ch11/runs.ts replay/automation-runs.json`, or `node ch11/runs.ts --live <automation id>` |
| `replay/automation-runs.json` | none | 11.5 | What `orca automations runs --id <id> --json` printed for the automation of this chapter: three runs, one by hand, two by the clock | read by `ch11/runs.ts` |
| `tests/ch11-weekday.test.ts`, `tests/ch11-runs.test.ts` | none | 11.4, 11.5 | The precheck on known days, and the table on the recorded history, offline | `node --test tests/ch11-weekday.test.ts tests/ch11-runs.test.ts` |
| `solutions/ch11_ex1.sh`, `ch11_ex2.ts`, `ch11_ex3.md`; `tests/ch11-solutions.test.ts` | none | 11.10 | The three exercises: the precheck with a holiday list, the runs that opened no workspace, and an automation made, run once and removed in Orca | `sh solutions/ch11_ex1.sh 2026-12-25`, `node solutions/ch11_ex2.ts` |

Run all of them from the repository root. Key lines: `sh scripts/weekday.sh 2026-12-12` prints `2026-12-12 is a Saturday: skip` and exits 1. The last line of `node ch11/runs.ts replay/automation-runs.json` is `3 runs: dispatch_failed 2, skipped_precheck 1`.

Both scripts run offline and need neither Orca nor a key. Creating the automation (`orca automations create`, section 11.1) needs Orca running and changes its state: make it with `--disabled`, and see exercise 3 for taking it away. A run reaches a model only when DeepSeek Harness can start in a terminal (`dsh-tui`, chapter 2); on the machine we recorded on it could not, and no run cost anything.

The file in `replay/` is what Orca printed. The folder of the author's machine is replaced by `<recording>` and the home folder by `~`; the ids and times are as Orca printed them.
