# Exercise 2 of chapter 4: the same list, counted twice

In a plain terminal of the workspace, the count of names that start with `ORCA_` was, on our machine:

    $ sh scripts/env-names.sh | grep -c '^ORCA_'
    28

Of the 45 names the agent pasted in the chapter's recording (Output 4.12), 12 start with `ORCA_`; we did not ask an agent to count them. The terminal's list is the longer one, and Output 4.13 shows eight of the names that the agent's commands did not have. Your counts are your machine's own.

That the script prints no value can be checked the same way: `sh scripts/env-names.sh | grep -c =` prints `0`. When `grep -c` counts nothing it exits with code 1; that is not a failure of the script.
