Reservations, part 3 of 3: the tests through the server.

Goal: show that the endpoints and the page work together through real HTTP requests.

You start from the branch where parts 1 and 2 are already merged: src/reservations.ts, src/reservations-page.ts,
and three rows in the table of src/routes.ts (POST /reservations, GET /reservations, GET /reservations/page).
Read them before you write anything. If one of them is missing, report that in worker_done and stop.

Build:
1. tests/reservations-http.test.ts. Start the server the way tests/server-fixture.ts does (a temporary DATA_DIR,
   two books, two members, one loan still out), then check, in this order:
   POST /reservations for the book that is out: 201, and the reservation comes back;
   the same request again: 409;
   POST /reservations without memberId: 400;
   GET /reservations: the one reservation;
   GET /reservations/page: 200, text/html, and the member's name in it;
   GET /: the home page links to /reservations/page.
2. Nothing else. If a check fails, do not change the code under test: report the failure in worker_done.

Files you may edit: tests/reservations-http.test.ts
For this task these rules come before AGENTS.md: the tests go in tests/reservations-http.test.ts, not in
tests/server.test.ts. Do not stage, commit, or push.

Done when: the new file runs with npm test. In worker_done, quote the # tests, # pass and # fail lines, and name
any check that failed (finished work with failing checks is still outcome succeeded).
