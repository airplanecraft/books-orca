// Routes as a table: a method, a path, and the function that answers. src/server.ts asks this table first.
// Book: Chapter 9, section 9.2
// Run: node --test tests/routes.test.ts
import type { IncomingMessage, ServerResponse } from 'node:http'

/** What answers one route: the request, the response, the parsed URL, and today. */
export type Answer = (request: IncomingMessage, response: ServerResponse,
  url: URL, today: string) => void | Promise<void>
export interface Route { method: string; path: string; answer: Answer }

/** A JSON answer with a status, written the way src/server.ts writes its own. */
export function json(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  response.end(`${JSON.stringify(body, null, 2)}\n`)
}

// region: table
/** One row per method and path. A feature adds its rows here. */
export const ROUTES: Route[] = [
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
