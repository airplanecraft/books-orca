// The one page of the register: what is overdue right now, as plain HTML the worktree browser can show.
// Book: Chapter 2, section 2.6
// Run: node src/server.ts (then open the address it prints)
import { daysBetween, addDays } from './dates.ts'
import { LOAN_DAYS, overdue } from './loans.ts'
import { loadLibraryName } from './store.ts'
import type { Book, Loan, Member } from './store.ts'

const escapeHtml = (text: string): string => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/** The head of the table, with its last column: how many days each loan has been out. */
// region: days-out-header
const tableHead = '<table><thead><tr><th>Title</th><th>Author</th><th>Borrower</th><th>Due</th><th>Days late</th><th>Days out</th></tr></thead>'
// endregion

/** The home page: every overdue loan with the book, the borrower, and how many days late it is. */
export function homePage(books: Book[], members: Member[], loans: Loan[], today: string): string {
  const name = loadLibraryName()
  const late = overdue(loans, today)
  const rows = late.map((loan) => {
    const book = books.find((item) => item.id === loan.bookId)
    const member = members.find((item) => item.id === loan.memberId)
    const due = addDays(loan.lentOn, LOAN_DAYS)
    return `<tr><td>${escapeHtml(book?.title ?? loan.bookId)}</td><td>${escapeHtml(book?.author ?? '')}</td>` +
      `<td>${escapeHtml(member?.name ?? loan.memberId)}</td><td>${due}</td><td>${daysBetween(due, today)}</td>` +
      // region: days-out-row
      `<td>${daysBetween(loan.lentOn, today)}</td></tr>`
      // endregion
  })
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(name)}</title>
<style>body{font-family:system-ui,sans-serif;margin:2rem}table{border-collapse:collapse}td,th{padding:.3rem .8rem;border-bottom:1px solid #ccc}h1{font-size:1.4rem}</style>
</head><body>
<h1>${escapeHtml(name)} · overdue right now</h1>
<nav><a href="/reservations/page">Reservations</a></nav>
<p>${late.length} loan(s) out past ${LOAN_DAYS} days, on ${today}.</p>
${tableHead}
<tbody>${rows.join('\n')}</tbody></table>
</body></html>`
}
