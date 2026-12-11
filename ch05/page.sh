#!/bin/sh
# Start the application, open one of its routes in the browser of this workspace, and print what the page holds.
# Book: Chapter 5, section 5.7
# Run: sh ch05/page.sh 3055 /loans/fines   (in a terminal of an Orca workspace: it needs the orca command and $ORCA_WORKTREE_ID)
# region: script
PORT="${1:-3000}"
ROUTE="${2:-/}"
export PORT
# if something already answers on the port, the page would be
# that application's, from another branch
if curl -s -o /dev/null --max-time 1 "http://127.0.0.1:$PORT/"; then
  echo "port $PORT is taken; pass another port"
  exit 1
fi
node src/server.ts &
SERVER=$!
trap 'kill $SERVER 2> /dev/null' EXIT
# wait for the application to answer,
# half a second at a time and at most five seconds
WAIT=0
until curl -s -o /dev/null "http://127.0.0.1:$PORT/"; do
  WAIT=$((WAIT + 1))
  if [ "$WAIT" -gt 10 ]; then
    echo "the application did not answer on port $PORT"
    exit 1
  fi
  sleep 0.5
done
orca tab create --worktree "id:$ORCA_WORKTREE_ID" \
  --url "http://127.0.0.1:$PORT$ROUTE" > /dev/null
sleep 2
orca snapshot --worktree "id:$ORCA_WORKTREE_ID" \
  --compact --json \
  | node -e '
  let text = ""
  process.stdin.on("data", (chunk) => { text += chunk }).on("end", () => {
    console.log(JSON.parse(text).result.snapshot)
  })'
orca tab close --worktree "id:$ORCA_WORKTREE_ID" \
  > /dev/null
# endregion
