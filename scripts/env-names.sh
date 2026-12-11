#!/bin/sh
# Print the names of the environment variables this process can see, one per line, sorted.
# Book: Chapter 4, section 4.6
# Run: sh scripts/env-names.sh   (never prints a value: a name is all a reader needs to see)
# region: names
# The names come from node, which hands them out one by one. `env` prints whole
# values, and a value that runs over several lines would show its second line
# here as if it were a name.
node -e 'console.log(Object.keys(process.env).sort().join("\n"))'
# endregion
