# Exercise 3 of chapter 4: the first approval prompt

This exercise is done in Orca, with a key; it has no offline solution. We did not record it as written: in our recording the agent made the change itself. What follows is that recording (section 4.5). The card is the same, because what asks is the commit.

- Nothing is asked while the agent works inside its workspace. The card comes at the commit, because git's bookkeeping lies outside the workspace.
- The card is titled `Permission requested`. It has a `Cancel` button, a text box, `Or tell <your agent> what to do instead…`, and the two buttons that answer it, `Reject` and `Allow once`. The row of the workspace in the sidebar shows a red `Needs you` badge.
- After `Reject` there is no commit. The agent's reply explains that the commit could not be made, prints the two commands to run by hand, and stops. The card stays as a receipt reading `You denied`.
- After `Allow once` on the second turn, `git log` in the workspace shows the commit, and the receipt reads `You allowed`. `main` is unchanged.

If the commit went through with no card at all, the chat was not in the mode that asks. Check the Permissions menu in the details of the agent, then start a new chat: one that is already open keeps its mode.
