// The route table on its own: no row matches, one row answers, and the JSON helper's status and header.
// Book: Chapter 9, section 9.2
// Run: node --test tests/routes.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { json, ROUTES, routed } from '../src/routes.ts'
import type { Route } from '../src/routes.ts'

/** A stand-in for the response: it keeps what was written instead of sending it. */
function fakeResponse() {
  const sent = { status: 0, headers: {} as Record<string, string>, body: '' }
  const response = {
    writeHead(status: number, headers: Record<string, string>) { sent.status = status; sent.headers = headers },
    end(body: string) { sent.body = body },
  } as unknown as ServerResponse
  return { response, sent }
}
const request = (method: string) => ({ method }) as IncomingMessage

test('the table holds complete rows, and nothing matches an unknown path', async () => {
  assert.ok(ROUTES.every((row) => row.method !== '' && row.path.startsWith('/')))
  const { response, sent } = fakeResponse()
  assert.equal(await routed(request('GET'), response, new URL('http://localhost/anything'), '2026-12-11'), false)
  assert.equal(sent.status, 0)
})

test('a matching row answers, with the URL and the date it was given', async () => {
  const seen: string[] = []
  const rows: Route[] = [{ method: 'GET', path: '/ping', answer: (_req, res, url, today) => {
    seen.push(`${url.pathname} ${today}`)
    json(res, 200, { pong: true })
  } }]
  const { response, sent } = fakeResponse()
  assert.equal(await routed(request('GET'), response, new URL('http://localhost/ping'), '2026-12-11', rows), true)
  assert.deepEqual(seen, ['/ping 2026-12-11'])
  assert.equal(sent.status, 200)
  assert.match(sent.headers['content-type'] ?? '', /application\/json/)
  assert.deepEqual(JSON.parse(sent.body), { pong: true })
})

test('the method has to match as well as the path', async () => {
  const rows: Route[] = [{ method: 'POST', path: '/ping', answer: () => { throw new Error('not this one') } }]
  const { response } = fakeResponse()
  assert.equal(await routed(request('GET'), response, new URL('http://localhost/ping'), '2026-12-11', rows), false)
})
