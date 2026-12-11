Reservations, part 1 of 3: the JSON endpoints.

Goal: a member can reserve a book that someone else has out, and anyone can list the reservations.

A reservation is one record: { "id": "res-1", "bookId": "b3", "memberId": "m1", "reservedOn": "2026-12-11" }.
The records live in data/reservations.json. Read and write them with readJson and writeJson from src/store.ts,
with [] when the file is missing. Another worker builds a page on this same record, so keep these four fields
and these names exactly.

Build:
1. src/reservations.ts: plain functions, records in and answer out, `today` passed in, no clock and no I/O.
   reserve(books, loans, reservations, bookId, memberId, today) adds and returns a reservation. It refuses,
   with LendingError from src/loans.ts, a book the library does not have, a member who already reserved
   that book, and a member who has that book out right now.
2. Two rows in the table of src/routes.ts (region `table`):
   POST /reservations with a JSON body { "bookId", "memberId" } answers 201 and the new reservation;
   a missing bookId or memberId answers 400 and { "error": "missing bookId" } (or memberId);
   a refusal answers 409 and { "error": "<the reason>" }.
   GET /reservations answers 200 and the list, oldest first.
3. tests/reservations.test.ts for the functions in src/reservations.ts.

One point is not decided yet: may a member reserve a book that is on the shelf right now (no one has it out)?
Do not decide it yourself. Ask the coordinator:
  orca orchestration ask --question "May a member reserve a book that is on the shelf right now?" --options "refuse,allow"
then end your turn. Build what the answer says, and test it.

Files you may edit: src/reservations.ts, src/routes.ts, tests/reservations.test.ts
For this task these rules come before AGENTS.md and the add-endpoint skill: routes go in src/routes.ts, not in
src/server.ts; tests go in tests/reservations.test.ts, not in tests/server.test.ts; leave README.md alone,
because the person who merges lists the routes. Do not stage, commit, or push.

Done when: npm test passes with your new tests in it. In worker_done, quote the # tests, # pass and # fail lines
and list the files you changed.
