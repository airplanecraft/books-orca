# Chapter 1 · What Orca Is: An ADE, Its Architecture, and Its Peers

| File | Listing | What it does | Run |
|---|---|---|---|
| `worktree-demo.ts` | 1.1 | Makes a throwaway repository and adds two worktrees, each on a branch of its own | `node ch01/worktree-demo.ts` |
| `worktree-demo.ts` | 1.2 | Writes a file in one worktree and shows it is invisible in the other | `node ch01/worktree-demo.ts` |
| `concurrent-edits.ts` | 1.3 | Two writers on one checkout read, pause, and write back: lines are lost | `node ch01/concurrent-edits.ts` |
| `concurrent-edits.ts` | 1.4 | The same two writers, one folder each: nothing is lost | `node ch01/concurrent-edits.ts` |

Both programs need only git and Node, call no model, and work in a temporary folder they remove afterwards. Their output, from the recording of this book, is in the chapter; the chapter's repository starts for real in chapter 2.
