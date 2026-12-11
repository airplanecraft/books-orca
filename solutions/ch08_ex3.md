# Exercise 3 of chapter 8: a board in a terminal that Orca opened

This exercise is done in Orca and has no offline solution. We did the part that needs no window and recorded it (Output 8.11 of the chapter). We did not open a `Board` tab by hand: the screen of the recording machine was locked, so what the tab looks like in the window is not described here.

Setup: your clone of the book's repository with `ch08-end` checked out, added to Orca as a project named `books-orca` (chapter 2), with the `orca` command registered (section 8.2) so that a terminal outside Orca finds it.

What to do, in a terminal of any workspace of that project that has `ch08-end` checked out:

1. Open a terminal from the command line: `orca terminal create --worktree active --title Board --command "node scripts/board.ts --live name:books-orca"`. It prints `Created terminal term_... (title: "Board")` with a handle of its own. Keep the handle. (`--worktree active` works only from an Orca terminal inside that workspace; from an ordinary terminal write `--worktree path:<your clone's folder>` instead, as the exercise does.)
2. Read it: `orca terminal read --terminal <handle> --screen`. Give it a second or two first.
3. Close it: `orca terminal close --terminal <handle>`. It prints `Closed terminal ... PTY killed.`
4. In an ordinary terminal that has the command registered, run the same board yourself: `node scripts/board.ts --live name:books-orca`.

What you should see: the same lines in both places. With only the main checkout in the project, that is one line, `main`, then `main`, then a dash. If you have other workspaces, each has a line, and the agent state is `working`, `done`, `blocked` or `waiting`, followed by `(dsh)` for DeepSeek Harness.

What to write down: the handle that `create` printed (it differs on every run), what `read` showed, and one difference between the two terminals if you find one. Our recording found none: the Node script in Orca's terminal found `orca` on the PATH by itself, and the board came out the same. If yours says `orca: command not found` in the ordinary terminal and works in Orca's, the command is not registered yet; section 8.2 and the first pitfall of section 8.9 say what to do.
