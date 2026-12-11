# Chapter 13 · When Something Goes Wrong

| File | Output | What it does | Run |
|---|---|---|---|
| `scripts/doctor.ts` | 13.1 to 13.3 | Four checks with the section that fixes each, and four lines that report | `node scripts/doctor.ts`, or `node scripts/doctor.ts replay/doctor.json` offline |
| `ch13/which-orca.sh` | 13.4 | Shows which `orca` the shell finds, and what Homebrew's bare `orca` is | `sh ch13/which-orca.sh` |
| `ch13/missing-branch.sh` | 13.5 | Asks for a workspace from a branch that does not exist, with the list of workspaces before and after | `sh ch13/missing-branch.sh` (needs Orca) |
| `ch13/wrong-address.sh` | 13.6, 13.7 | Points the agent at a base address of its API, wrong or right | `sh ch13/wrong-address.sh [address]` (needs dsh and a key) |
| `ch13/log-peek.sh` | 13.8 | Counts what Orca's two logs and one agent session hold, printing no value | `sh ch13/log-peek.sh [logs-folder] [session-file]` |

The tests are `tests/ch13-doctor.test.ts` and `tests/ch13-solutions.test.ts`, run by `node --test 'tests/*.test.ts'`.

The offline form of the doctor reads, from `replay/doctor.json`, the answers Orca gave on the author's machine, cut down to the fields the doctor reads. Four of its lines look at this machine only: the Node, the key, the log folder, and the telemetry variables. On Linux the Orca command line is `orca-ide`, so change the scripts that call `orca`. The exercises are in `solutions/`, one folder up.
