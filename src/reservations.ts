// Reserve a book that is out, and list the reservations: the records go in, the answer comes out, with the date passed in.
// Book: Chapter 9, section 9.5
// Run: node --test tests/reservations.test.ts
import { LendingError, findBook, isOut } from './loans.ts'
import type { Book, Loan } from './store.ts'

/** One wait for a book that is out. The page reads the same four fields. */
export interface Reservation { id: string; bookId: string; memberId: string; reservedOn: string }

/** Reserve `bookId` for `memberId` on `today`, adding the record to `reservations` and returning it.
 * Refuses a book the library does not have, one that is on the shelf (it can be lent at once),
 * a member who already reserved that book, and a member who has it out right now. */
export function reserve(books: Book[], loans: Loan[], reservations: Reservation[],
  bookId: string, memberId: string, today: string): Reservation {
  if (!findBook(books, bookId)) throw new LendingError(`no book ${bookId}`)
  if (reservations.some((item) => item.bookId === bookId && item.memberId === memberId)) {
    throw new LendingError(`member ${memberId} already reserved book ${bookId}`)
  }
  if (loans.some((loan) => loan.bookId === bookId && loan.memberId === memberId && loan.returnedOn === null)) {
    throw new LendingError(`member ${memberId} has book ${bookId} out`)
  }
  if (!isOut(loans, bookId)) throw new LendingError(`book ${bookId} is on the shelf; it can be lent at once`)
  const reservation: Reservation = { id: `res-${reservations.length + 1}`, bookId, memberId, reservedOn: today }
  reservations.push(reservation)
  return reservation
}
