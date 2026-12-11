# Exercise 1 of chapter 13: the doctor, offline and made to fail

    $ node scripts/doctor.ts replay/doctor.json
    ok    Orca is running                      ready, 1.4.294
    ok    The agent dsh is known               claude, pi, dsh
    ok    Node is 24.9 or newer                25.6.0
    FAIL  orca.yaml scripts can run            local-only; saved setup script: npm install
         -> Set the command source to Run both (3.3)
    info  A key for the agent                  the credentials file
    info  Workspaces of the repository         main
    info  The log folder                       ~/Library/Application Support/Orca/logs
    info  Telemetry switches in this shell     ORCA_TELEMETRY_DISABLED, DO_NOT_TRACK

The first, second, fourth and seventh lines come from the recorded answers, so they say the same on every machine: on ours the command source was still Local only, which is the failure of section 3.3. The fifth line is the fix under that failure. The rest look at yours, and the third is the Node that runs the script. With `no-such-agent` after the file name the second line fails as well, as Output 13.2 shows.
