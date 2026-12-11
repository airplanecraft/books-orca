#!/bin/sh
# One task put to DeepSeek Harness outside Orca, in the permission mode named, to see what the agent may touch.
# Book: Chapter 4, section 4.3
# Run: sh ch04/permission-check.sh workspace-write "describe what you may do"   (needs a key it can find; spends a little money)
set -e
# region: script
MODE="$1"
shift
if [ "$MODE" = "default" ]; then
  dsh --profile headless "$@"
else
  dsh --profile headless --permission-mode "$MODE" "$@"
fi
# endregion
