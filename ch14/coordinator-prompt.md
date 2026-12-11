You coordinate one feature of this repository: a monthly report. Use Orca workers for it.

1. Run `orca skills get orchestration --full` once and follow that guide.
2. Create one orchestration Run with the objective "Monthly report: overdue, fines, reservations".
3. Create two tasks with --spec-file: ch14/briefs/core.md, then ch14/briefs/route.md, which depends
   on the first. Do not rewrite the briefs.
4. Start one dsh worker for the core task, in a new top-level worktree of the project
   name:books-orca that starts from the branch ch14-start, with setup run. Then end your turn.
5. When a worker asks a question, answer it only if its brief settles it; otherwise ask me and wait.
6. When the core worker has reported, tell me what it did, the test counts it quoted, and the files
   it changed, and end your turn. I review that work and commit it on a branch. When I name the
   branch, start one dsh worker for the route task from it, the same way, and end your turn.
7. Do not edit, stage, commit, or merge anything yourself, and do not list other projects. When the
   route worker has reported, tell me the same three things.
