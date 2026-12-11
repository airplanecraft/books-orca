// Fines for books kept past their due date: half a unit for each day late.
// Book: Chapter 5, section 5.3
// Run: node --test 'tests/*.test.ts'
import { addDays, daysBetween } from './dates.ts'
import { LOAN_DAYS } from './loans.ts'
import type { Loan } from './store.ts'

/** What each day past the due date costs. */
export const FINE_PER_DAY = 0.5

export interface Fine extends Loan {
  dueOn: string
  daysLate: number
  fine: number
}

// region: fines
/** Every loan that is still out or came back late, with the fine it owes for the days past its due date. */
export function fines(loans: Loan[], today: string): Fine[] {
  return loans
    .flatMap((loan) => {
      const dueOn = addDays(loan.lentOn, LOAN_DAYS)
      const daysLate = daysBetween(dueOn, loan.returnedOn ?? today)
      return daysLate > 0 ? [{ ...loan, dueOn, daysLate, fine: daysLate * FINE_PER_DAY }] : []
    })
    .sort((a, b) => a.lentOn.localeCompare(b.lentOn))
}
// endregion
