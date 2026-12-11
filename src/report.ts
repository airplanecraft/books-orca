// Build one month's report: what is overdue, what fines are owed, and who is waiting for which book.
// Book: Chapter 14, section 14.4
// Run: node --test 'tests/*.test.ts'
import { overdue } from './loans.ts'
import { fines } from './fines.ts'
import type { Reservation } from './reservations.ts'
import type { Book, Loan, Member } from './store.ts'

/** One overdue book in the report. */
export interface OverdueEntry { bookId: string; title: string; memberName: string; lentOn: string }

/** One fine row in the report. */
export interface FineEntry { bookId: string; title: string; memberName: string; daysLate: number; fine: number }

/** One reservation in the report. */
export interface ReservationEntry { bookId: string; title: string; memberName: string; reservedOn: string }

/** A month at a glance, as `monthlyReport` answers it. */
export interface MonthlyReport {
  month: string
  asOf: string
  overdue: OverdueEntry[]
  fines: FineEntry[]
  fineTotal: number
  reservations: ReservationEntry[]
}

/** The last calendar day of a "YYYY-MM" month, as an ISO date. */
function lastDayOfMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10)
}

/** The report for `month`, counted up to the last day of that month or to `today` when it falls inside it.
 * A month that has not started is refused. */
export function monthlyReport(
  books: Book[],
  members: Member[],
  loans: Loan[],
  reservations: Reservation[],
  month: string,
  today: string,
): MonthlyReport {
  if (`${month}-01` > today) throw new RangeError(`month ${month} has not started`)
  const asOf = today.slice(0, 7) === month ? today : lastDayOfMonth(month)

  const titleOf = (bookId: string): string => books.find((book) => book.id === bookId)?.title ?? bookId
  const nameOf = (memberId: string): string => members.find((member) => member.id === memberId)?.name ?? memberId

  const overdueEntries: OverdueEntry[] = overdue(loans, asOf).map((loan) => ({
    bookId: loan.bookId,
    title: titleOf(loan.bookId),
    memberName: nameOf(loan.memberId),
    lentOn: loan.lentOn,
  }))

  const fineEntries: FineEntry[] = fines(loans, asOf)
    .filter((row) => row.returnedOn === null || row.returnedOn.slice(0, 7) === month)
    .map((row) => ({
      bookId: row.bookId,
      title: titleOf(row.bookId),
      memberName: nameOf(row.memberId),
      daysLate: row.daysLate,
      fine: row.fine,
    }))
  const fineTotal = fineEntries.reduce((sum, row) => sum + row.fine, 0)

  const reservationEntries: ReservationEntry[] = reservations
    .filter((reservation) => reservation.reservedOn.slice(0, 7) === month)
    .sort((a, b) => a.reservedOn.localeCompare(b.reservedOn))
    .map((reservation) => ({
      bookId: reservation.bookId,
      title: titleOf(reservation.bookId),
      memberName: nameOf(reservation.memberId),
      reservedOn: reservation.reservedOn,
    }))

  return { month, asOf, overdue: overdueEntries, fines: fineEntries, fineTotal, reservations: reservationEntries }
}
