# Exercise 3 of chapter 11: make an automation, run it once by hand, and take it away

This exercise is done in Orca and has no offline solution. We did not run it as written: on the machine we recorded on, the agent of every run failed to start (section 11.3), so we have no comment, no answer and no price to show you. It should cost a fraction of a cent on a machine where the agent starts, going by section 11.6, and nothing where it does not.

Setup: your clone of the book's repository, added to Orca as a project (chapter 2), with the `orca` command found (chapter 8). The tag `ch11-end` holds `automations/nightly-tests.md` and `scripts/weekday.sh`. Name a tag as the base, as chapter 7 did: your `origin/main` is the finished book, and a base left out starts from there.

What to do:

1. Create it switched off: `orca automations create --name "Try it" --trigger weekdays --time 21:00 --prompt "$(cat automations/nightly-tests.md)" --provider dsh --repo path:<your clone> --base-branch ch11-end --precheck "sh scripts/weekday.sh" --disabled`. Note its id, the whole of it.
2. Read it back with `orca automations show <id>`.
3. Run it once with `orca automations run <id>`, wait half a minute, and read `orca automations runs --id <id>`.
4. List your workspaces, find the one named like `auto-try-it-run-1-<time>`, and read its comment.
5. Take it away: `orca worktree rm --worktree name:<that workspace>`, then `orca automations remove <id>`.

What you should see on a machine where DeepSeek Harness starts in a terminal as chapter 2 describes: a run whose status is not `dispatch_failed`, a new workspace named like the one in step 4, and, going by the documentation and the prompt, one line of the form `nightly: <pass> of <tests> tests passed` in the workspace's comment. We did not see this. On a machine like ours, the history says `dispatch_failed` with the error "DeepSeek Harness started, but Orca could not send this run's prompt.", the workspace has an empty comment, and its Agent terminal ends with `zsh: command not found: dsh-tui`.

What to write down: the id, the status in the history, the name of the workspace, and the comment, empty or not. Note also whether `orca automations run` started a precheck: it did not, and `show` is where you can check that the precheck is still saved.

Clean up: the last two commands of step 5. `remove` deletes the history with the automation, so write down what you need first.
