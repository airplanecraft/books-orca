// Run the offline solutions of chapter 4: the count a script prints, and the notes of the two exercises that need a key.
// Book: Chapter 4, section 4.10
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

// region: offline
test('exercise 2: the script prints no value, and the note says how it was counted', () => {
  // grep -c prints the count and exits 1 when the count is 0
  const run = spawnSync('sh', ['-c', "sh scripts/env-names.sh | grep -c ="], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(run.status, 1, run.stdout + run.stderr)
  assert.equal(run.stdout.trim(), '0')
  // the note solutions/ch04_ex2.md is read directly, so a reader of this test sees the path
  const note = readFileSync(join(CODE_DIR, 'solutions/ch04_ex2.md'), 'utf8')
  assert.match(note, /grep -c '\^ORCA_'/)
  assert.match(note, /grep -c =/)
})
// endregion

test('exercise 1: the note quotes the refusal of read-only mode', () => {
  // the note solutions/ch04_ex1.md needs dsh and a key, so only its text is checked here
  const note = readFileSync(join(CODE_DIR, 'solutions/ch04_ex1.md'), 'utf8')
  assert.match(note, /file access denied under read-only mode/)
})

test('exercise 3: the note names the card and its two answers', () => {
  // the note solutions/ch04_ex3.md is done in Orca, so only its text is checked here
  const note = readFileSync(join(CODE_DIR, 'solutions/ch04_ex3.md'), 'utf8')
  assert.match(note, /Reject/)
  assert.match(note, /Allow once/)
  assert.match(note, /Permission requested/)
})
