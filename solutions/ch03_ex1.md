# Exercise 1 of chapter 3: the fourth workspace, `loans-csv`

This exercise is done in Orca, with a key; it has no offline solution. Here is what you should see when it is done.

- The agent's reply names a new file or a new function for the CSV and a new test, and nothing else.
- `git status --short` in the workspace shows the changed files on the workspace's branch; `git log --oneline -1` shows your commit after you commit.
- `npm test` in the workspace passes with one test more than before.
- `ch03-start` is unchanged: `git log --oneline ch03-start -1` shows the same commit as before you started.

If the agent also changed the README's endpoint table, that is right: the table lists the routes, and the table is in the repository. Chapter 5 is about telling that kind of change from an unwanted one.
