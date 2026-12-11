// The soul checker of chapter 12, offline, on the frozen soul and on a weak draft.
// Book: Chapter 12, section 12.3
// Run: node --test tests/ch12-soul.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RULES, checkSoul, reportOf } from '../ch12/soul.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (file: string) => readFileSync(join(CODE_DIR, file), 'utf8')
const run = (...args: string[]) =>
  spawnSync(process.execPath, ['ch12/soul.ts', ...args], { cwd: CODE_DIR, encoding: 'utf8' })

test('there are seven rules, each with an id and a reason', () => {
  assert.equal(RULES.length, 7)
  for (const rule of RULES) assert.ok(rule.id && rule.why)
})

test('the frozen soul of Otter Keeper has every rule', () => {
  const verdicts = checkSoul(read('bot/OtterKeeper/SOUL.md'))
  assert.deepEqual(verdicts.filter((verdict) => !verdict.found), [])
  assert.equal(reportOf(verdicts).at(-1), '7 of 7 rules found')
})

test('the draft soul has two rules, and the missing ones are named in order', () => {
  const lines = reportOf(checkSoul(read('ch12/draft-soul.md')))
  assert.equal(lines.at(-1),
    '2 of 7 rules found; missing: agent, workspace, asks, no-ship, no-secrets')
})

test('an empty text has none of the rules', () => {
  assert.equal(checkSoul('').filter((verdict) => verdict.found).length, 0)
})

test('a line that mentions committing without forbidding it does not count', () => {
  const text = 'Shelf Helper looks after a register.\n- A worker may commit.\n'
  const noShip = checkSoul(text).find((verdict) => verdict.rule.id === 'no-ship')
  assert.equal(noShip?.found, false)
})

test('the command exits 0 when all rules are found and 1 when one is missing', () => {
  assert.equal(run('bot/OtterKeeper/SOUL.md').status, 0)
  const weak = run('ch12/draft-soul.md')
  assert.equal(weak.status, 1)
  assert.match(weak.stdout, /^missing {2}agent /m)
})

test('a missing file or no argument is a usage message, not a stack trace', () => {
  assert.equal(run().status, 2)
  const gone = run('no-such-file.md')
  assert.equal(gone.status, 1)
  assert.equal(gone.stderr.trim(), 'cannot read no-such-file.md')
})
