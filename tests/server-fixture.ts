// Shared setup for tests/server.test.ts: a server on a free port with two books and one member, and two fetch helpers.
// Book: Chapter 2, section 2.8
// Run: node --test 'tests/*.test.ts'   (imported by tests/server.test.ts, not run on its own)
import { before, after } from 'node:test'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { startServer } from '../src/server.ts'
import { writeJson } from '../src/store.ts'

let port = 0
let close: () => Promise<void> = async () => {}
export const get = async (path: string): Promise<Response> => fetch(`http://127.0.0.1:${port}${path}`)
export const post = async (path: string, body: unknown): Promise<Response> => fetch(`http://127.0.0.1:${port}${path}`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

before(async () => {
  process.env.DATA_DIR = mkdtempSync(join(tmpdir(), 'shelfotter-server-'))
  // no local name file: the home page falls back to ShelfOtter
  process.env.CONFIG_DIR = mkdtempSync(join(tmpdir(), 'shelfotter-server-config-'))
  writeJson('books.json', [{ id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' }, { id: 'b2', title: 'Plainwater', author: 'Anne Carson' }])
  writeJson('members.json', [{ id: 'm1', name: 'Priya Raman' }])
  const started = await startServer()
  port = started.port
  close = started.close
})
after(async () => { await close() })
