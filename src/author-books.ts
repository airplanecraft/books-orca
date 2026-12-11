// The books of one author: the author comes in, the matching books come out.
// Book: Chapter 7, section 7.5
// Run: node --test 'tests/*.test.ts'

import type { Book } from './store.ts'

// region: author-books
/** The books whose author matches `author`, trimmed and without regard to case. */
export function booksByAuthor(books: Book[], author: string): Book[] {
  const wanted = author.trim().toLowerCase()
  if (!wanted) return []
  return books.filter((book) => book.author.trim().toLowerCase() === wanted)
}
// endregion
