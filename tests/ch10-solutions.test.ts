// The offline exercises of chapter 10, and the note of the exercise done in Orca.
// Book: Chapter 10, section 10.12
// Run: node --test tests/ch10-solutions.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { recordedAndMoved } from '../solutions/ch10_ex1.ts'
import { against } from '../solutions/ch10_ex2.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const run = (file: string) => spawnSync(process.execPath, [file], { cwd: CODE_DIR, encoding: 'utf8' })

// region: tests
test('exercise 1: the same answers at Wednesday 02:00 UTC cost twice what they cost off-peak', () => {
  const text = readFileSync(join(CODE_DIR, 'replay/session-events.jsonl'), 'utf8')
  const { recorded, moved } = recordedAndMoved(text, '2026-12-09T02:00:00Z')
  assert.ok(Math.abs(moved - 2 * recorded) < 1e-12)
  const out = run('solutions/ch10_ex1.ts')
  assert.equal(out.status, 0, out.stderr)
  assert.match(out.stdout, /US\$0\.0016\n.*US\$0\.0033\n$/)
})

test('exercise 2: watch-e is the largest of the three, and together they hold 2.5 times Orca itself', () => {
  const snapshot = JSON.parse(readFileSync(join(CODE_DIR, 'replay/memory-three.json'), 'utf8'))
  const { largest, sum, times } = against(snapshot, 'books-orca', ['watch-d', 'watch-e', 'watch-f'])
  assert.deepEqual([largest.name, largest.total, sum], ['watch-e', 1078, 3011])
  assert.equal(times.toFixed(1), '2.5')
  const out = run('solutions/ch10_ex2.ts')
  assert.equal(out.status, 0, out.stderr)
  assert.match(out.stdout, /^largest: watch-e, 1078 MiB \(terminals 706, chats 372\)\nthe three together: 3011 MiB, 2\.5 times Orca itself\n$/)
})

test('exercise 3 (in Orca): the note names the clock command, the quit to use, and what to write down', () => {
  // the note solutions/ch10_ex3.md describes a run in Orca, so only its text is checked here
  const note = readFileSync(join(CODE_DIR, 'solutions/ch10_ex3.md'), 'utf8')
  assert.match(note, /orca terminal create --worktree name:<workspace> --title clock --keep-open --command/)
  assert.match(note, /Do not use \*\*Quit Completely\*\*/)
  assert.match(note, /orca open/)
  assert.match(note, /We did not run it/)
})
// endregion
