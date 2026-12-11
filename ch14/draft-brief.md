Monthly report: the JSON export.

Goal: the librarian can read one JSON report for a calendar month that holds that month's overdue loans, fines, and reservations.

A report is one object:
{ "month": "2026-11", "asOf": "2026-11-30",
  "overdue": [ ...the Loan records... ],
  "fines": [ ...the Fine records... ],
  "reservations": [ ...the Reservation records... ] }.
`asOf` is the last day of `month`, or `today` when that is earlier (the current month); the route refuses a month later than the current one. The lists keep the field names the existing endpoints use: `overdue` is what GET /loans/overdue answers at `asOf`; `fines` is what GET /loans/fines answers at `asOf` (every fine owed then, not only fines that first accrued in `month`); each reservation keeps { "id", "bookId", "memberId", "reservedOn" }. Keep the records as those endpoints answer them, with IDs and not titles or names. A reservation is in the report only when its `reservedOn` is inside `month`. Overdue and fines are sorted by `lentOn`; reservations by `reservedOn`, then `id`.

Build:
1. src/monthly-report.ts: one plain function monthlyReport(loans, reservations, month, today), records in and report out, no clock and no I/O. Call overdue from src/loans.ts and fines from src/fines.ts with `asOf`. Before calling them, treat a loan whose `returnedOn` is later than `asOf` as still out (`returnedOn: null`), so the report never sees a return that had not happened yet. Do not change src/loans.ts or src/fines.ts.
2. One row in the table of src/routes.ts (region `table`): GET /reports/monthly?month=YYYY-MM answers 200 and the report. A missing or blank month answers 400 and { "error": "missing month" }; a month that is not YYYY-MM, or is later than the current month, answers 400 and { "error": "invalid month" }. It reads loans and reservations through the store and writes nothing.
3. tests/monthly-report.test.ts for the function, and tests/monthly-report-routes.test.ts for the row through ROUTES and routed as tests/reservations-routes.test.ts does. Cover a past month, the current month (`asOf` is today), a loan returned after `asOf` (it counts as out at `asOf`), reservations on the first and last day of the month and just outside it, and a missing, malformed, and future month.

One point is not decided yet: does `overdue` mean the loans that were overdue at any moment during the month (a loan returned late mid-month counts), or only the loans still overdue on `asOf`, which is what overdue(loans, asOf) returns? Do not decide it yourself. Ask the coordinator:
  orca orchestration ask --question "Does the report's overdue section include loans that were overdue during the month but returned before it ended?" --options "include,exclude"
then end your turn. Build what the answer says, and test it. If the answer is include, a loan counts when its due date fell before the month ended and it was out past that due date for at least one day of the month (a loan returned mid-month counts only if it came back late).

Files you may edit: src/monthly-report.ts, src/routes.ts, tests/monthly-report.test.ts, tests/monthly-report-routes.test.ts
For this task these rules come before AGENTS.md and the add-endpoint skill: routes go in src/routes.ts, not in src/server.ts; tests go in tests/monthly-report*.test.ts, not in tests/server.test.ts; leave README.md alone, because the person who merges lists the routes. Do not stage, commit, or push.

Done when: npm test passes with your new tests in it. In worker_done, quote the # tests, # pass and # fail lines and list the files you changed.
