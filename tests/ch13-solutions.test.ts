// Run the offline solutions of chapter 13: the doctor on recorded answers, and the notes of the two that need Orca or a key.
// Book: Chapter 13, section 13.9
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

// region: offline
test('exercise 1: the doctor offline prints the four checks, then the four lines that report', () => {
  const run = spawnSync(process.execPath, ['scripts/doctor.ts', 'replay/doctor.json'], { cwd: CODE_DIR, encoding: 'utf8' })
  const lines = run.stdout.split('\n').filter((line) => /^(ok|FAIL|info) /.test(line))
  assert.equal(lines.length, 8)
  assert.match(lines[0], /ready, 1\.4\.294/)
  assert.match(lines[3], /FAIL\s+orca\.yaml scripts can run/)
  assert.match(lines[5], /main/)
  // the note solutions/ch13_ex1.md is read directly, so a reader of this test sees the path
  assert.match(readFileSync(join(CODE_DIR, 'solutions/ch13_ex1.md'), 'utf8'), /no-such-agent/)
})

test('exercise 2: the note quotes what log-peek printed, and the change asked for', () => {
  // the script needs a machine where Orca has run, so only the note is checked here
  const note = readFileSync(join(CODE_DIR, 'solutions/ch13_ex2.md'), 'utf8')
  for (const part of [/log-peek\.sh/, /grep -c -i warn/, /keys of the last trace line/, /name a key or a token/]) assert.match(note, part)
})
// endregion

test('exercise 3: the note has the four parts of a report, with the agent log', () => {
  // the note solutions/ch13_ex3.md is a piece of writing; its four parts and its log are what is checked
  const note = readFileSync(join(CODE_DIR, 'solutions/ch13_ex3.md'), 'utf8')
  for (const part of [/0\.2\.2-rc\.5/, /wrong-address\.sh/, /HTTP_404/, /~\/\.dsh\/sessions/]) assert.match(note, part)
})
