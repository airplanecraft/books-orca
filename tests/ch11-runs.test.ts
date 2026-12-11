// The run history of an automation as a table, offline, from the recorded history.
// Book: Chapter 11, section 11.5
// Run: node --test tests/ch11-runs.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lateness, runsOf, tableOf } from '../ch11/runs.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const history = readFileSync(join(CODE_DIR, 'replay/automation-runs.json'), 'utf8')
const run = (...args: string[]) => spawnSync(process.execPath, ['ch11/runs.ts', ...args], { cwd: CODE_DIR, encoding: 'utf8' })

test('the history has three runs, newest first', () => {
  assert.deepEqual(runsOf(history).map((entry) => entry.runNumber), [3, 2, 1])
})

test('the table has a header, a line for each run, and a count line', () => {
  const runs = runsOf(history)
  const lines = tableOf(runs)
  assert.equal(lines.length, runs.length + 2)
  assert.equal(lines.at(-1), '3 runs: dispatch_failed 2, skipped_precheck 1')
})

test('a status is printed as Orca stored it, and a skipped run has no workspace', () => {
  const skipped = tableOf(runsOf(history)).find((line) => line.includes('skipped_precheck'))
  assert.ok(skipped)
  assert.match(skipped, /^3 +2026-12-11 00:05:00 +scheduled +3m38s +skipped_precheck +-$/)
})

test('a scheduled run started 3m38s after its time, and a manual one at once', () => {
  const lines = tableOf(runsOf(history))
  assert.match(lines[2], /scheduled +3m38s +dispatch_failed +auto-nightly-tests-run-2-20261210T2356$/)
  assert.match(lines[3], /manual +0m00s +dispatch_failed /)
  assert.equal(lateness(218_373), '3m38s')
  assert.equal(lateness(0), '0m00s')
})

test('a history of one run says run, and an empty one says so', () => {
  const [newest] = runsOf(history)
  assert.equal(tableOf([newest]).at(-1), '1 run: skipped_precheck 1')
  assert.deepEqual(tableOf([]), ['no runs yet'])
})

test('the script prints the table of a file, and says so in one line when the file is missing', () => {
  const ok = run('replay/automation-runs.json')
  assert.equal(ok.status, 0, ok.stderr)
  assert.equal(ok.stdout.trim().split('\n').length, 5)
  const missing = run('replay/no-such-file.json')
  assert.equal(missing.status, 1)
  assert.match(missing.stderr, /^cannot read replay\/no-such-file\.json\n$/)
  assert.equal(run().status, 2)
})
