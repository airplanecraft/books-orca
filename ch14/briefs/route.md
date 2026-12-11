Monthly report, part 2 of 2: the report over HTTP.

Goal: GET /reports/monthly?month=YYYY-MM answers with the report of part 1, as JSON.

This task starts from a branch where src/report.ts is written and tested. Use monthlyReport from it
as it is; do not change src/report.ts or tests/report.test.ts.

Build:
1. One row in the table of src/routes.ts (region `table`): GET /reports/monthly. It reads the books,
   members and loans with loadBooks, loadMembers and loadLoans, and the reservations with
   readJson('reservations.json', []), all from src/store.ts, and answers 200 with
   monthlyReport(books, members, loans, reservations, month, today).
   - No month in the query: 400 and { "error": "missing month" }.
   - A month not shaped YYYY-MM: 400 and { "error": "month must be YYYY-MM" }.
   - A month that has not started: 400 and { "error": "<the message of the RangeError>" }.
2. tests/report-route.test.ts: through the table, the way tests/reservations-routes.test.ts does it,
   with the records in a temporary folder and today passed in: one 200 with the six fields, and the
   three 400s.

Every decision this task needs is in this brief. If you still find one open, ask the coordinator
with orca orchestration ask, then end your turn.

Files you may edit: src/routes.ts, tests/report-route.test.ts
For this task these rules come before AGENTS.md and the add-endpoint skill: the route goes in
src/routes.ts, not in src/server.ts; the test goes in tests/report-route.test.ts, not in
tests/server.test.ts; leave README.md alone, because the person who merges lists the routes. Open
the new test file with three comment lines like the other files: what it does,
"// Book: Chapter 14, section 14.5", and how to run it. Keep each file under 120 lines.
Do not stage, commit, or push.

Done when: npm test passes with your new tests in it. In worker_done, quote the # tests, # pass and
# fail lines and list the files you changed.
