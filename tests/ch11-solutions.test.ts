// The offline exercises of chapter 11, and the note of the exercise done in Orca.
// Book: Chapter 11, section 11.10
// Run: node --test tests/ch11-solutions.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runsOf } from '../ch11/runs.ts'
import { withoutWorkspace } from '../solutions/ch11_ex2.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (file: string) => readFileSync(join(CODE_DIR, file), 'utf8')
const holidays = (day: string) =>
  spawnSync('sh', ['solutions/ch11_ex1.sh', day], { cwd: CODE_DIR, encoding: 'utf8' })

// region: tests
test('exercise 1: a day on the list is skipped, and every other day is left to weekday.sh', () => {
  const christmas = holidays('2026-12-25')
  assert.equal(christmas.status, 1)
  assert.equal(christmas.stdout.trim(), '2026-12-25 is a holiday: skip')
  assert.deepEqual([holidays('2026-12-24').status, holidays('2026-12-24').stdout.trim()],
    [0, '2026-12-24 is a Thursday: run'])
  assert.equal(holidays('2026-12-26').stdout.trim(), '2026-12-26 is a Saturday: skip')
  assert.equal(holidays('not a day').status, 2)
})

test('exercise 2: one of the three recorded runs opened no workspace, and it is run 3', () => {
  const skipped = withoutWorkspace(runsOf(read('replay/automation-runs.json')))
  assert.deepEqual(skipped.map((run) => [run.runNumber, run.status]), [[3, 'skipped_precheck']])
  const out = spawnSync(process.execPath, ['solutions/ch11_ex2.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(out.status, 0, out.stderr)
  assert.equal(out.stdout, 'run 3: skipped_precheck, scheduled, 2026-12-11 00:05:00 UTC\n1 of 3 runs opened no workspace\n')
})

test('exercise 3 (in Orca): the note names the commands, and says what we did not see', () => {
  // the note solutions/ch11_ex3.md describes a run in Orca, so only its text is checked here
  const note = read('solutions/ch11_ex3.md')
  assert.match(note, /orca automations create --name "Try it"/)
  assert.match(note, /--disabled/)
  assert.match(note, /orca automations run <id>/)
  assert.match(note, /orca automations remove <id>/)
  assert.match(note, /We did not see this/)
})
// endregion
