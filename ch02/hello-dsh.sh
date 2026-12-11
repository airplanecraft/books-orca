#!/bin/sh
# The agent outside Orca, once, before Orca comes into it: the official troubleshooting page's first step.
# Book: Chapter 2, section 2.5
# Run: sh ch02/hello-dsh.sh   (needs DeepSeek Harness installed and a key it can find; spends a little money)
set -e
# region: script
dsh --version
dsh --profile headless \
  "List the files in this folder, one per line, nothing else."
# endregion
