# Replay fixtures of chapters 5, 8, 10, 11 and 13

Recorded answers, for the scripts that read them offline:

- Chapter 5, `scripts/notes.ts`: `notes.json` holds what Orca sent to an agent when review notes were sent, in two recordings, and the agent's replies.
- Chapter 8, `scripts/board.ts`: `worktrees.json` is what `orca worktree list --repo id:<id> --json` printed for the book's repository, with the fields a board needs, at a moment when it had two workspaces; `agents-working.json` and `agents-done.json` are what `orca agent list --json` printed for the same repository, twice, while the agent in the workspace `cli-board` was working and after it had finished.
- Chapter 10, `scripts/cost.ts` and `ch10/spend-table.ts`: `session-events.jsonl` and `parallel-a.jsonl` to `parallel-f.jsonl` are real session logs of DeepSeek Harness, cut down to two kinds of event: the `request/context` event (which model) and each `assistant/message` event (its time and token counts). `parallel-a` to `parallel-c` are three small read-only jobs started together, `parallel-d` to `parallel-f` the same three prompts a second time. Nothing of the conversation is in them.
- Chapter 10, `ch10/memory.ts`: `memory-three.json` is what `orca diagnostics memory --json` printed while three agents worked. Of the workspaces it holds only those of the book's project; the folder names of the author's machine are replaced by `~`, and the numbers are as Orca printed them.
- Chapter 11, `ch11/runs.ts`: `automation-runs.json` is what `orca automations runs --id <id> --json` printed for the automation of the chapter, after three runs: one started by hand and two by the clock (one of them stopped by the precheck). The folder of the recording project is `<recording>`.
- Chapter 13, `scripts/doctor.ts`: `doctor.json` is the answers `orca status`, `orca agent installed`, `orca worktree list`, and `orca repo show` gave for the book's repository, cut down to what the doctor reads.

In the files that hold what the Orca command line printed, the author's folder names are replaced by shorter ones (`~` for the home folder); everything else is as Orca printed it, ids and all. `notes.json` holds a chat message and the replies to it, as the session log of the agent kept them.
