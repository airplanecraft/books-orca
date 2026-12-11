// The register as an HTTP server: a home page of overdue loans and five JSON endpoints, no framework.
// Book: Chapter 2, section 2.8
// Run: node src/server.ts   (PORT optional, 3000 by default; DATA_DIR optional, data/ by default)
import { createServer } from 'node:http'
import type { IncomingMessage, Server, ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { booksByAuthor } from './author-books.ts'
import { todayIso } from './dates.ts'
import { booksCsv } from './export.ts'
import { fines } from './fines.ts'
import { homePage } from './pages.ts'
import { LendingError, LOAN_DAYS, lend, overdue, returnBook } from './loans.ts'
import { routed } from './routes.ts'
import { loadBooks, loadLoans, loadMembers, saveLoans } from './store.ts'
const json = (response: ServerResponse, status: number, body: unknown): void => {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  response.end(`${JSON.stringify(body, null, 2)}\n`)
}
async function readBody(request: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  for await (const chunk of request) chunks.push(chunk as Buffer)
  const text = Buffer.concat(chunks).toString('utf8').trim()
  return text ? JSON.parse(text) as Record<string, unknown> : {}
}
/** One request: the page, the health check, the lists, a loan made or returned, or a 404. Errors from the loan functions become 409s. */
export async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const url = new URL(request.url ?? '/', 'http://localhost')
  const today = todayIso()
  try {
    if (await routed(request, response, url, today)) return
    if (request.method === 'GET' && url.pathname === '/') {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      response.end(homePage(loadBooks(), loadMembers(), loadLoans(), today))
      return
    }
    // region: health
    if (request.method === 'GET' && url.pathname === '/health') {
      json(response, 200, { status: 'ok' })
      return
    }
    // endregion
    // region: overdue
    if (request.method === 'GET' && url.pathname === '/loans/overdue') {
      const days = Number(url.searchParams.get('days') ?? LOAN_DAYS)
      json(response, 200, overdue(loadLoans(), today, days))
      return
    }
    // endregion
    // region: fines
    if (request.method === 'GET' && url.pathname === '/loans/fines') {
      json(response, 200, fines(loadLoans(), today))
      return
    }
    // endregion
    // region: export
    if (request.method === 'GET' && url.pathname === '/books.csv') {
      response.writeHead(200, { 'content-type': 'text/csv; charset=utf-8' })
      response.end(booksCsv(loadBooks()))
      return
    }
    // endregion
    // region: author-books
    if (request.method === 'GET' && url.pathname === '/books/search') {
      const author = url.searchParams.get('author')
      if (author === null || author.trim() === '') {
        json(response, 400, { error: 'missing author' })
        return
      }
      json(response, 200, booksByAuthor(loadBooks(), author))
      return
    }
    // endregion
    // region: lists
    if (request.method === 'GET' && (url.pathname === '/books' || url.pathname === '/loans' || url.pathname === '/members')) {
      const table = url.pathname.slice(1)
      const rows = table === 'books' ? loadBooks() : table === 'loans' ? loadLoans() : loadMembers()
      json(response, 200, rows)
      return
    }
    // endregion
    if (request.method === 'POST' && url.pathname === '/loans') {
      const body = await readBody(request)
      const loans = loadLoans()
      const loan = lend(loadBooks(), loans, String(body.bookId), String(body.memberId), today)
      saveLoans(loans)
      json(response, 201, loan)
      return
    }
    if (request.method === 'POST' && url.pathname === '/returns') {
      const body = await readBody(request)
      const loans = loadLoans()
      const loan = returnBook(loans, String(body.loanId), today)
      saveLoans(loans)
      json(response, 200, loan)
      return
    }
    json(response, 404, { error: `no route for ${request.method} ${url.pathname}` })
  } catch (error) {
    if (error instanceof LendingError) { json(response, 409, { error: error.message }); return }
    throw error
  }
}
/** A server on a port of the operating system's choosing, or on `port` when the starter names one. */
export function startServer(port = 0): Promise<{ server: Server; port: number; close: () => Promise<void> }> {
  const server = createServer(handle)
  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(port, '127.0.0.1', () => {
      const address = server.address()
      if (!address || typeof address === 'string') return reject(new Error('the server got no port'))
      resolve({ server, port: address.port, close: () => new Promise<void>((done) => server.close(() => done())) })
    })
  })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { port } = await startServer(Number(process.env.PORT ?? 3000))
  console.log(`ShelfOtter listens on http://127.0.0.1:${port}`)
}
