# Exercise 4 of chapter 7 (optional): a Quick Command, made in Orca and run once

This exercise is done in Orca and has no offline solution. We did not do it: the screen of the recording machine was locked, so everything below comes from Orca's documentation (Terminal, Quick Commands; Settings, Quick Commands), not from the window. The labels may differ in your version, so read them off the window and write down what you see.

Setup: any project of yours that has a command you type often, such as `npm test`.

What the documentation says should happen:

- Settings has a Quick Commands page, and the tab bar of a workspace has an `Add command` button. Either one creates a command with three fields: a label, the command text, and a scope. `Global` shows it in every project; `Project` shows it only in workspaces of one repository.
- The tab bar of a workspace then has a Quick Commands button. Choosing your command opens a fresh terminal tab and runs it there.
- Nothing is written into the repository, and no agent is told about the command.

If you find neither `Add command` nor a Quick Commands button, your version differs from the documentation we read; use the Settings page and say in your notes where the button was.

What to write down: the label and scope you chose, the name the new terminal tab got, and the last lines of the command's output. Then check the two things that make a Quick Command different from a rule. First, `git status` shows no new file. Second, start an agent chat in the same workspace and ask it "Which Quick Commands do you know about?"; if it names yours, the documentation is wrong for your version, so write that down. We expect it not to.
