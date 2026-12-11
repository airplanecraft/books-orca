// Lend a book, take it back, and list what is overdue: the four things the register does, with the date passed in.
// Book: Chapter 2, section 2.6
// Run: node --test 'tests/*.test.ts'
import { addDays } from './dates.ts'
import type { Book, Loan } from './store.ts'

/** How long a loan lasts unless the query says otherwise. */
export const LOAN_DAYS = 14

/** How many books one member may have out at once. */
export const MAX_BOOKS_OUT = 5

export class LendingError extends Error {}

export function findBook(books: Book[], bookId: string): Book | undefined {
  return books.find((book) => book.id === bookId)
}

/** Lend `bookId` to `memberId` on `today`. Refuses a book the library does not have or one that is already out. */
export function lend(books: Book[], loans: Loan[], bookId: string, memberId: string, today: string): Loan {
  if (!findBook(books, bookId)) throw new LendingError(`no book ${bookId}`)
  if (isOut(loans, bookId)) throw new LendingError(`book ${bookId} is out`)
  // region: member-limit
  const booksOut = loans.filter((loan) => loan.memberId === memberId && loan.returnedOn === null).length
  if (booksOut >= MAX_BOOKS_OUT) {
    throw new LendingError(`member ${memberId} already has ${MAX_BOOKS_OUT} books out; the limit is ${MAX_BOOKS_OUT}`)
  }
  // endregion
  const loan: Loan = { id: `loan-${loans.length + 1}`, bookId, memberId, lentOn: today, returnedOn: null }
  loans.push(loan)
  return loan
}

/** Take a loan back on `today`. Refuses a loan that does not exist or was already returned. */
export function returnBook(loans: Loan[], loanId: string, today: string): Loan {
  const loan = loans.find((item) => item.id === loanId)
  if (!loan) throw new LendingError(`no loan ${loanId}`)
  if (loan.returnedOn) throw new LendingError(`loan ${loanId} was returned on ${loan.returnedOn}`)
  loan.returnedOn = today
  return loan
}

/** A book is out when it has a loan that was never returned. */
export function isOut(loans: Loan[], bookId: string): boolean {
  return loans.some((loan) => loan.bookId === bookId && loan.returnedOn === null)
}

/** Loans still out past their `loanDays`, earliest lent first. */
// region: overdue
export function overdue(
  loans: Loan[], today: string, loanDays: number = LOAN_DAYS,
): Loan[] {
  return loans
    .filter((loan) => loan.returnedOn === null)
    .filter((loan) => addDays(loan.lentOn, loanDays) < today)
    .sort((a, b) => a.lentOn.localeCompare(b.lentOn))
}
// endregion
