# Exercise 3 of chapter 5: review a change again

This exercise is done in Orca and has no offline solution. By what the runs of this chapter cost us, the answer alone is about a dime, and a new workspace with its job brings that to about twenty-seven cents at most. Here is how it went for us with the first job of this chapter (sections 5.2 to 5.6).

Before we read the diff we ran the script and got four files. `src/server.ts` grew by 7 lines and `tests/server.test.ts` by 24, so we read the test file first, and then the function in `src/fines.ts`. The flaw was in a case the job's words left open: a book returned late. We left one note on line 51 of `src/server.ts`, the line that opens the route. It said what the line does, why that is wrong, and what we wanted, and it asked for a test.

The message the agent received was three lines, `File:`, `Line:` and `User comment:`. Its answer named the files it changed, and in its work it replaced a test of its own. After that answer we ran the script again and saw two test files grow. In that first workspace we counted 48 tests ourselves before the note; after the answer we have only the agent's 49. In the second workspace we ran the whole suite ourselves after the answer, and it printed 66.

What to write down: the list of files, the line you chose and why, the first lines of the answer, and the count your own run of the suite printed. If no answer comes where you are looking, the notes may have gone into a chat you are not watching: read the tab titles.
