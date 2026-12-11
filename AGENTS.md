# ShelfOtter: notes for coding agents

A lending register for a small library: TypeScript that Node runs directly,
with no dependencies.

## Before you change anything

- Read README.md: it says what each file in src/ does.
- Run `npm test` once and note the counts. On main every test passes.

## How the code is laid out

- Add no package, lockfile, or build step. Use Node's own modules.
- Logic lives in its own module under src/, as a plain function:
  the records go in, the answer comes out.
- src/server.ts only matches a route, loads the records, and calls it.
  Each route there sits in its own named region, like the others.
- Dates are ISO strings (src/dates.ts). Logic never reads the clock;
  the caller passes `today` in.
- A request without a required query parameter gets status 400 and
  `{ "error": "..." }` naming what is missing.

## Tests

- A new module gets tests/<module>.test.ts; a new route also gets one
  test in tests/server.test.ts.
- Run `npm test` after the change and quote its `# tests`, `# pass` and
  `# fail` lines in your reply.
- If a test fails that your change did not touch, report it; do not fix it.

## Endpoints

- To add an HTTP endpoint, load the `add-endpoint` skill and follow it.
- List every new route in the Server row of the table in README.md.

## Leave alone

- Do not stage, commit, or push: a person reviews and commits the change.
- Do not edit orca.yaml, .githooks/, solutions/, or ch01/ to ch15/.
