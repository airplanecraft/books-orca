#!/bin/sh
# Make a bare repository beside this clone and push main to it, so Push has a remote without a hosting service.
# Book: Chapter 6, section 6.7
# Run: sh scripts/make-remote.sh [folder]   (from the clone or a workspace; default ../books-orca-remote.git)
set -e
# The folder of the clone itself, even when this runs in an Orca workspace.
CLONE="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"
REMOTE="${1:-$CLONE/../books-orca-remote.git}"

# A clone of the book's repository already has an origin: the book's own
# address, where you cannot push. Keep it under another name.
if git remote get-url origin >/dev/null 2>&1; then
  if git remote get-url book >/dev/null 2>&1; then
    echo "both origin and book exist; remove one of them first" >&2
    exit 1
  fi
  git remote rename origin book
  echo "the old origin is now called book"
fi

git init -q --bare "$REMOTE"
# An absolute address: every workspace reads the same origin, and a workspace
# is not beside the clone, so a relative one would point nowhere from there.
REMOTE="$(cd "$REMOTE" && pwd -P)"
git remote add origin "$REMOTE"
git push -q -u origin main
echo "origin is $REMOTE, and main is pushed to it"
git ls-remote --heads origin
