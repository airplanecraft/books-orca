# Chapter 9 · Orchestration: One Coordinator with a Team of Workers

| File | Listing | Section | What it does | Run |
|---|---|---|---|---|
| `src/routes.ts` (`routed` region) | 9.1 | 9.2 | The function that asks the route table first, so `src/server.ts` does not grow | `node --test tests/routes.test.ts` |
| `ch09/briefs/api.md` | 9.2 | 9.2 | The brief of the endpoints task; `home.md` and `tests.md` beside it are the other two. The first two both name `src/routes.ts` | read by `orca orchestration task-create --spec-file` |
| `ch09/brief-overlap.ts` (`overlap` region) | 9.3 | 9.2 | Before any worker starts: which files more than one brief lets its worker edit | `node ch09/brief-overlap.ts` |
| `scripts/team.ts` (`plan` region) | 9.4 | 9.3 | You as the coordinator: one orchestration Run, three tasks, a decision gate, two workers. Optional last argument: the branch the workers start from (default `main`) | `node scripts/team.ts [name:<project> [base]]` (prints the commands) or `node scripts/team.ts --live name:<project> [base]` |
| `scripts/team.ts` (`after` region) | 9.5 | 9.5 | What you type after the merge: answer the gate, start the third worker | `node scripts/team.ts` prints both |
| `ch09/coordinator-prompt-one.md` | 9.6 | 9.6 | The prompt that makes a DeepSeek Harness agent the coordinator, cut down to one task and one worker that starts from `ch09-before`; the version recorded for the book | pasted as the first prompt of a new workspace |
| `ch09/coordinator-prompt.md` | none | 9.6 | The same prompt for all three tasks, starting from the branch `ch09-start` | pasted as the first prompt of a new workspace |
| `src/routes.ts` (`table` region), `src/reservations.ts`, `src/reservations-page.ts` | none | 9.5 | What the workers built and you merge: the three reservation routes, the function, and the page reached from home | `node src/server.ts` |
| `tests/reservations.test.ts`, `tests/reservations-routes.test.ts`, `tests/reservations-page.test.ts`, `tests/reservations-http.test.ts` | none | 9.5 | The workers' tests: the function, the two routes in the table, the page, and the whole feature through real HTTP requests | `npm test` |
| `tests/ch09-team.test.ts`, `tests/routes.test.ts` | none | 9.3 | The scripts and the route table, offline | `node --test tests/ch09-team.test.ts tests/routes.test.ts` |
| `solutions/ch09_ex1.ts`, `ch09_ex2.ts`, `ch09_ex3.md`; `tests/ch09-solutions.test.ts` | none | 9.10 | The three exercises: a changed dependency list, a fourth brief, and a run of the whole team in Orca | `node solutions/ch09_ex1.ts`, `node solutions/ch09_ex2.ts` |

Run all of them from the repository root. Key line of `node ch09/brief-overlap.ts`: `src/routes.ts  named by api and home: the second merge may conflict`.

Without `--live`, `scripts/team.ts` only prints the nine commands, with `<run>`, `<api>`, `<home>`, `<tests>` and `<gate>` where the ids go; it needs neither Orca nor a key. With `--live` it runs the first seven against the running Orca and prints the last two with the ids filled in. The workers it starts use DeepSeek Harness and your DeepSeek key.

The tag `ch09-before` is the project with these files but no reservation feature; `tests/routes.test.ts` there still asserts that the table is empty, and the first worker that adds a row will meet that. The tag `ch09-end` has the merged feature. In a clone whose `main` is the finished book, start from the tag: `git switch -c ch09-start ch09-before`, then `node scripts/team.ts --live name:<project> ch09-start` (the last argument is the branch the first two workers start from). Run the script and every `orca orchestration check` from the same folder (we used one terminal).
