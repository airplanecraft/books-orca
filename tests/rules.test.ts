// Two rules added in chapter 5, through real requests: the fines of a late return, and the limit on books out.
// Book: Chapter 5, section 5.3
// Run: node --test 'tests/*.test.ts'
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { addDays, todayIso } from '../src/dates.ts'
import { MAX_BOOKS_OUT } from '../src/loans.ts'
import { startServer } from '../src/server.ts'
import { writeJson } from '../src/store.ts'

let port = 0
let close: () => Promise<void> = async () => {}
const get = async (path: string): Promise<Response> => fetch(`http://127.0.0.1:${port}${path}`)
const post = async (path: string, body: unknown): Promise<Response> => fetch(`http://127.0.0.1:${port}${path}`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

before(async () => {
  process.env.DATA_DIR = mkdtempSync(join(tmpdir(), 'shelfotter-server-'))
  // no local name file: the home page falls back to ShelfOtter
  process.env.CONFIG_DIR = mkdtempSync(join(tmpdir(), 'shelfotter-server-config-'))
  writeJson('books.json', [{ id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' }, { id: 'b2', title: 'Plainwater', author: 'Anne Carson' }])
  writeJson('members.json', [{ id: 'm1', name: 'Priya Raman' }])
  const started = await startServer()
  port = started.port
  close = started.close
})
after(async () => { await close() })

// region: fines-test
test('the fines endpoint returns every overdue loan with its fine as JSON', async () => {
  const today = todayIso()
  writeJson('loans.json', [
    { id: 'loan-late', bookId: 'b1', memberId: 'm1', lentOn: addDays(today, -17), returnedOn: null },
    { id: 'loan-due', bookId: 'b2', memberId: 'm1', lentOn: addDays(today, -14), returnedOn: null },
    { id: 'loan-back-late', bookId: 'b2', memberId: 'm1', lentOn: addDays(today, -40), returnedOn: addDays(today, -20) },
    { id: 'loan-back', bookId: 'b2', memberId: 'm1', lentOn: addDays(today, -40), returnedOn: addDays(today, -30) },
  ])
  const response = await get('/loans/fines')
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type') ?? '', /application\/json/)
  assert.deepEqual(await response.json(), [{
    id: 'loan-back-late',
    bookId: 'b2',
    memberId: 'm1',
    lentOn: addDays(today, -40),
    returnedOn: addDays(today, -20),
    dueOn: addDays(today, -26),
    daysLate: 6,
    fine: 3,
  }, {
    id: 'loan-late',
    bookId: 'b1',
    memberId: 'm1',
    lentOn: addDays(today, -17),
    returnedOn: null,
    dueOn: addDays(today, -3),
    daysLate: 3,
    fine: 1.5,
  }])
})
// endregion

// region: member-limit-test
test('a member with five books out cannot take a sixth: 409 with the reason', async () => {
  const today = todayIso()
  writeJson('books.json', Array.from({ length: 6 }, (_, index) => ({ id: `b${index + 1}`, title: `Book ${index + 1}`, author: 'A' })))
  writeJson('loans.json', Array.from({ length: 5 }, (_, index) => ({
    id: `loan-${index + 1}`, bookId: `b${index + 1}`, memberId: 'm1', lentOn: today, returnedOn: null,
  })))
  const refused = await post('/loans', { bookId: 'b6', memberId: 'm1' })
  assert.equal(refused.status, 409)
  assert.match(((await refused.json()) as { error: string }).error, new RegExp(`m1.*${MAX_BOOKS_OUT} books.*limit.*${MAX_BOOKS_OUT}`))
})
// endregion
