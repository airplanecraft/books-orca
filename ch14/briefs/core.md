Monthly report, part 1 of 2: the report as one function.

Goal: in one call, the librarian sees a month at a glance: what is overdue, what fines are owed,
and who is waiting for which book.

Build:
1. src/report.ts exports monthlyReport(books, members, loans, reservations, month, today) and the
   types it returns. A plain function: the records and today come in, the report comes out; no clock
   and no I/O.
   - month is "YYYY-MM". The report counts up to asOf: the last day of that month, or today when
     today falls in that month. A month whose first day is after today is refused with
     RangeError("month YYYY-MM has not started").
   - overdue: overdue(loans, asOf) from src/loans.ts, each as { bookId, title, memberName, lentOn }.
   - fines: the rows of fines(loans, asOf) from src/fines.ts whose returnedOn is null or falls in
     that month, each as { bookId, title, memberName, daysLate, fine }; and fineTotal, the sum of
     their fines.
   - reservations: those whose reservedOn falls in that month, oldest first, each as
     { bookId, title, memberName, reservedOn }. Take the Reservation type from src/reservations.ts.
   - A book or a member missing from the records is shown by its id.
   The answer is { month, asOf, overdue, fines, fineTotal, reservations }, with these names exactly:
   another worker serves it over HTTP.
2. tests/report.test.ts: a month in the past, the current month (asOf is today), a month not started
   yet, a loan returned late inside the month, and a reservation outside the month left out.

Every decision this task needs is in this brief. If you still find one open, ask the coordinator
with orca orchestration ask, then end your turn.

Files you may edit: src/report.ts, tests/report.test.ts
For this task these rules come before AGENTS.md and the add-endpoint skill: no route in this task;
leave src/routes.ts, src/server.ts and README.md alone. Open each new file with three comment lines
like the other files: what it does, "// Book: Chapter 14, section 14.4", and how to run it.
Keep each file under 120 lines. Do not stage, commit, or push.

Done when: npm test passes with your new tests in it. In worker_done, quote the # tests, # pass and
# fail lines and list the files you changed.
