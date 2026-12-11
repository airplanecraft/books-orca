// The exercises of chapter 15: two that run offline, and the notes of the two that need Orca or a key.
// Book: Chapter 15, section 15.11
// Run: node --test tests/ch15-solutions.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

/** A data folder of its own: three loans still out, two of them late on 2026-12-11, and one returned. */
function dataFolder(): string {
  const dir = mkdtempSync(join(tmpdir(), 'ch15-ex-'))
  const write = (name: string, value: unknown) => writeFileSync(join(dir, name), JSON.stringify(value))
  write('books.json', [
    { id: 'b3', title: 'The Master and Margarita', author: 'Mikhail Bulgakov' },
    { id: 'b7', title: 'The Remains of the Day', author: 'Kazuo Ishiguro' },
    { id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' },
  ])
  write('members.json', [{ id: 'm1', name: 'Priya Raman' }, { id: 'm2', name: 'Tomás Herrera' }])
  write('loans.json', [
    { id: 'loan-1', bookId: 'b3', memberId: 'm2', lentOn: '2026-11-11', returnedOn: null },
    { id: 'loan-2', bookId: 'b7', memberId: 'm1', lentOn: '2026-11-21', returnedOn: null },
    { id: 'loan-3', bookId: 'b1', memberId: 'm1', lentOn: '2026-12-06', returnedOn: null },
    { id: 'loan-4', bookId: 'b1', memberId: 'm2', lentOn: '2026-10-01', returnedOn: '2026-10-09' },
  ])
  return dir
}

function talk(file: string, ...messages: object[]): Array<Record<string, any>> {
  const run = spawnSync(process.execPath, [file], {
    cwd: CODE_DIR,
    input: messages.map((message) => JSON.stringify(message)).join('\n') + '\n',
    env: { ...process.env, DATA_DIR: dataFolder(), SHELF_TODAY: '2026-12-11' },
    encoding: 'utf8',
  })
  assert.equal(run.status, 0, run.stderr)
  return run.stdout.split('\n').filter((line) => line.trim()).map((line) => JSON.parse(line))
}

const initialize = { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {} } }
const call = (id: number, name: string) => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: {} } })

// region: tests
test('exercise 1: tools/list names two tools, and the new one lists every loan still out', () => {
  const replies = talk('solutions/ch15_ex1.ts', initialize, { jsonrpc: '2.0', id: 2, method: 'tools/list' }, call(3, 'loans_out'), call(4, 'overdue'))
  assert.deepEqual(replies[1].result.tools.map((tool: { name: string }) => tool.name), ['overdue', 'loans_out'])
  const out = replies[2].result.content[0].text.split('\n').map((line: string) => JSON.parse(line))
  assert.deepEqual(out.map((loan: { loan: string }) => loan.loan), ['loan-1', 'loan-2', 'loan-3'])
  assert.equal(replies[3].result.content[0].text.split('\n').length, 2)
})

test('exercise 2: the proxy prints one line for the one request, and the total after Ctrl-C', () => {
  const run = spawnSync(process.execPath, ['solutions/ch15_ex2.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  assert.deepEqual(run.stdout.trimEnd().split('\n'), [
    '1 POST /v1/messages model=practice in=11 cached=0 out=3 cache_control=1',
    'requests: 1',
  ])
}, { timeout: 20_000 })

test('exercise 3 (needs Orca): the note names the script and the two answers', () => {
  const note = readFileSync(join(CODE_DIR, 'solutions/ch15_ex3.md'), 'utf8')
  assert.match(note, /sh ch15\/plugin-look\.sh/)
  assert.match(note, /Content only: loads without approval/)
  assert.match(note, /needs --approve/)
})

test('exercise 4 (needs a key): the note names the overlay and the tool the model should call', () => {
  const note = readFileSync(join(CODE_DIR, 'solutions/ch15_ex4.md'), 'utf8')
  assert.match(note, /--patch ch15\/mcp\.cordis\.yml/)
  assert.match(note, /mcp__shelf__overdue/)
})
// endregion
