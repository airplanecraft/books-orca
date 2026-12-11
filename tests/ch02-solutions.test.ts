// Run the offline solutions of chapter 2: the 409 for an unknown book, and the empty data folder.
// Book: Chapter 2, section 2.14
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeJson } from '../src/store.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

/** A port nothing is listening on, for the server the third exercise starts. */
const freePort = (): Promise<number> => new Promise((resolve) => {
  const probe = createServer()
  probe.listen(0, '127.0.0.1', () => {
    const { port } = probe.address() as { port: number }
    probe.close(() => resolve(port))
  })
})

test('exercise 2: the solution test passes against seeded records', () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'shelfotter-ex2-'))
  process.env.DATA_DIR = dataDir
  writeJson('books.json', [{ id: 'b1', title: 'A', author: 'X' }])
  writeJson('members.json', [{ id: 'm1', name: 'Priya' }])
  writeJson('loans.json', [])
  // Inside a test run, Node hands its children a NODE_TEST_CONTEXT variable that makes a nested `--test` report to the
  // parent instead of printing; the solution test must print, so the variable is dropped.
  const env = { ...process.env, DATA_DIR: dataDir }
  delete env.NODE_TEST_CONTEXT
  const run = spawnSync(process.execPath, ['--test', 'solutions/ch02_ex2.test.ts'], { cwd: CODE_DIR, env, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stdout + run.stderr)
  assert.match(run.stdout, /ℹ pass 1/)
})

test('exercise 3: an empty data folder gives an empty home page and an empty list', async () => {
  const port = await freePort()
  const run = spawnSync(process.execPath, ['solutions/ch02_ex3.ts'], { cwd: CODE_DIR, env: { ...process.env, PORT: String(port) }, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stdout + run.stderr)
  assert.match(run.stdout, /0 loan\(s\) out past 14 days/)
  assert.match(run.stdout, /rows in the table: 0/)
  assert.match(run.stdout, /\/books answered \[\]/)
})

// Exercise 1 (solutions/ch02_ex1.md) is done in Orca with a key and has no offline solution; the file states what the reader should see.
test('exercise 1: the reference note for the Orca exercise exists', async () => {
  const { existsSync, readFileSync } = await import('node:fs')
  const file = join(CODE_DIR, 'solutions', 'ch02_ex1.md')
  assert.ok(existsSync(file))
  assert.match(readFileSync(file, 'utf8'), /late returns/)
})
