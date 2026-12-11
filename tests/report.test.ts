// The monthly report: a past month, the current month, a month not started, a late return inside the month, and a reservation outside it.
// Book: Chapter 14, section 14.4
// Run: node --test tests/report.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { monthlyReport } from '../src/report.ts'
import type { Reservation } from '../src/reservations.ts'
import type { Book, Loan, Member } from '../src/store.ts'

const TODAY = '2026-12-11'
const books: Book[] = [
  { id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' },
  { id: 'b2', title: 'Plainwater', author: 'Anne Carson' },
  { id: 'b3', title: 'The Year of Magical Thinking', author: 'Joan Didion' },
]
const members: Member[] = [{ id: 'm1', name: 'Ada' }, { id: 'm2', name: 'Grace' }]
const loans: Loan[] = [
  { id: 'loan-1', bookId: 'b1', memberId: 'm1', lentOn: '2026-09-01', returnedOn: null },
  { id: 'loan-2', bookId: 'b2', memberId: 'm2', lentOn: '2026-09-20', returnedOn: '2026-10-06' },
  { id: 'loan-3', bookId: 'b3', memberId: 'm1', lentOn: '2026-09-25', returnedOn: '2026-09-30' },
  { id: 'loan-4', bookId: 'b1', memberId: 'm2', lentOn: '2026-09-10', returnedOn: '2026-11-05' },
]
const reservations: Reservation[] = [
  { id: 'res-1', bookId: 'b2', memberId: 'm2', reservedOn: '2026-10-05' },
  { id: 'res-2', bookId: 'b3', memberId: 'm1', reservedOn: '2026-10-01' },
  { id: 'res-3', bookId: 'b1', memberId: 'm2', reservedOn: '2026-09-30' },
  { id: 'res-4', bookId: 'b3', memberId: 'm1', reservedOn: '2026-11-02' },
]

test('a past month counts up to its last day and gathers overdue, fines and reservations', () => {
  const report = monthlyReport(books, members, loans, reservations, '2026-10', TODAY)
  assert.deepEqual(Object.keys(report),
    ['month', 'asOf', 'overdue', 'fines', 'fineTotal', 'reservations'])
  assert.equal(report.asOf, '2026-10-31')
  assert.deepEqual(report.overdue, [
    { bookId: 'b1', title: 'The Shipping News', memberName: 'Ada', lentOn: '2026-09-01' },
  ])
  assert.deepEqual(report.fines, [
    { bookId: 'b1', title: 'The Shipping News', memberName: 'Ada', daysLate: 46, fine: 23 },
    { bookId: 'b2', title: 'Plainwater', memberName: 'Grace', daysLate: 2, fine: 1 },
  ])
  assert.equal(report.fineTotal, 24)
  assert.deepEqual(report.reservations, [
    { bookId: 'b3', title: 'The Year of Magical Thinking', memberName: 'Ada', reservedOn: '2026-10-01' },
    { bookId: 'b2', title: 'Plainwater', memberName: 'Grace', reservedOn: '2026-10-05' },
  ])
})

test('the current month counts up to today', () => {
  const report = monthlyReport(books, members, loans, reservations, '2026-12', TODAY)
  assert.equal(report.month, '2026-12')
  assert.equal(report.asOf, TODAY)
  assert.deepEqual(report.overdue.map((row) => row.bookId), ['b1'])
  assert.equal(report.fines.length, 1)
  assert.equal(report.fineTotal, 43.5)
  assert.deepEqual(report.reservations, [])
})

test('a month whose first day is after today is refused', () => {
  assert.throws(() => monthlyReport(books, members, loans, reservations, '2027-01', TODAY),
    { name: 'RangeError', message: 'month 2027-01 has not started' })
})

test('a loan returned late inside the month keeps the fine frozen at its return', () => {
  const late: Loan = { id: 'loan-9', bookId: 'b2', memberId: 'm2', lentOn: '2026-10-01', returnedOn: '2026-10-20' }
  const report = monthlyReport(books, members, [late], [], '2026-10', TODAY)
  assert.deepEqual(report.overdue, [])
  assert.deepEqual(report.fines, [
    { bookId: 'b2', title: 'Plainwater', memberName: 'Grace', daysLate: 5, fine: 2.5 },
  ])
  assert.equal(report.fineTotal, 2.5)
})

test('a reservation outside the month is left out, and a missing book or member is shown by its id', () => {
  const wait: Reservation = { id: 'res-9', bookId: 'b9', memberId: 'm9', reservedOn: '2026-10-02' }
  const later: Reservation = { id: 'res-10', bookId: 'b9', memberId: 'm9', reservedOn: '2026-11-02' }
  const report = monthlyReport(books, members, [], [wait, later], '2026-10', TODAY)
  assert.deepEqual(report.reservations, [
    { bookId: 'b9', title: 'b9', memberName: 'm9', reservedOn: '2026-10-02' },
  ])
  const missing: Loan = { id: 'loan-9', bookId: 'b9', memberId: 'm9', lentOn: '2026-10-01', returnedOn: null }
  assert.deepEqual(monthlyReport(books, members, [missing], [], '2026-10', TODAY).overdue, [
    { bookId: 'b9', title: 'b9', memberName: 'm9', lentOn: '2026-10-01' },
  ])
})
