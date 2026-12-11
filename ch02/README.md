# Chapter 2 · Getting Started: Install Orca, Connect DeepSeek, Give an Agent Its First Job

| File | Listing | What it does | Run |
|---|---|---|---|
| `hello-dsh.sh` | 2.1 | The agent outside Orca, once: prints its version and asks it to list the folder | `sh ch02/hello-dsh.sh` |
| `src/loans.ts` | 2.2 | The `overdue` function the home page is built on, with the date passed in | `node --test 'tests/*.test.ts'` |
| `src/server.ts` | 2.3 | The `health` region: the route the agent added in this chapter | `node src/server.ts` |
| `tests/server.test.ts` | 2.4 | The `health-test` region: the test the agent wrote first | `node --test 'tests/*.test.ts'` |

The agent's last reply in the chat, from the recording of this chapter:

```text
Added `GET /health` and its test via TDD:

**RED** — wrote the test first and confirmed it failed for the right reason (`404 !== 200`).
**GREEN** — added the route, then all tests passed.
```

The agent's work needs Orca and a key; the script in Listing 2.1 needs only the key. Everything else runs offline: `node scripts/seed.ts` writes the starting records and `npm test` runs the 31 tests of `ch02-end` without a key. The exercises of this chapter are in `solutions/`, one folder up, and `tests/ch02-solutions.test.ts` runs the two that can run offline.
