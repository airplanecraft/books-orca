#!/bin/sh
# Print what serving this Orca with no window would run, and the service file for it; start it only with --start.
# Book: Chapter 15, section 15.5
# Run: sh scripts/serve.sh [address] [--start]   (default 127.0.0.1; without --start nothing starts or is installed)
# region: serve
orca=${ORCA:-orca}
address=127.0.0.1
start=no
for argument in "$@"; do
  case $argument in
    --start) start=yes ;;
    *) address=$argument ;;
  esac
done
if [ "$start" = yes ]; then
  exec "$orca" serve --bind "$address" --pairing-address "$address" --no-pairing
fi
echo "== orca serve would run (add --start to run it):"
echo "$orca serve --bind $address --pairing-address $address --no-pairing"
echo "== as a background service (--dry-run prints the file and installs nothing):"
"$orca" serve service install --bind "$address" --pairing-address "$address" --dry-run
# endregion
