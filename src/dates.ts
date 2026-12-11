// Calendar dates as ISO strings (YYYY-MM-DD), added day by day without a time zone in the way.
// Book: Chapter 2, section 2.6
// Run: node --test 'tests/*.test.ts' (exercised through the loan and server tests)
export const DAY_MILLIS = 24 * 60 * 60 * 1000

/** Today's date on this machine, as an ISO string. */
export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

/** `iso` moved forward by `days` calendar days; a negative number moves back. */
export function addDays(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY_MILLIS).toISOString().slice(0, 10)
}

/** Whole days from `from` to `to`; positive when `to` is later. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MILLIS)
}
