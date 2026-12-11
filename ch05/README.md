# Chapter 5 · Review: Read What the Agent Changed and Send It Back

| File | Listing | What it does | Run |
|---|---|---|---|
| `src/fines.ts` | 5.2 | The fines endpoint's calculation, as the agent revised it after one review note | `node --test 'tests/*.test.ts'` |
| `src/loans.ts` | 5.3 | The member limit in `lend`, as the agent revised it after two notes | the same |
| `scripts/review.ts` | 5.1 | Before you read a diff: which files changed, how many lines, and which the job never named | `node scripts/review.ts "<the job>"` |
| `scripts/notes.ts` | 5.4 | What an agent received when review notes were sent, from the recording, and its reply | `node scripts/notes.ts one` |
| `ch05/page.sh` | 5.5 | Start the application and read one of its pages in the browser of this workspace | `sh ch05/page.sh 3056 /` |

The two endpoint tests the agents wrote in this chapter are in `tests/rules.test.ts`; the tests of this chapter's exercises are in `tests/ch05-*.test.ts`.

To follow the chapter, branch `ch05-start` from `ch04-end` for the workspaces; check out `ch05-end` only to run these programs, and return with `git switch ch05-start` (section 5.1). `scripts/review.ts` and `scripts/notes.ts` need neither Orca nor a key: the first reads git, the second the recording in `replay/`. `ch05/page.sh` needs a terminal of an Orca workspace, because it uses the `orca` command and the workspace's own browser. The exercises are in `solutions/`, one folder up, and `tests/ch05-*.test.ts` run the ones that can run offline.
