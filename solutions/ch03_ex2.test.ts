// Exercise 2 of chapter 3: the Days out column counts the days since the loan was made.
// Book: Chapter 3, section 3.11
// Run: node --test solutions/ch03_ex2.test.ts   (set DATA_DIR to a scratch folder: it writes its own records there)
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { addDays, todayIso } from '../src/dates.ts'
import { startServer } from '../src/server.ts'
import { writeJson } from '../src/store.ts'

// region: ex2
let port = 0
let close: () => Promise<void> = async () => {}
before(async () => { const started = await startServer(); port = started.port; close = started.close })
after(async () => { await close() })

test('a loan made 30 days ago shows 30 in its Days out cell', async () => {
  const today = todayIso()
  writeJson('books.json', [{ id: 'b3', title: 'The Master and Margarita', author: 'Mikhail Bulgakov' }])
  writeJson('members.json', [{ id: 'm2', name: 'Tomás Herrera' }])
  writeJson('loans.json', [{ id: 'loan-30', bookId: 'b3', memberId: 'm2', lentOn: addDays(today, -30), returnedOn: null }])
  const html = await (await fetch(`http://127.0.0.1:${port}/`)).text()
  const row = html.split('\n').find((line) => line.includes('The Master and Margarita')) ?? ''
  assert.match(row, /<td>30<\/td><\/tr>/)
})
// endregion
