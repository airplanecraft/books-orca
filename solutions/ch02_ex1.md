# Exercise 1 of chapter 2: the second workspace

This exercise is done in Orca, with a key; it has no offline solution. Here is what you should see when it is done.

- The agent's reply names one file, `src/pages.ts`, and nothing else.
- `git status --short` in the workspace prints ` M src/pages.ts`.
- `node src/server.ts` prints an address; the page there has the heading "ShelfOtter · late returns" and the table of overdue loans below it, unchanged.
- After the commit, `git log --oneline -1` shows your message on the workspace's branch, and `ch01-start` is still at `ch01-end`.

If the agent also edited `README.md` or a test, it did more than was asked; that is worth a look in the diff before you commit (chapter 5 is about that look).
