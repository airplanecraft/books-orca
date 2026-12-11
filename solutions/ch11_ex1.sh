#!/bin/sh
# Exercise 1 of chapter 11: the weekday precheck, with a list of holidays to skip as well.
# Book: Chapter 11, section 11.10
# Run: sh solutions/ch11_ex1.sh [YYYY-MM-DD]   (no date: today, by the host clock)
here=$(dirname "$0")
day=${1:-$(date +%Y-%m-%d)}
# Put the days off of your own country here, as YYYY-MM-DD, separated by spaces.
holidays="2026-12-25 2026-12-28 2027-01-01"
for holiday in $holidays; do
  if [ "$day" = "$holiday" ]; then echo "$day is a holiday: skip"; exit 1; fi
done
exec sh "$here/../scripts/weekday.sh" "$day"
