# Exercise 2 of chapter 13: a look into the logs

    $ sh ch13/log-peek.sh "$HOME/Library/Application Support/Orca/logs" <the file of one session>
    lines of daemon.log that say error: 5
    keys of the last trace line: type, name, traceId, spanId, kind, startTimeUnixNano, endTimeUnixNano, durationMs, attributes, events, exit
    lines of the session that name a key or a token: 3

The counts are yours to change with the script: `grep -c -i warn` counts the lines that say warn. No line prints what the files hold. If the folder is not there, Orca has not run on the machine yet.
