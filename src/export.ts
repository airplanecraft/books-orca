// The book list as CSV for a spreadsheet: a header row, then one line per book.
// Book: Chapter 3, section 3.4
// Run: node --test 'tests/*.test.ts'
import type { Book } from './store.ts'

// region: books-csv
/** Every book as CSV, header row first. */
export function booksCsv(books: Book[]): string {
  const rows = books.map((book) => [book.id, book.title, book.author].join(','))
  return ['id,title,author', ...rows].join('\n') + '\n'
}
// endregion
