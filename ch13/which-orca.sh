#!/bin/sh
# Show which orca the shell finds, and what Homebrew's bare "orca" is, so that the two are told apart.
# Book: Chapter 13, section 13.3
# Run: sh ch13/which-orca.sh
# region: script
which -a orca
if command -v brew > /dev/null 2>&1; then brew info orca | head -5; fi
# endregion
