# Exercise 3 of chapter 14: the CSV report, from `ch14-end`, with the run book

This exercise is done in Orca and has no offline solution. It calls a model. In our run, the coordinator and the two workers of the monthly report cost US$0.37 at most, counted from the session logs with cached tokens at full price. Expect about that, with the same caveat as everywhere in this book: it is an upper bound.

Setup: your clone of the book's repository added to Orca as a project (chapter 2), the `orca` command found (chapter 8), and a branch for the start: `git switch -c ch14-csv-start ch14-end`. If `git tag --list 'ch14-*'` prints nothing, fetch the tags first, as the box at the start of the chapter says.

What to do, in the order of `docs/runbook.md`:

1. Write `ch14/briefs/csv.md` for `GET /reports/monthly.csv`, in the shape of `core.md`. Run `node ch14/brief-check.ts ch14/briefs/csv.md` until it prints no `missing`. Run `node ch09/brief-overlap.ts ch14/briefs`. Its last line should name `src/routes.ts` for the CSV brief and the route brief.
2. Decide the order. The CSV row needs `monthlyReport`, which already exists, so the CSV task can start from `ch14-csv-start`. The route brief is not needed for it. Say so in the coordinator prompt: copy `ch14/coordinator-prompt.md`, name your branch where it says `ch14-start`, and give it one task.
3. Run `node scripts/doctor.ts`, `npm test`, and `git status`. Start the coordinator with the command of step 5 of the run book, and let it end its turn; wait for its report. Find its id with `orca agent list --worktree name:<its workspace>`, and the Run's id in its first reply.
4. Review with `node scripts/review.ts "$(cat ch14/briefs/csv.md)"`, run `npm test`, commit on a branch with `git -c core.hooksPath=.githooks commit`, and merge in a clone with `node scripts/merge-plan.ts`.
5. Run `node scripts/release-check.ts` in that clone. In a clone of the book's repository we ran it at `ch14-before` and at `ch14-end`, and all five lines were `ok`, with `all there` for the tags (section 14.6). The check for the chapter tags can fail in a clone of the recording repository, as it did in ours.
6. Add up the cost with `node ch10/spend-table.ts` on the session logs, as section 14.8 did.

Two steps of the run book will not run on every machine: the nightly check needs a terminal agent (section 11.5), and the report in a chat needs a bot (chapter 12). This book did not run either. Skip them and say you did.

What to write down: the Run id, what the worker asked if it asked, whether review sent anything back, and what the release check printed.
