# Chapter 6 · Shipping: Commit, Merge, and a Pull Request

| File | Listing | Section | What it does | Run |
|---|---|---|---|---|
| `scripts/merge-plan.ts` | 6.1 | 6.1 | Before you merge: the files each unmerged branch changed, and the files more than one of them changed | `node scripts/merge-plan.ts mine` (or `ch06-base`; the base is required) |
| `ch06/conflict-demo.ts` | 6.2 | 6.3 | Two branches add a route at the same spot: the first merges, the second conflicts, and keeping both resolves it | `node ch06/conflict-demo.ts` |
| `.githooks/pre-commit` | 6.3 | 6.4 | Refuses a commit whose staged lines end in a space or still hold a conflict marker | `git config core.hooksPath .githooks` (on `mine`, first `git checkout ch06-end -- .githooks` and commit it) |
| `ch06/hook-demo.ts` | 6.4 | 6.4 | The hook at work in a temporary repository: refused twice, then let through | `node ch06/hook-demo.ts` |
| `scripts/make-remote.sh` | 6.5 | 6.7 | A bare repository beside your clone as `origin` (written as an absolute path, so every Orca workspace reaches it), with `main` pushed to it; the old `origin` is kept as `book` | `sh scripts/make-remote.sh` |

Key line of `node ch06/conflict-demo.ts`: `CONFLICT (content): Merge conflict in routes.ts`. Key line of `node ch06/hook-demo.ts`: `note.ts:1: leftover conflict marker`. Key line of `node scripts/merge-plan.ts`: `tests/rules.test.ts is changed by feature/fines, feature/member-limit: may conflict` with the base `ch06-base` or your branch `mine` (section 6.3).

The two demos work in a temporary folder and need neither Orca nor a key; `tests/ch06-shipping.test.ts` runs them and the two scripts offline. The hook runs only in a clone where you have set `core.hooksPath`; nothing turns it on by itself. **Fix with AI** and **Resolve** need Orca and a key, and the chapter shows what we recorded. The pull request details need a hosting service as well, and we did not record them. The exercises are in `solutions/`, one folder up: `ch06_ex1.ts` and `ch06_ex2.ts` run offline (`tests/ch06-solutions.test.ts`), and `ch06_ex3.md` describes the one done in Orca.
