# Exercise 2 of chapter 5: look at the page, not only at the code

In a terminal of a workspace made from `ch05-start` (our recording used `ch04-end`, the same commit), start the application and read the home page in the browser of that workspace. The script comes from the clone, by its path. The run we made, with its output cut after the first row of the table:

    $ sh ~/books-orca/ch05/page.sh 3056 /
    ShelfOtter listens on http://127.0.0.1:3056
    - heading "Harbor Branch · overdue right now" [level=1, ref=e1]
    - paragraph
      - StaticText "2 loan(s) out past 14 days, on 2026-12-09."
    - StaticText "// region: days-out-header // endregion"
    - table
      - rowgroup
        - row
          - columnheader "Title" [ref=e14]
          …
      - row
        - cell "The Master and Margarita" [ref=e2]
        …

The lines after the first two are how `orca snapshot` describes the page: an element on each line, with its text in quotes when it has any, and the indented lines under it as its children. Your library name and your numbers are your own. The application is started in this workspace and the browser belongs to it, so what you see is what this branch's code does.

One line does not belong on a page: the one between the sentence and the table. It is a text node, so the snapshot shows it. No test notices it: the tests of the home page check its name, its sentence and its rows, and none of them reads what else the page prints. At `ch03-end` and `ch04-end` the page prints those two comment lines of `src/pages.ts` (section 5.7).

To see the line caught, add a test. In the home-page test of `tests/server.test.ts`, add `assert.doesNotMatch(html, /region:/)` after the other checks, and run `node --test 'tests/*.test.ts'`. We tried this against a copy of the page with the two comment lines back in it: that test failed, and the failure printed the page with the line in it.

The file is fixed at `ch05-end`, and so is that test. Taking the file from there removes the line, as the second run of the same script showed:

    $ git checkout ch05-end -- src/pages.ts
    $ sh ~/books-orca/ch05/page.sh 3056 /
    ShelfOtter listens on http://127.0.0.1:3056
    - heading "Harbor Branch · overdue right now" [level=1, ref=e1]
    - paragraph
      - StaticText "2 loan(s) out past 14 days, on 2026-12-09."
    - table
      …

If the port is taken, the script stops before it opens anything and prints a line that begins `port 3056 is taken`. Give it another number.
