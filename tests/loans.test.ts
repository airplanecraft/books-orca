// Lend, return, and the overdue list, with the date passed in so the tests do not depend on the clock.
// Book: Chapter 2, section 2.6
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays } from '../src/dates.ts'
import { LendingError, MAX_BOOKS_OUT, findBook, isOut, lend, overdue, returnBook } from '../src/loans.ts'
import type { Book, Loan } from '../src/store.ts'

const TODAY = '2026-11-30'
const books: Book[] = [{ id: 'b1', title: 'A', author: 'X' }, { id: 'b2', title: 'B', author: 'Y' }]
const loan = (id: string, bookId: string, lentOn: string, returnedOn: string | null = null): Loan => ({ id, bookId, memberId: 'm1', lentOn, returnedOn })

test('a loan records who took which book, and when', () => {
  const loans: Loan[] = []
  const made = lend(books, loans, 'b1', 'm1', TODAY)
  assert.deepEqual(made, { id: 'loan-1', bookId: 'b1', memberId: 'm1', lentOn: TODAY, returnedOn: null })
  assert.equal(loans.length, 1)
})

test('a book the library does not have cannot be lent', () => {
  assert.throws(() => lend(books, [], 'nope', 'm1', TODAY), LendingError)
})

test('a book that is out cannot be lent again', () => {
  const loans = [loan('loan-1', 'b1', TODAY)]
  assert.throws(() => lend(books, loans, 'b1', 'm2', TODAY), /is out/)
})

test('a returned book can be lent again', () => {
  const loans = [loan('loan-1', 'b1', TODAY, TODAY)]
  assert.doesNotThrow(() => lend(books, loans, 'b1', 'm2', TODAY))
})

const sixBooks: Book[] = Array.from({ length: 6 }, (_, index) => ({ id: `b${index + 1}`, title: 'T', author: 'A' }))
const fiveOut = (): Loan[] => sixBooks.slice(0, 5).map((book, index) => loan(`loan-${index + 1}`, book.id, TODAY))

// region: member-limit-tests
test('a member with five books out cannot borrow a sixth', () => {
  assert.throws(() => lend(sixBooks, fiveOut(), 'b6', 'm1', TODAY), new RegExp(`${MAX_BOOKS_OUT} books`))
})

test('a returned book does not count towards the five', () => {
  const loans = fiveOut()
  loans[0].returnedOn = TODAY
  assert.doesNotThrow(() => lend(sixBooks, loans, 'b6', 'm1', TODAY))
})
// endregion

test('a book is out while its loan has no return date', () => {
  assert.equal(isOut([loan('loan-1', 'b1', TODAY)], 'b1'), true)
  assert.equal(isOut([loan('loan-1', 'b1', TODAY, TODAY)], 'b1'), false)
})

test('findBook finds by id and nothing else', () => {
  assert.equal(findBook(books, 'b2')?.title, 'B')
  assert.equal(findBook(books, 'b3'), undefined)
})

test('returning sets the return date', () => {
  const loans = [loan('loan-1', 'b1', TODAY)]
  const returned = returnBook(loans, 'loan-1', addDays(TODAY, 3))
  assert.equal(returned.returnedOn, '2026-12-03')
})

test('an unknown loan cannot be returned', () => {
  assert.throws(() => returnBook([], 'loan-9', TODAY), /no loan/)
})

test('a loan cannot be returned twice', () => {
  const loans = [loan('loan-1', 'b1', TODAY, TODAY)]
  assert.throws(() => returnBook(loans, 'loan-1', TODAY), /was returned/)
})

test('a loan is overdue the day after its due date, not on it', () => {
  const dueToday = [loan('loan-1', 'b1', addDays(TODAY, -14))]
  assert.deepEqual(overdue(dueToday, TODAY), [])
  const dueYesterday = [loan('loan-2', 'b1', addDays(TODAY, -15))]
  assert.deepEqual(overdue(dueYesterday, TODAY).map((item) => item.id), ['loan-2'])
})

test('a returned loan is never overdue', () => {
  const loans = [loan('loan-1', 'b1', addDays(TODAY, -40), addDays(TODAY, -20))]
  assert.deepEqual(overdue(loans, TODAY), [])
})

test('the loan period can be shortened for the query', () => {
  const loans = [loan('loan-1', 'b1', addDays(TODAY, -10))]
  assert.deepEqual(overdue(loans, TODAY, 7).map((item) => item.id), ['loan-1'])
  assert.deepEqual(overdue(loans, TODAY, 14), [])
})

test('the overdue list is earliest-lent first', () => {
  const loans = [loan('loan-1', 'b1', addDays(TODAY, -20)), loan('loan-2', 'b2', addDays(TODAY, -30))]
  assert.deepEqual(overdue(loans, TODAY).map((item) => item.id), ['loan-2', 'loan-1'])
})
