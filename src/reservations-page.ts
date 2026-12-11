// Who is waiting for which book, as plain HTML the worktree browser can show.
// Book: Chapter 9, section 9.5
// Run: node src/server.ts (then open /reservations/page)
import type { Book, Member } from './store.ts'

export interface Reservation { id: string; bookId: string; memberId: string; reservedOn: string }

const escapeHtml = (text: string): string => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/** The reservations page: every reservation oldest first, with the book's title and the member's name. */
export function reservationsPage(books: Book[], members: Member[], reservations: Reservation[]): string {
  const ordered = [...reservations].sort((a, b) =>
    a.reservedOn.localeCompare(b.reservedOn) || a.id.localeCompare(b.id))
  const rows = ordered.map((reservation) => {
    const book = books.find((item) => item.id === reservation.bookId)
    const member = members.find((item) => item.id === reservation.memberId)
    return `<tr><td>${escapeHtml(book?.title ?? reservation.bookId)}</td>` +
      `<td>${escapeHtml(member?.name ?? reservation.memberId)}</td>` +
      `<td>${escapeHtml(reservation.reservedOn)}</td></tr>`
  })
  const table = ordered.length === 0
    ? '<p>No reservations yet.</p>'
    : '<table><thead><tr><th>Title</th><th>Member</th><th>Reserved on</th></tr></thead>\n' +
      `<tbody>${rows.join('\n')}</tbody></table>`
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Reservations</title>
<style>body{font-family:system-ui,sans-serif;margin:2rem}table{border-collapse:collapse}td,th{padding:.3rem .8rem;border-bottom:1px solid #ccc}h1{font-size:1.4rem}</style>
</head><body>
<h1>Reservations</h1>
<p><a href="/">Back to the home page</a></p>
${table}
</body></html>`
}
