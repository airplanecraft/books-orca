// Two rules added in chapter 5, through real requests: the fines of a late return, and the limit on books out.
// Book: Chapter 5, section 5.3
// Run: node --test 'tests/*.test.ts'
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { addDays, todayIso } from '../src/dates.ts'
import { startServer } from '../src/server.ts'
import { writeJson } from '../src/store.ts'

let port = 0
let close: () => Promise<void> = async () => {}
const get = async (path: string): Promise<Response> => fetch(`http://127.0.0.1:${port}${path}`)
const post = async (path: string, body: unknown): Promise<Response> => fetch(`http://127.0.0.1:${port}${path}`, {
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
