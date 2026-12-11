---
name: add-endpoint
description: How to add a GET endpoint to ShelfOtter. Use it for any new route.
---

# Add a GET endpoint to ShelfOtter

AGENTS.md still applies. Follow the steps in order.

1. Name the feature in kebab-case after what it answers, for example
   `member-loans` for `GET /members/loans?member=...`.
2. Write `src/<feature>.ts`: one exported function that takes the records
   (and `today`, if dates matter) and returns plain data. No I/O, no clock.
3. A text parameter is trimmed and matched without regard to case.
   No match gives an empty list, not an error.
4. Write `tests/<feature>.test.ts` with `node:test`: a match, no match,
   and a value with other capitals and surrounding spaces.
5. In `src/server.ts`, import the function and add one block just before
   the `lists` region, in a region of its own named after the feature
   (`// region: <feature>` above it, `// endregion` below, like the others).
6. In the block, read the parameter with `url.searchParams.get(...)`.
   Missing or blank: answer 400 with `{ "error": "missing <parameter>" }`.
   Otherwise answer 200 with the function's result through `json(...)`.
7. In `tests/server.test.ts`, request the route twice: with the parameter
   (200 and the expected records) and without it (400).
8. Add `GET /<path>` to the Server row of the table in README.md, in the
   order the routes appear in `src/server.ts`.
9. Run `npm test`. Quote the `# tests`, `# pass` and `# fail` lines and
   list the files you changed.

Done: the new tests pass, no old test fails, nothing is staged or committed.
