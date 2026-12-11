#!/bin/sh
# Precheck of the nightly automation: exit 0 Monday to Friday, 1 at weekends.
# Book: Chapter 11, section 11.4
# Run: sh scripts/weekday.sh [YYYY-MM-DD]   (no date: today, by the host clock)
# region: weekday
day=${1:-$(date +%Y-%m-%d)}
case $day in
  [0-9][0-9][0-9][0-9]-[01][0-9]-[0-3][0-9]) ;;
  *) echo "not a date: $day (want YYYY-MM-DD)"; exit 2 ;;
esac
y=${day%%-*}; m=${day#*-}; m=${m%-*}; m=${m#0}; d=${day##*-}; d=${d#0}
if [ "$m" -lt 1 ] || [ "$m" -gt 12 ]; then echo "not a month: $day"; exit 2; fi
# Sakamoto's rule. 0 is Sunday; January and February count in the year before.
if [ "$m" -lt 3 ]; then y=$((y - 1)); fi
t=$(echo 0 3 2 5 0 3 5 1 4 6 2 4 | cut -d ' ' -f "$m")
dow=$(( (y + y / 4 - y / 100 + y / 400 + t + d) % 7 ))
names="Sunday Monday Tuesday Wednesday Thursday Friday Saturday"
name=$(echo $names | cut -d ' ' -f $((dow + 1)))
if [ "$dow" -ge 1 ] && [ "$dow" -le 5 ]; then
  echo "$day is a $name: run"; exit 0
fi
echo "$day is a $name: skip"
exit 1
# endregion
