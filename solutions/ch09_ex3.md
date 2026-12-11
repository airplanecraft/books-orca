# Exercise 3 of chapter 9: be the coordinator for one feature

This exercise is done in Orca and has no offline solution. We did it once and recorded it (Outputs 9.3 to 9.11 of the chapter). It calls a model: our two first workers together cost at most US$0.78, and the third at most US$0.08, counted from the session logs with cached tokens at full price.

Setup: your clone of the book's repository, added to Orca as a project (chapter 2), with the `orca` command found (chapter 8), and the branch `ch09-start`, made with `git switch -c ch09-start ch09-before` (fetch the tags first with `git fetch book --tags` if `git tag --list 'ch09-*'` prints none; section 9.3 says which name `book` has). Every command that starts an agent in `scripts/team.ts` says `--agent dsh`. Keep it: your Orca may default to another agent, and that one would run on another account.

What to do:

1. With `ch09-start` checked out, run `node scripts/team.ts --live name:<your project> ch09-start`. It prints seven lines of ids and two commands for later. Run it, and every `check` below, from the same folder (we used one terminal): the Run is bound to the terminal of the folder you made it in, and from another folder `check` prints `consumer_fenced`.
2. Watch for mail with `orca orchestration check --run <run id> --peek --types question`. Answer each question with `orca orchestration reply --id <message id> --body '...'`. Only after that, run `orca orchestration check --run <run id>` to take the rest of the mail. If you take mail first, Orca may tell the worker to decide for itself.
3. Wait for two `worker_done` messages. Open a terminal in each worker's workspace and commit its files there: `git switch -c feature/resv-api` (and `feature/resv-home` in the other), `git add -A`, `git commit -m 'Reservation endpoints'`. Back in your own checkout, create `feature/reservations` from `ch09-start` and merge both branches into it. Expect a conflict in `src/routes.ts` and keep both sides. If neither worker changed `tests/routes.test.ts`, its first test now fails because the table has rows. Replace `assert.deepEqual(ROUTES, [])` there with `assert.ok(ROUTES.every((row) => row.path.startsWith('/')))` and commit; `ch09-end` has a similar change, written by the home worker.
4. Run the two commands `team.ts` printed: `gate-resolve`, then the third `worker-start`. Take its `worker_done`, and run `npm test`.

What you should see: three tasks `completed` in `orca orchestration task-list --run <run id>`, and a green `npm test`, which needs that test change if the workers did not make it. Our counts were 144 after the conflict (the home worker had made the change) and 150 after the third worker. Yours will differ a little, because the agents write their own tests.

What to write down: the id of the Run, what you answered, which lines of `src/routes.ts` conflicted, and whether any worker asked something we did not plan for. We got three questions where we planned one (section 9.4).

Clean up: `orca orchestration worker-release --dispatch <id>` for each dispatch, then `orca worktree rm --worktree name:<workspace> --force --delete-branch` for each workspace. There is no command that deletes a Run, so the Runs stay in `orca orchestration run-list`.
