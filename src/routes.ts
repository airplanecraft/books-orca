// Routes as a table: a method, a path, and the function that answers. src/server.ts asks this table first.
// Book: Chapter 9, section 9.2
// Run: node --test tests/routes.test.ts
import type { IncomingMessage, ServerResponse } from 'node:http'
import { LendingError } from './loans.ts'
import { monthlyReport } from './report.ts'
import { reservationsPage } from './reservations-page.ts'
import { reserve } from './reservations.ts'
import type { Reservation } from './reservations.ts'
import { loadBooks, loadLoans, loadMembers, readJson, writeJson } from './store.ts'

/** What answers one route: the request, the response, the parsed URL, and today. */
export type Answer = (request: IncomingMessage, response: ServerResponse,
  url: URL, today: string) => void | Promise<void>
export interface Route { method: string; path: string; answer: Answer }

/** A JSON answer with a status, written the way src/server.ts writes its own. */
export function json(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  response.end(`${JSON.stringify(body, null, 2)}\n`)
}

/** The JSON body of a POST, read the way src/server.ts reads its own. */
async function readJsonBody(request: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  for await (const chunk of request) chunks.push(chunk as Buffer)
  const text = Buffer.concat(chunks).toString('utf8').trim()
  return text ? JSON.parse(text) as Record<string, unknown> : {}
}

// region: table
/** One row per method and path. A feature adds its rows here. */
export const ROUTES: Route[] = [
  {
    method: 'POST',
    path: '/reservations',
    answer: async (request, response, _url, today) => {
      const body = await readJsonBody(request)
      const bookId = String(body.bookId ?? '').trim()
      const memberId = String(body.memberId ?? '').trim()
      if (!bookId) { json(response, 400, { error: 'missing bookId' }); return }
      if (!memberId) { json(response, 400, { error: 'missing memberId' }); return }
      const reservations = readJson<Reservation[]>('reservations.json', [])
      try {
        const reservation = reserve(loadBooks(), loadLoans(), reservations, bookId, memberId, today)
        writeJson('reservations.json', reservations)
        json(response, 201, reservation)
      } catch (error) {
        if (error instanceof LendingError) { json(response, 409, { error: error.message }); return }
        throw error
      }
    },
  },
  {
    method: 'GET',
    path: '/reservations',
    answer: (_request, response) => {
      const reservations = readJson<Reservation[]>('reservations.json', [])
      json(response, 200, [...reservations].sort((a, b) => a.reservedOn.localeCompare(b.reservedOn)))
    },
  },
  {
    method: 'GET',
    path: '/reports/monthly',
    answer: (_request, response, url, today) => {
      const month = url.searchParams.get('month')
      if (month === null) { json(response, 400, { error: 'missing month' }); return }
      if (!/^\d{4}-\d{2}$/.test(month)) { json(response, 400, { error: 'month must be YYYY-MM' }); return }
      const reservations = readJson<Reservation[]>('reservations.json', [])
      try {
        json(response, 200, monthlyReport(loadBooks(), loadMembers(), loadLoans(), reservations, month, today))
      } catch (error) {
        if (error instanceof RangeError) { json(response, 400, { error: error.message }); return }
        throw error
      }
    },
  },
  {
    method: 'GET',
    path: '/reservations/page',
    answer: (_request, response) => {
      const reservations = readJson<Reservation[]>('reservations.json', [])
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      response.end(reservationsPage(loadBooks(), loadMembers(), reservations))
    },
  },
]
// endregion

// region: routed
/** Answers the request when a row matches and returns true;
 * false lets src/server.ts carry on with its own routes. */
export async function routed(request: IncomingMessage, response: ServerResponse,
  url: URL, today: string, routes: Route[] = ROUTES): Promise<boolean> {
  const route = routes.find((row) =>
    row.method === request.method && row.path === url.pathname)
  if (!route) return false
  await route.answer(request, response, url, today)
  return true
}
// endregion
