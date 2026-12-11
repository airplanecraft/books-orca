# Exercise 3 of chapter 10: close Orca and read a terminal that kept running

This exercise is done in Orca and has no offline solution. We did not run it: quitting Orca could have interrupted the chats of other projects on the machine we recorded on, and we did not want to risk that, so the chapter gives you the documentation's account and leaves the test to you. It calls no model and costs nothing.

Setup: your clone of the book's repository, added to Orca as a project (chapter 2), the `orca` command found (chapter 8), and one workspace of your own with nothing in it that you need.

What to do:

1. Open a terminal that prints the time every ten seconds, and note the handle it prints: `orca terminal create --worktree name:<workspace> --title clock --keep-open --command 'for i in $(seq 1 30); do date -u +%H:%M:%S; sleep 10; done' --json`.
2. Read it once with `orca terminal read --terminal <handle>`, and note the last time shown.
3. Quit Orca the normal way, with Cmd-Q. Do not use **Quit Completely**: it stops every terminal, as section 10.2 says. Wait about a minute, then run `orca status --json` and note what it says about the app.
4. Open Orca again with `orca open`, and read the terminal again.

What the documentation says you should see: the clock kept running while Orca was closed, because the background process holds the terminal. The page lists "output produced while Orca was closed" among the things that come back. Compare the last time from step 2 with the lines after the restart: a gap of the minute you waited means the clock died.

What to write down: the last time before you quit, the first time after you reopened, what `orca status` said while Orca was closed, and whether the terminal's handle was the same after the restart. We recorded none of these, so your answers are the first.

Do the same with a chat if you want to know whether its agent survives. The documentation says a working chat resumes after a restart, and we did not test it.
