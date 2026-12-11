// Reservations: the two routes in the table, with the records in a temporary folder and the date passed in.
// Book: Chapter 9, section 9.5
// Run: node --test tests/reservations-routes.test.ts
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Reservation } from '../src/reservations.ts'
import { ROUTES, routed } from '../src/routes.ts'
import type { Book, Loan } from '../src/store.ts'
import { readJson, writeJson } from '../src/store.ts'

const TODAY = '2026-12-11'
const books: Book[] = [
  { id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' },
  { id: 'b2', title: 'Plainwater', author: 'Anne Carson' },
]
/** b2 is out to m2; b1 is on the shelf. */
const loans: Loan[] = [{ id: 'loan-1', bookId: 'b2', memberId: 'm2', lentOn: '2026-12-01', returnedOn: null }]

// The routes read and write data/reservations.json through the store, so the tests point DATA_DIR at a temp folder.
const dataDir = mkdtempSync(join(tmpdir(), 'shelfotter-reservations-'))
process.env.DATA_DIR = dataDir
after(() => rmSync(dataDir, { recursive: true, force: true }))

function seed(): void {
  writeJson('books.json', books)
  writeJson('loans.json', loans)
  writeJson('reservations.json', [])
}

function fakeRequest(method: string, body?: unknown): IncomingMessage {
  const text = body === undefined ? '' : JSON.stringify(body)
  return {
    method,
    async *[Symbol.asyncIterator]() { if (text) yield Buffer.from(text) },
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
async function call(method: string, path: string, body?: unknown, today = TODAY) {
  const { response, sent } = fakeResponse()
  const handled = await routed(fakeRequest(method, body), response, new URL(`http://localhost${path}`), today)
  return { handled, sent, body: sent.body ? JSON.parse(sent.body) : undefined }
}

test('POST /reservations answers 201 with the new record and saves it', async () => {
  seed()
  const { handled, sent } = await call('POST', '/reservations', { bookId: 'b2', memberId: 'm1' })
  assert.equal(handled, true)
  assert.equal(sent.status, 201)
  assert.deepEqual(JSON.parse(sent.body), { id: 'res-1', bookId: 'b2', memberId: 'm1', reservedOn: TODAY })
  assert.deepEqual(readJson<Reservation[]>('reservations.json', []),
    [{ id: 'res-1', bookId: 'b2', memberId: 'm1', reservedOn: TODAY }])
})

test('POST /reservations without bookId answers 400 naming it', async () => {
  seed()
  const { sent } = await call('POST', '/reservations', { memberId: 'm1' })
  assert.equal(sent.status, 400)
  assert.deepEqual(JSON.parse(sent.body), { error: 'missing bookId' })
})

test('POST /reservations without memberId answers 400 naming it', async () => {
  seed()
  const { sent } = await call('POST', '/reservations', { bookId: 'b2' })
  assert.equal(sent.status, 400)
  assert.deepEqual(JSON.parse(sent.body), { error: 'missing memberId' })
})

test('a refusal answers 409 with the reason', async () => {
  seed()
  await call('POST', '/reservations', { bookId: 'b2', memberId: 'm1' })
  const { sent } = await call('POST', '/reservations', { bookId: 'b2', memberId: 'm1' })
  assert.equal(sent.status, 409)
  assert.match((JSON.parse(sent.body) as { error: string }).error, /already reserved book b2/)
  assert.equal(readJson<Reservation[]>('reservations.json', []).length, 1)
})

test('a book on the shelf answers 409 as the coordinator decided', async () => {
  seed()
  const { sent } = await call('POST', '/reservations', { bookId: 'b1', memberId: 'm1' })
  assert.equal(sent.status, 409)
  assert.match((JSON.parse(sent.body) as { error: string }).error, /on the shelf/)
})

test('GET /reservations answers the list, oldest first', async () => {
  seed()
  writeJson('reservations.json', [
    { id: 'res-2', bookId: 'b2', memberId: 'm3', reservedOn: '2026-12-10' },
    { id: 'res-1', bookId: 'b2', memberId: 'm1', reservedOn: '2026-12-01' },
  ])
  const { handled, sent, body } = await call('GET', '/reservations')
  assert.equal(handled, true)
  assert.equal(sent.status, 200)
  assert.deepEqual((body as Reservation[]).map((item) => item.id), ['res-1', 'res-2'])
})

test('GET /reservations answers an empty list when the file is missing', async () => {
  rmSync(join(dataDir, 'reservations.json'), { force: true })
  const { sent, body } = await call('GET', '/reservations')
  assert.equal(sent.status, 200)
  assert.deepEqual(body, [])
})

test('the table holds one row per method for /reservations', () => {
  assert.deepEqual(ROUTES.map((row) => `${row.method} ${row.path}`).filter((name) => name.endsWith('/reservations')),
    ['POST /reservations', 'GET /reservations'])
})
