// Reservations through the server: making one, refusing it twice, listing it, its page, and the link from home, over real HTTP requests.
// Book: Chapter 9, section 9.5
// Run: node --test tests/reservations-http.test.ts
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { addDays, todayIso } from '../src/dates.ts'
import type { Reservation } from '../src/reservations.ts'
import { startServer } from '../src/server.ts'
import { writeJson } from '../src/store.ts'

const BOOK_OUT = 'b2'
const MEMBER = 'm1'

let port = 0
let close: () => Promise<void> = async () => {}

const get = async (path: string): Promise<Response> => fetch(`http://127.0.0.1:${port}${path}`)
const post = async (path: string, body: unknown): Promise<Response> => fetch(`http://127.0.0.1:${port}${path}`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

before(async () => {
  process.env.DATA_DIR = mkdtempSync(join(tmpdir(), 'shelfotter-reservations-http-'))
  // no local name file: the home page falls back to ShelfOtter
  process.env.CONFIG_DIR = mkdtempSync(join(tmpdir(), 'shelfotter-reservations-http-config-'))
  writeJson('books.json', [
    { id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' },
    { id: 'b2', title: 'Plainwater', author: 'Anne Carson' },
  ])
  writeJson('members.json', [
    { id: 'm1', name: 'Priya Raman' },
    { id: 'm2', name: 'Oskar Lee' },
  ])
  writeJson('loans.json', [
    { id: 'loan-1', bookId: BOOK_OUT, memberId: 'm2', lentOn: addDays(todayIso(), -3), returnedOn: null },
  ])
  const started = await startServer()
  port = started.port
  close = started.close
})
after(async () => { await close() })

/** The record the first POST returned, for the list check to compare against. */
let created: Reservation

test('POST /reservations for the book that is out answers 201 with the reservation', async () => {
  const response = await post('/reservations', { bookId: BOOK_OUT, memberId: MEMBER })
  assert.equal(response.status, 201)
  assert.match(response.headers.get('content-type') ?? '', /application\/json/)
  created = await response.json() as Reservation
  assert.equal(created.id, 'res-1')
  assert.equal(created.bookId, BOOK_OUT)
  assert.equal(created.memberId, MEMBER)
  assert.match(created.reservedOn, /^\d{4}-\d{2}-\d{2}$/)
})

test('the same request again answers 409 with the reason', async () => {
  const response = await post('/reservations', { bookId: BOOK_OUT, memberId: MEMBER })
  assert.equal(response.status, 409)
  assert.match(((await response.json()) as { error: string }).error, /member m1 already reserved book b2/)
})

test('POST /reservations without memberId answers 400 naming it', async () => {
  const response = await post('/reservations', { bookId: BOOK_OUT })
  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), { error: 'missing memberId' })
})

test('GET /reservations answers the one reservation', async () => {
  const response = await get('/reservations')
  assert.equal(response.status, 200)
  const reservations = await response.json() as Reservation[]
  assert.equal(reservations.length, 1)
  assert.deepEqual(reservations[0], created)
})

test('GET /reservations/page answers HTML with the member name', async () => {
  const response = await get('/reservations/page')
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type') ?? '', /text\/html/)
  const html = await response.text()
  assert.match(html, /Priya Raman/)
  assert.match(html, /Plainwater/)
})

test('the home page links to /reservations/page', async () => {
  const response = await get('/')
  assert.equal(response.status, 200)
  assert.match(await response.text(), /href="\/reservations\/page"/)
})
