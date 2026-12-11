# Chapter 4 · Permissions and Boundaries: What They Can Touch

| File | Listing | What it does | Run |
|---|---|---|---|
| `ch04/permission-check.sh` | 4.1 | One prompt put to DeepSeek Harness outside Orca, in the permission mode named | `sh ch04/permission-check.sh workspace-write "describe what you may do"` |
| `scripts/env-names.sh` | 4.2 | The names of the environment variables a process can see, one per line, never a value | `sh scripts/env-names.sh` |
| `scripts/env-names.ts` | | Runs the script above and prints a count, the basic names it looks for, and whether `DEEPSEEK_API_KEY` is among the names | `node scripts/env-names.ts` |

Nothing in the application changes in this chapter, and `npm test` runs without a key. The first script needs dsh and a key, and it spends a little money. The exercises are in `solutions/`, one folder up, and `tests/ch04-solutions.test.ts` runs the ones that can run offline.
