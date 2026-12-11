// Exercise 2 of chapter 2: a loan of a book the library does not have is refused with a 409 that names the book.
// Book: Chapter 2, section 2.14
// Run: node --test solutions/ch02_ex2.test.ts   (DATA_DIR must hold seeded records; the test suite seeds its own)
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { startServer } from '../src/server.ts'

// region: ex2
let port = 0
let close: () => Promise<void> = async () => {}
before(async () => { const started = await startServer(); port = started.port; close = started.close })
after(async () => { await close() })

test('a loan of an unknown book is a 409 that names the book', async () => {
  const response = await fetch(`http://127.0.0.1:${port}/loans`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bookId: 'b99', memberId: 'm1' }),
  })
  assert.equal(response.status, 409)
  assert.match(((await response.json()) as { error: string }).error, /b99/)
})
// endregion
