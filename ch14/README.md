# Chapter 14

| File | What it does | Run |
|---|---|---|
| `scripts/release-check.ts` | The check to run before the repository is published: tests, headers, chapter folders, tags, and no key | `node scripts/release-check.ts` |

The test is `tests/ch14-release.test.ts`, run by `node --test 'tests/*.test.ts'`.

Written before that chapter's text; the run book of the project (`docs/runbook.md`) comes with it.
