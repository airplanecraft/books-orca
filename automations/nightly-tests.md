Run npm test once. Do not change, stage or commit any file.
Then write one line into this workspace's comment with
orca worktree set --worktree active --comment "<line>"
If every test passed, the line is: nightly: <pass> of <tests> tests passed
If a test failed, the line is: nightly: FAILED, then the name of the first failing test and, in a few words, why.
Reply with the same line.
