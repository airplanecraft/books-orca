# Chapter 3 · Worktrees: Two Agents in Parallel, Out of Each Other's Way

| File | Listing | What it does | Run |
|---|---|---|---|
| `.worktreeinclude` | 3.1 | The ignored files copied into every new worktree: the library's local name | (read by Orca) |
| `orca.yaml` | 3.2 | The setup script that writes the records, and the policy that makes an agent wait for it | (read by Orca) |
| `scripts/seed.mjs` | — | The seed of chapter 2 as plain JavaScript, so that any Node a setup shell finds can run it; `scripts/seed.ts` is one line that calls it | `node scripts/seed.mjs` |
| `src/store.ts` | — | The `local-config` region: `loadLibraryName`, which reads `config/local.json` and falls back to ShelfOtter | `node --test 'tests/*.test.ts'` |
| `src/server.ts` | 3.3 | The `overdue` region: the route the first agent added | `node src/server.ts` |
| `src/export.ts` | 3.4 | The `books-csv` region: the CSV the second agent writes | `node --test 'tests/*.test.ts'` |
| `src/pages.ts` | 3.5, 3.6 | The `days-out-row` and `days-out-header` regions: the column Pi added | `node src/server.ts` |
| `ch03/orca.yaml` | — | `orca.yaml` as it stood at the end of chapter 3; chapter 7 adds a `tabs` region to the root file | (a copy, not read by Orca) |

The three changes were made by agents in three workspaces, each on a branch of its own; the chapter's tag `ch03-end` holds them merged, as the book's repository does. Everything runs offline: `node scripts/seed.ts` writes the records and `npm test` runs the 38 tests without a key. To follow the chapter, branch from `ch02-end` and take `scripts/seed.mjs`, `scripts/seed.ts`, `orca.yaml`, `.worktreeinclude`, `.gitignore`, `src/store.ts` and `tests/store.test.ts` from `ch03-end`, then add the two lines of `src/pages.ts` that call `loadLibraryName` (section 3.1 gives the commands). The exercises are in `solutions/`, one folder up, and `tests/ch03-solutions.test.ts` runs the ones that can run offline.
