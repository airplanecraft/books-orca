// Reservations: the plain function, with the records in hand and the date passed in.
// Book: Chapter 9, section 9.5
// Run: node --test tests/reservations.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LendingError } from '../src/loans.ts'
import { reserve } from '../src/reservations.ts'
import type { Reservation } from '../src/reservations.ts'
import type { Book, Loan } from '../src/store.ts'

const TODAY = '2026-12-11'
const books: Book[] = [
  { id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' },
  { id: 'b2', title: 'Plainwater', author: 'Anne Carson' },
]
/** b2 is out to m2; b1 is on the shelf. */
const loans: Loan[] = [{ id: 'loan-1', bookId: 'b2', memberId: 'm2', lentOn: '2026-12-01', returnedOn: null }]

const isLendingError = (reason: RegExp) => (error: unknown): boolean =>
  error instanceof LendingError && reason.test(error.message)

test('a member reserves a book that is out to someone else, and gets the record back', () => {
  const reservations: Reservation[] = []
  const reservation = reserve(books, loans, reservations, 'b2', 'm1', TODAY)
  assert.deepEqual(reservation, { id: 'res-1', bookId: 'b2', memberId: 'm1', reservedOn: TODAY })
  assert.deepEqual(reservations, [reservation])
})

test('the reservation keeps the four fields and their names', () => {
  const reservation = reserve(books, loans, [], 'b2', 'm1', TODAY)
  assert.deepEqual(Object.keys(reservation), ['id', 'bookId', 'memberId', 'reservedOn'])
})

test('a second reservation gets the next id', () => {
  const reservations: Reservation[] = []
  reserve(books, loans, reservations, 'b2', 'm1', TODAY)
  const second = reserve(books, loans, reservations, 'b2', 'm3', '2026-12-12')
  assert.equal(second.id, 'res-2')
  assert.deepEqual(reservations.map((item) => item.memberId), ['m1', 'm3'])
})

test('a book the library does not have is refused', () => {
  const reservations: Reservation[] = []
  assert.throws(() => reserve(books, loans, reservations, 'b9', 'm1', TODAY), isLendingError(/no book b9/))
  assert.deepEqual(reservations, [])
})

test('a member who already reserved that book is refused', () => {
  const reservations: Reservation[] = [reserve(books, loans, [], 'b2', 'm1', TODAY)]
  assert.throws(() => reserve(books, loans, reservations, 'b2', 'm1', TODAY),
    isLendingError(/member m1 already reserved book b2/))
  assert.equal(reservations.length, 1)
})

test('a member who has the book out right now is refused', () => {
  const reservations: Reservation[] = []
  assert.throws(() => reserve(books, loans, reservations, 'b2', 'm2', TODAY),
    isLendingError(/member m2 has book b2 out/))
  assert.deepEqual(reservations, [])
})

test('a book on the shelf is refused: it can be lent at once', () => {
  const reservations: Reservation[] = []
  assert.throws(() => reserve(books, loans, reservations, 'b1', 'm1', TODAY),
    isLendingError(/book b1 is on the shelf/))
  assert.deepEqual(reservations, [])
})
