// Fines for loans kept past their due date: half a unit for each day late, with the date passed in.
// Book: Chapter 5, section 5.3
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays } from '../src/dates.ts'
import { FINE_PER_DAY, fines } from '../src/fines.ts'
import type { Loan } from '../src/store.ts'

const TODAY = '2026-11-30'
const loan = (id: string, bookId: string, lentOn: string, returnedOn: string | null = null): Loan => ({ id, bookId, memberId: 'm1', lentOn, returnedOn })

test('a loan one day past its due date owes half a unit', () => {
  const late = fines([loan('loan-1', 'b1', addDays(TODAY, -15))], TODAY)
  assert.deepEqual(late, [{
    id: 'loan-1',
    bookId: 'b1',
    memberId: 'm1',
    lentOn: addDays(TODAY, -15),
    returnedOn: null,
    dueOn: addDays(TODAY, -1),
    daysLate: 1,
    fine: FINE_PER_DAY,
  }])
})

test('the fine grows by half a unit for every day past the due date', () => {
  const late = fines([loan('loan-1', 'b1', addDays(TODAY, -20))], TODAY)
  assert.equal(late[0].daysLate, 6)
  assert.equal(late[0].fine, 3)
})

test('a loan due today or not yet due has no fine', () => {
  assert.deepEqual(fines([loan('loan-1', 'b1', addDays(TODAY, -14))], TODAY), [])
  assert.deepEqual(fines([loan('loan-2', 'b1', addDays(TODAY, -3))], TODAY), [])
})

test('a loan returned late still owes its fine, frozen at the return date', () => {
  const returned = loan('loan-1', 'b1', addDays(TODAY, -40), addDays(TODAY, -20))
  assert.deepEqual(fines([returned], TODAY), [{
    id: 'loan-1',
    bookId: 'b1',
    memberId: 'm1',
    lentOn: addDays(TODAY, -40),
    returnedOn: addDays(TODAY, -20),
    dueOn: addDays(TODAY, -26),
    daysLate: 6,
    fine: 3,
  }])
})

test('a loan returned on time has no fine', () => {
  const onTime = loan('loan-1', 'b1', addDays(TODAY, -40), addDays(TODAY, -30))
  assert.deepEqual(fines([onTime], TODAY), [])
})

test('the fines list is earliest-lent first', () => {
  const loans = [loan('loan-1', 'b1', addDays(TODAY, -20)), loan('loan-2', 'b2', addDays(TODAY, -30))]
  assert.deepEqual(fines(loans, TODAY).map((item) => item.id), ['loan-2', 'loan-1'])
})
