#!/bin/sh
# Try to make a workspace from a branch that does not exist, to see how Orca answers and that nothing is left behind.
# Book: Chapter 13, section 13.3
# Run: sh ch13/missing-branch.sh   (needs Orca running and the book's repository added as a project; makes nothing)
# region: script
names() {
  orca worktree list --repo name:books-orca --json |
    node -e 'let s = ""; process.stdin.on("data", (d) => { s += d }).on("end", () => { for (const w of JSON.parse(s).result.worktrees) console.log(w.displayName + "  " + w.branch) })'
}
echo "before:"
names
orca worktree create --repo name:books-orca --name probe --base-branch no-such-branch --no-parent --setup skip --json || true
echo "after:"
names
# endregion
