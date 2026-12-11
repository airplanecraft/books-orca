// Write the register's starting records: ten books, four members, six loans, two of them overdue.
// Book: Chapter 3, section 3.3
// Run: node scripts/seed.mjs   (plain JavaScript, so any Node the setup shell finds can run it)
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

// region: seed
const DAY = 24 * 60 * 60 * 1000
const today = new Date().toISOString().slice(0, 10)
const addDays = (iso, days) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10)
const dir = resolve(process.env.DATA_DIR ?? 'data')
const write = (name, value) => {
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, name), `${JSON.stringify(value, null, 2)}\n`)
}
write('books.json', [
  { id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' },
  { id: 'b2', title: 'Plainwater', author: 'Anne Carson' },
  { id: 'b3', title: 'The Master and Margarita', author: 'Mikhail Bulgakov' },
  { id: 'b4', title: 'Invisible Cities', author: 'Italo Calvino' },
  { id: 'b5', title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin' },
  { id: 'b6', title: 'Pilgrim at Tinker Creek', author: 'Annie Dillard' },
  { id: 'b7', title: 'The Remains of the Day', author: 'Kazuo Ishiguro' },
  { id: 'b8', title: 'Wiseguy', author: 'Nicholas Pileggi' },
  { id: 'b9', title: 'Beloved', author: 'Toni Morrison' },
  { id: 'b10', title: 'A Brief History of Time', author: 'Stephen Hawking' },
])
write('members.json', [
  { id: 'm1', name: 'Priya Raman' },
  { id: 'm2', name: 'Tomás Herrera' },
  { id: 'm3', name: 'Lena Fischer' },
  { id: 'm4', name: 'Abebe Tesfaye' },
])
// Two loans are late (30 and 20 days old), two are out but not due, two came back.
write('loans.json', [
  { id: 'loan-1', bookId: 'b3', memberId: 'm2', lentOn: addDays(today, -30), returnedOn: null },
  { id: 'loan-2', bookId: 'b7', memberId: 'm1', lentOn: addDays(today, -20), returnedOn: null },
  { id: 'loan-3', bookId: 'b1', memberId: 'm3', lentOn: addDays(today, -5), returnedOn: null },
  { id: 'loan-4', bookId: 'b9', memberId: 'm4', lentOn: addDays(today, -2), returnedOn: null },
  { id: 'loan-5', bookId: 'b2', memberId: 'm1', lentOn: addDays(today, -40), returnedOn: addDays(today, -33) },
  { id: 'loan-6', bookId: 'b5', memberId: 'm2', lentOn: addDays(today, -25), returnedOn: addDays(today, -10) },
])
console.log(`wrote 10 books, 4 members, 6 loans to ${dir} (today ${today})`)
// endregion
