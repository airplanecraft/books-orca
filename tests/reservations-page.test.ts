// The reservations page on its own: an empty list, and two reservations shown oldest first with their values escaped.
// Book: Chapter 9, section 9.5
// Run: node --test tests/reservations-page.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { reservationsPage } from '../src/reservations-page.ts'
import type { Reservation } from '../src/reservations-page.ts'
import type { Book, Member } from '../src/store.ts'

const books: Book[] = [
  { id: 'b1', title: 'Salt & Pepper', author: 'Ada Cook' },
  { id: 'b2', title: '<Plainwater>', author: 'Anne Carson' },
]
const members: Member[] = [
  { id: 'm1', name: 'Priya Raman' },
  { id: 'm2', name: 'Oskar & Lee' },
]

test('an empty list says that no one is waiting', () => {
  const html = reservationsPage(books, members, [])
  assert.match(html, /No reservations yet\./)
  assert.match(html, /href="\/"/)
})

test('two reservations come oldest first, with the title, member, and date escaped', () => {
  const reservations: Reservation[] = [
    { id: 'res-1', bookId: 'b1', memberId: 'm1', reservedOn: '2026-12-11' },
    { id: 'res-2', bookId: 'b2', memberId: 'm2', reservedOn: '2026-12-10' },
  ]
  const html = reservationsPage(books, members, reservations)
  assert.match(html, /&lt;Plainwater&gt;/)
  assert.match(html, /Oskar &amp; Lee/)
  assert.match(html, /2026-12-10/)
  assert.match(html, /Salt &amp; Pepper/)
  assert.match(html, /Priya Raman/)
  assert.match(html, /2026-12-11/)
  const older = html.indexOf('&lt;Plainwater&gt;')
  const newer = html.indexOf('Salt &amp; Pepper')
  assert.ok(older >= 0 && newer > older)
  assert.doesNotMatch(html, /No reservations yet\./)
})
