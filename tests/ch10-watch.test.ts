// The chapter 10 scripts offline: the spend table of several sessions, and the memory of one project's workspaces.
// Book: Chapter 10, section 10.6
// Run: node --test tests/ch10-watch.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { answersOf, total } from '../scripts/cost.ts'
import { memoryOf, mib } from '../ch10/memory.ts'
import { nameOf, rowOf, tableOf } from '../ch10/spend-table.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (file: string) => readFileSync(join(CODE_DIR, file), 'utf8')
const run = (...args: string[]) => spawnSync(process.execPath, args, { cwd: CODE_DIR, encoding: 'utf8' })

test('a workspace name comes from the session folder, and a replay file is named by its file', () => {
  assert.equal(nameOf('/home/you/.dsh/sessions/20261210-books-orca-watch-a--/f1536bc6/session.v4.jsonl.zstd'), 'watch-a')
  assert.equal(nameOf('replay/parallel-b.jsonl'), 'parallel-b')
})

test('a row holds the tokens of its answers, and the dollars come from total()', () => {
  const text = read('replay/parallel-a.jsonl')
  const row = rowOf('parallel-a', text)
  const sum = total(answersOf(text).answers)
  assert.equal(row.answers, 2)
  assert.deepEqual([row.cacheHit, row.input, row.output], [13440, 11206, 161])
  assert.equal(row.byHour, sum.byHour)
  assert.equal(row.offPeak, sum.offPeak)
})

test('the last line of the table adds up the rows, and the hourly price is never below the all off-peak one', () => {
  const rows = ['a', 'b', 'c', 'd'].map((x) => rowOf(`parallel-${x}`, read(`replay/parallel-${x}.jsonl`)))
  const lines = tableOf(rows)
  assert.equal(lines.length, rows.length + 2)
  const last = lines[lines.length - 1].trim().split(/\s+/)
  assert.equal(last[0], 'total')
  assert.equal(Number(last[1]), rows.reduce((n, row) => n + row.answers, 0))
  for (const row of rows) assert.ok(row.offPeak <= row.byHour)
})

test('the memory of a project lists its workspaces in MiB, and no other project', () => {
  const snapshot = JSON.parse(read('replay/memory-three.json'))
  const memory = memoryOf(snapshot, 'books-orca')
  assert.equal(memory.rows.length, 7)
  const rowOf = (name: string) => memory.rows.find((row) => row.name === name)
  assert.deepEqual([rowOf('watch-e')?.terminals, rowOf('watch-e')?.chats, rowOf('watch-e')?.total], [706, 372, 1078])
  assert.equal(memory.app.total, 1211)
  // each column is rounded on its own, so the parts may differ from the whole by one
  for (const row of memory.rows) assert.ok(Math.abs(row.total - row.terminals - row.chats) <= 1)
  assert.equal(memoryOf(snapshot, 'another-project').rows.length, 0)
  assert.equal(mib(1_048_576 * 3 + 100), 3)
})

test('the scripts run offline: the table has a total line, an unknown project prints a line saying so and exits 0', () => {
  const table = run('ch10/spend-table.ts', 'replay/parallel-a.jsonl', 'replay/parallel-b.jsonl')
  assert.equal(table.status, 0, table.stderr)
  assert.match(table.stdout, /^total /m)
  const memory = run('ch10/memory.ts', 'replay/memory-three.json', 'books-orca')
  assert.equal(memory.status, 0, memory.stderr)
  assert.match(memory.stdout, /watch-d/)
  const none = run('ch10/memory.ts', 'replay/memory-three.json', 'no-such-project')
  assert.equal(none.status, 0, none.stderr)
  assert.equal(none.stdout.trim().split('\n').length, 3)
  assert.match(none.stdout, /no workspace of the project no-such-project/)
})
