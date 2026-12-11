# Chapter 14 · The Project: One Feature from a Sentence to a Merge

| File | Listing | Section | What it does | Run |
|---|---|---|---|---|
| `ch14/briefs/core.md` | 14.1 | 14.1 | The brief of the first task: the monthly report as one function. `route.md` beside it is the second: the report over HTTP, which waits for the first | read by `orca orchestration task-create --spec-file` |
| `ch14/brief-check.ts` (`check` region) | 14.2 | 14.1 | Before a worker gets a brief: eight things it must say, and no open choice | `node ch14/brief-check.ts ch14/briefs/core.md` |
| `ch14/draft-brief.md` | none | 14.1 | The brief an agent drafted from one sentence, copied unchanged; the check finds three items missing | `node ch14/brief-check.ts ch14/draft-brief.md` |
| `ch14/coordinator-prompt.md` | 14.3 | 14.3 | The prompt that makes a DeepSeek Harness agent coordinate the two tasks, and wait for you between the workers | `orca worktree create --repo name:books-orca --name coord14 --branch ch14-coord --base-branch ch14-start --agent dsh --prompt "$(cat ch14/coordinator-prompt.md)"` |
| `scripts/release-check.ts` (`rules` and `run` regions) | 14.4, 14.5 | 14.6 | The check before the repository is published: tests, header lines, no key, a README in every chapter folder, a tag for every chapter | `node scripts/release-check.ts` in a clone |
| `docs/runbook.md` | 14.6 | 14.8 | One page of steps for the whole flow, each with its command and its chapter | read it |
| `src/report.ts`, `tests/report.test.ts`, `src/routes.ts` (one row in the `table` region), `tests/report-route.test.ts` | none | 14.4, 14.5 | What the two workers built: the report, and the route `GET /reports/monthly` | `node src/server.ts`, then ask for `/reports/monthly?month=2026-12` |
| `tests/ch14-brief.test.ts`, `tests/ch14-release.test.ts` | none | 14.1, 14.6 | The brief check, and the release check with its rules | `node --test tests/ch14-brief.test.ts tests/ch14-release.test.ts` |
| `solutions/ch14_ex1.ts`, `ch14_ex2.ts`, `ch14_ex3.md`; `tests/ch14-solutions.test.ts` | none | 14.11 | The three exercises: a mended draft, a third brief, and the CSV report done with the run book in Orca | `node solutions/ch14_ex1.ts`, `node solutions/ch14_ex2.ts` |

Run all of them from the repository root. Key lines: `node ch14/brief-check.ts ch14/draft-brief.md` prints `missing asks for the three header lines`, `missing sets a size limit` and `missing leaves no choice open`, and exits 1; the same command on `ch14/briefs/core.md` prints eight `ok` lines.

The release check needs a git clone with the chapter tags, and it runs the whole test suite again inside itself. In a folder copied out of a clone it skips the tag check, and the one test of chapter 3 that needs git fails there, so run it in a clone. In a clone of this repository, all five lines are `ok` at `ch14-before` (191 passing tests) and at `ch14-end` (204).

The tag `ch14-before` is the project with the briefs, the prompt and the two scripts, and without the monthly report. The tag `ch14-end` has the report, the run book, and the solutions. In a clone whose `main` is the finished book, start from the tag: `git switch -c ch14-start ch14-before`. The prompt in `ch14/coordinator-prompt.md` names that branch.
