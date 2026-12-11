// The offline exercises of chapter 12, and the note of the exercise done in Orca.
// Book: Chapter 12, section 12.12
// Run: node --test tests/ch12-solutions.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkSoul } from '../ch12/soul.ts'
import { checkWithScope } from '../solutions/ch12_ex2.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (file: string) => readFileSync(join(CODE_DIR, file), 'utf8')

// region: tests
test('exercise 1: the rewritten soul has all seven rules, and the draft does not', () => {
  assert.ok(checkSoul(read('solutions/ch12_ex1.md')).every((verdict) => verdict.found))
  assert.ok(checkSoul(read('ch12/draft-soul.md')).some((verdict) => !verdict.found))
  const out = spawnSync(process.execPath, ['ch12/soul.ts', 'solutions/ch12_ex1.md'],
    { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(out.status, 0)
})

test('exercise 2: the frozen soul has seven rules of eight, and scope is the gap', () => {
  const verdicts = checkWithScope(read('bot/OtterKeeper/SOUL.md'))
  assert.deepEqual(verdicts.filter((verdict) => !verdict.found).map((verdict) => verdict.rule.id), ['scope'])
  const out = spawnSync(process.execPath, ['solutions/ch12_ex2.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(out.status, 0, out.stderr)
  assert.equal(out.stdout.trim().split('\n').at(-1), '7 of 8 rules found; missing: scope')
})

test('exercise 2: a soul that says what it declines has the scope rule', () => {
  const text = 'Shelf Helper helps with ShelfOtter.\n- I decline questions about anything else.\n'
  assert.equal(checkWithScope(text).at(-1)?.found, true)
})

test('exercise 3 (in Orca): the note names the steps, and says what we did not see', () => {
  // the note solutions/ch12_ex3.md describes work in Orca, so only its text is checked here
  const note = read('solutions/ch12_ex3.md')
  assert.match(note, /\*\*Start from scratch\*\*/)
  assert.match(note, /orca bot list/)
  assert.match(note, /\*\*Ask for approval\*\*/)
  assert.match(note, /We did not see either/)
})
// endregion
