# Run book: a feature from one sentence to a merge

For each step: what to do, the command, and the chapter that explains it.
Steps 13 and 14 were not run in this book. Do them once and note what you saw.

1. Check the start: Orca, the agent, the tests, a clean tree. [13, 2]
   node scripts/doctor.ts; npm test; git status --short
2. Branch for the start: git switch -c <feature>-start <tag or main> [3]
3. Write one brief for each part, in the shape of ch14/briefs/core.md. [9, 14]
   node ch14/brief-check.ts ch14/briefs/<part>.md   (no "missing")
4. See which parts touch the same file before any worker starts. [9]
   node ch09/brief-overlap.ts ch14/briefs
5. Start the coordinator: a new workspace, its prompt as the first one. [9, 14]
   orca worktree create --repo name:books-orca --name coord --branch coord \
     --base-branch <start> --agent dsh --prompt "$(cat ch14/coordinator-prompt.md)"
   orca agent list --worktree name:coord   (id: orca_session_id:...)
6. Watch without taking its mail; <run> is in its first reply. [9, 8]
   orca orchestration task-list --run <run>
   orca orchestration worker-list --run <run>
7. When a worker has reported, review its workspace. [5]
   node scripts/review.ts "$(cat ch14/briefs/<part>.md)"; npm test
8. Commit on a branch of its own, hook on. [6]
   git switch -c feature/<part>; git add -A
   git -c core.hooksPath=.githooks commit -m "<message>"
9. Tell the coordinator the branch, so the next worker starts from it. [8]
   orca agent send orca_session_id:<id of step 5> "<branch>"
10. Repeat 7 and 8 for the next worker, on top of the first branch.
11. In a fresh clone, on a branch of the start, not main: what may conflict, merge, test. [6]
    git switch -c merge <start>; node scripts/merge-plan.ts <start>; git merge --no-ff <branch>; npm test
12. Run the release check in that clone, tags and all. [14]
    node scripts/release-check.ts
13. At night: the scheduled test run on main. Not run in this book. [11]
    orca automations show <id>
14. Report in a chat: the bot's fifth rule. Not run in this book. [12]
    orca orchestration send --to bot:<name> --type question
15. Add up the cost from the session logs. [10]
    node ch10/spend-table.ts <session log> ...
16. Release the workers and remove their workspaces. [9, 3]
    orca orchestration worker-release --dispatch <id>
    orca worktree rm --worktree name:<workspace>
