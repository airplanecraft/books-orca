#!/bin/sh
# Look into Orca's two logs without printing what they hold: how many lines say error, and the keys of the last line.
# Book: Chapter 13, section 13.5
# Run: sh ch13/log-peek.sh [logs-folder] [session-file]
#      With a session file, it also counts the lines of that session that name a key or a token, and prints no value.
# region: script
folder="${1:-$HOME/Library/Application Support/Orca/logs}"
echo "lines of daemon.log that say error: $(grep -c -i error "$folder/daemon.log")"
tail -n 1 "$folder/main.trace.ndjson" |
  node -e 'let s = ""; process.stdin.on("data", (d) => { s += d }).on("end", () => { console.log("keys of the last trace line: " + Object.keys(JSON.parse(s)).join(", ")) })'
if [ -n "${2:-}" ]; then
  echo "lines of the session that name a key or a token: $(zstd -dc "$2" | grep -c -i -E 'api_?key|token|secret')"
fi
# endregion
