// The HTTP server through real requests: the home page, the lists, making and returning a loan, and a 404.
// Book: Chapter 2, section 2.8
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays, todayIso } from '../src/dates.ts'
import { writeJson } from '../src/store.ts'
import { get, post } from './server-fixture.ts'

test('the home page is HTML and says how many loans are overdue', async () => {
  const response = await get('/')
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type') ?? '', /text\/html/)
  const html = await response.text()
  assert.match(html, /ShelfOtter/)
  assert.match(html, /0 loan\(s\) out past 14 days/)
  assert.doesNotMatch(html, /region:/) // a marker of the book's listings must not reach the page (chapter 5)
})

test('the books list is JSON', async () => {
  const response = await get('/books')
  assert.equal(response.status, 200)
  assert.deepEqual((await response.json() as Array<{ id: string }>).map((book) => book.id), ['b1', 'b2'])
})

// region: export-test
test('the books list as CSV has a header row and one line per book', async () => {
  const response = await get('/books.csv')
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type') ?? '', /text\/csv/)
  assert.equal(await response.text(), [
    'id,title,author',
    'b1,The Shipping News,Annie Proulx',
    'b2,Plainwater,Anne Carson',
    '',
  ].join('\n'))
})
// endregion

test('a loan is made with a POST and shows up in the list', async () => {
  const made = await post('/loans', { bookId: 'b1', memberId: 'm1' })
  assert.equal(made.status, 201)
  const list = await get('/loans')
  assert.equal((await list.json() as unknown[]).length, 1)
})

test('the same book cannot be lent twice: 409 with the reason', async () => {
  const again = await post('/loans', { bookId: 'b1', memberId: 'm1' })
  assert.equal(again.status, 409)
  assert.match(((await again.json()) as { error: string }).error, /is out/)
})

test('a loan comes back with a POST to /returns', async () => {
  const returned = await post('/returns', { loanId: 'loan-1' })
  assert.equal(returned.status, 200)
  assert.notEqual(((await returned.json()) as { returnedOn: string | null }).returnedOn, null)
})

test('an unknown route is a 404 that names the route', async () => {
  const response = await get('/nowhere')
  assert.equal(response.status, 404)
  assert.match(((await response.json()) as { error: string }).error, /no route for GET \/nowhere/)
})
