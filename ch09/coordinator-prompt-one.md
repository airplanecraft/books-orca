You coordinate one feature of this repository: reservations. Use Orca workers for it.

1. Run `orca skills get orchestration --full` once and follow that guide.
2. Create one orchestration Run with the objective "Reservations: endpoints".
3. Create one task with --spec-file ch09/briefs/api.md. Do not rewrite the brief.
4. Start one dsh worker for it, in a new top-level worktree of this repository that starts from the
   branch ch09-before, with setup run. Then end your turn.
5. When the worker asks a question, answer it only if the brief settles it; otherwise ask me and wait.
6. Do not edit, stage, commit, or merge anything yourself. When the worker has reported, tell me
   what was done, the test counts it quoted, and which files it changed.
