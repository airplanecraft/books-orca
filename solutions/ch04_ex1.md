# Exercise 1 of chapter 4: read-only outside Orca

The agent's reply quotes the refusal:

    [sandbox: file access denied under read-only mode]

and `ls` in the folder shows no `x.txt`. In `read-only` the agent cannot write even inside its workspace. We read the name `workspace-write` as the mode that writes inside its workspace, so the same prompt should succeed there; try it with `workspace-write` in place of `read-only`.
