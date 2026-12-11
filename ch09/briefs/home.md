Reservations, part 2 of 3: the way in from the home page.

Goal: from the home page, a librarian reaches a page that lists who is waiting for which book.

A reservation is one record: { "id": "res-1", "bookId": "b3", "memberId": "m1", "reservedOn": "2026-12-11" }.
The records live in data/reservations.json, and another worker is writing the code that adds them. Read them
with readJson('reservations.json', []) from src/store.ts; do not wait for that worker and do not import its code.

Build:
1. src/reservations-page.ts: reservationsPage(books, members, reservations) returns one HTML page with a table:
   title, member name, reserved on, oldest first; "No reservations yet." when the list is empty. Escape every
   value the way src/pages.ts does, and give the page a link back to the home page.
2. One row in the table of src/routes.ts (region `table`): GET /reservations/page answers 200 with that page,
   content-type text/html.
3. In src/pages.ts, one link on the home page, under the heading: "Reservations", to /reservations/page.
   Change nothing else on the home page.
4. tests/reservations-page.test.ts for reservationsPage: an empty list, and two reservations in the right order.

Files you may edit: src/reservations-page.ts, src/routes.ts, src/pages.ts, tests/reservations-page.test.ts
For this task these rules come before AGENTS.md and the add-endpoint skill: routes go in src/routes.ts, not in
src/server.ts; tests go in tests/reservations-page.test.ts, not in tests/server.test.ts; leave README.md alone,
because the person who merges lists the routes. Do not stage, commit, or push.

Done when: npm test passes with your new tests in it, and the old home page tests still pass. In worker_done,
quote the # tests, # pass and # fail lines and list the files you changed.
