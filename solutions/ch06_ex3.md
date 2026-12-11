# Exercise 3 of chapter 6: the hook refuses, the agent repairs, you commit

This exercise is done in Orca and has no offline solution. Here is how it went for us in section 6.6, so you know what to look for.

Setup: a workspace made from the tag `ch06-end`, which holds the hook file; `git config core.hooksPath .githooks` run in it; and two spaces at the end of a new last line of `README.md`. In the Source Control panel we chose `Stage All`, typed a message, and chose `Commit`.

What we saw:

- The commit did not happen. The panel showed `Commit blocked`, a `Hook` badge, the line `Pre-commit hook failed.`, and the buttons `AI Fix` and `Details`. `Details` opened the `Commit Failed` dialog with the hook's own three lines: `README.md:66: trailing whitespace.`, the faulty line, and `pre-commit: fix the lines above, stage them again, and commit again`.
- `AI Fix` started a chat at once, with no dialog, and a note: `Started an AI agent for the commit failure.` Which agent it starts depends on the action recipe (section 6.5), which you can read under Settings, Git & Source Control. Ours was DeepSeek Harness with `Ask for approval`.
- The agent read the file and the hook, then removed the two spaces with an edit. Its next command, `git add README.md` with the hook's check, was stopped by the sandbox: `fatal: Unable to create` a path under the main checkout's `.git`, exit 128. The workspace's git index lives there, outside the workspace.
- About forty seconds in, the chat showed a `Permission requested` card asking for write access outside the workspace. We chose `Allow once`.
- The agent then staged the file, ran the hook (exit 0), and stopped with "I did not commit, per instructions."
- We chose `Commit` again, and it went through.

Cost for us: 9 answers, 11 tool calls, about 75 seconds, 86,480 tokens in and 2,898 out: US$0.029. Your run will differ a little; a different agent in the recipe will differ more.

What to write down: the three lines of the hook, whether a permission request appeared, the agent's final reply, and the commit that finally passed. If `AI Fix` opens a dialog with `Customize launch...` first, read the box that is ticked before you choose `Save & start agent` (section 6.9).
