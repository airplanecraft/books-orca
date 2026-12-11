# Replay fixtures of chapters 5, 8 and 13

Recorded answers, for the scripts that read them offline:

- Chapter 5, `scripts/notes.ts`: `notes.json` holds what Orca sent to an agent when review notes were sent, in two recordings, and the agent's replies.
- Chapter 8, `scripts/board.ts`: `worktrees.json` is what `orca worktree list --repo id:<id> --json` printed for the book's repository, with the fields a board needs, at a moment when it had two workspaces; `agents-working.json` and `agents-done.json` are what `orca agent list --json` printed for the same repository, twice, while the agent in the workspace `cli-board` was working and after it had finished.
- Chapter 13, `scripts/doctor.ts`: `doctor.json` is the answers `orca status`, `orca agent installed`, `orca worktree list`, and `orca repo show` gave for the book's repository, cut down to what the doctor reads.

In the files that hold what the Orca command line printed, the author's folder names are replaced by shorter ones (`~` for the home folder); everything else is as Orca printed it, ids and all. `notes.json` holds a chat message and the replies to it, as the session log of the agent kept them.
