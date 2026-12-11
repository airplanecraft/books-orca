#!/bin/sh
# Look at plugins without installing one: what this Orca has, where it finds more, and what a folder would ask for.
# Book: Chapter 15, section 15.4
# Run: sh ch15/plugin-look.sh [plugin-folder]   (read only; validate is offline and never runs plugin code)
# region: look
orca=${ORCA:-orca}
echo "== installed plugins"
"$orca" plugin list
echo "== catalogs"
"$orca" plugin catalog list
if [ -n "$1" ]; then
  echo "== what $(basename "$1") would ask for"
  "$orca" plugin validate "$1"
fi
# endregion
