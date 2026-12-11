// Books by one author: a match, no match, and a value with other capitals and surrounding spaces.
// Book: Chapter 7, section 7.5
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { booksByAuthor } from '../src/author-books.ts'
import type { Book } from '../src/store.ts'

const BOOKS: Book[] = [
  { id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' },
  { id: 'b2', title: 'Plainwater', author: 'Anne Carson' },
  { id: 'b3', title: 'Postcards', author: 'Annie Proulx' },
]

test('the books of an author come back', () => {
  assert.deepEqual(booksByAuthor(BOOKS, 'Annie Proulx').map((book) => book.id), ['b1', 'b3'])
})

test('an author with no books gives an empty list', () => {
  assert.deepEqual(booksByAuthor(BOOKS, 'Ursula K. Le Guin'), [])
})

test('the author matches with other capitals and surrounding spaces', () => {
  assert.deepEqual(booksByAuthor(BOOKS, '  annie proulx  ').map((book) => book.id), ['b1', 'b3'])
})
