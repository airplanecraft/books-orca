// The monthly report over HTTP: one 200 with its six fields and the three 400s, through the route table.
// Book: Chapter 14, section 14.5
// Run: node --test tests/report-route.test.ts
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Reservation } from '../src/reservations.ts'
import { ROUTES, routed } from '../src/routes.ts'
import type { Book, Loan, Member } from '../src/store.ts'
import { writeJson } from '../src/store.ts'

const TODAY = '2026-12-11'
const books: Book[] = [
  { id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' },
  { id: 'b2', title: 'Plainwater', author: 'Anne Carson' },
]
const members: Member[] = [{ id: 'm1', name: 'Ada' }, { id: 'm2', name: 'Grace' }]
/** b1 is still out past its due date; b2 came back late inside October. */
const loans: Loan[] = [
  { id: 'loan-1', bookId: 'b1', memberId: 'm1', lentOn: '2026-09-01', returnedOn: null },
  { id: 'loan-2', bookId: 'b2', memberId: 'm2', lentOn: '2026-09-20', returnedOn: '2026-10-06' },
]
const reservations: Reservation[] = [
  { id: 'res-1', bookId: 'b2', memberId: 'm2', reservedOn: '2026-10-05' },
  { id: 'res-2', bookId: 'b1', memberId: 'm1', reservedOn: '2026-11-02' },
]

// The route reads the records through the store, so the tests point DATA_DIR at a temp folder.
const dataDir = mkdtempSync(join(tmpdir(), 'shelfotter-report-route-'))
process.env.DATA_DIR = dataDir
after(() => rmSync(dataDir, { recursive: true, force: true }))

function seed(): void {
  writeJson('books.json', books)
  writeJson('members.json', members)
  writeJson('loans.json', loans)
  writeJson('reservations.json', reservations)
}

function fakeRequest(method: string): IncomingMessage {
  return {
    method,
    async *[Symbol.asyncIterator]() {},
  } as unknown as IncomingMessage
}

function fakeResponse() {
  const sent = { status: 0, headers: {} as Record<string, string>, body: '' }
  const response = {
    writeHead(status: number, headers: Record<string, string>) { sent.status = status; sent.headers = headers },
    end(body: string) { sent.body = body },
  } as unknown as ServerResponse
  return { response, sent }
}

/** One request through the table: what it answered, and the JSON body when it wrote one. */
async function call(path: string, today = TODAY) {
  const { response, sent } = fakeResponse()
  const handled = await routed(fakeRequest('GET'), response, new URL(`http://localhost${path}`), today)
  return { handled, sent, body: sent.body ? JSON.parse(sent.body) : undefined }
}

test('GET /reports/monthly answers the report for the month', async () => {
  seed()
  const { handled, sent, body } = await call('/reports/monthly?month=2026-10')
  assert.equal(handled, true)
  assert.equal(sent.status, 200)
  const report = body as Record<string, unknown>
  assert.deepEqual(Object.keys(report), ['month', 'asOf', 'overdue', 'fines', 'fineTotal', 'reservations'])
  assert.equal(report.month, '2026-10')
  assert.equal(report.asOf, '2026-10-31')
  assert.equal(report.fineTotal, 24)
  assert.deepEqual(report.reservations, [
    { bookId: 'b2', title: 'Plainwater', memberName: 'Grace', reservedOn: '2026-10-05' },
  ])
})

test('GET /reports/monthly without a month answers 400 naming it', async () => {
  seed()
  const { sent } = await call('/reports/monthly')
  assert.equal(sent.status, 400)
  assert.deepEqual(JSON.parse(sent.body), { error: 'missing month' })
})

test('GET /reports/monthly with a month not shaped YYYY-MM answers 400', async () => {
  seed()
  const { sent } = await call('/reports/monthly?month=2026-1')
  assert.equal(sent.status, 400)
  assert.deepEqual(JSON.parse(sent.body), { error: 'month must be YYYY-MM' })
})

test('GET /reports/monthly for a month not started answers 400 with the RangeError message', async () => {
  seed()
  const { sent } = await call('/reports/monthly?month=2027-01')
  assert.equal(sent.status, 400)
  assert.deepEqual(JSON.parse(sent.body), { error: 'month 2027-01 has not started' })
})

test('the table holds exactly one row for GET /reports/monthly', () => {
  assert.deepEqual(ROUTES.map((row) => `${row.method} ${row.path}`).filter((name) => name.endsWith('/reports/monthly')),
    ['GET /reports/monthly'])
})
