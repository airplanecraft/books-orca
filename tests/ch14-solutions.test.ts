// The offline exercises of chapter 14, and the note of the one done in Orca.
// Book: Chapter 14, section 14.11
// Run: node --test tests/ch14-solutions.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { briefProblems } from '../ch14/brief-check.ts'
import { mend } from '../solutions/ch14_ex1.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const run = (file: string) => spawnSync(process.execPath, [file], { cwd: CODE_DIR, encoding: 'utf8' })

// region: tests
test('exercise 1: the mended draft passes every item, and the original misses three', () => {
  const draft = readFileSync(join(CODE_DIR, 'ch14/draft-brief.md'), 'utf8')
  assert.equal(briefProblems(draft).filter((item) => !item.ok).length, 3)
  assert.ok(briefProblems(mend(draft)).every((item) => item.ok))
  const out = run('solutions/ch14_ex1.ts')
  assert.equal(out.status, 0, out.stderr)
  assert.deepEqual(out.stdout.trimEnd().split('\n'), [
    'draft: 3 missing: asks for the three header lines, sets a size limit, leaves no choice open',
    'mended: 0 missing',
  ])
})

test('exercise 2: a CSV brief that edits src/routes.ts clashes with the route brief, and nothing else', () => {
  const out = run('solutions/ch14_ex2.ts')
  assert.equal(out.status, 0, out.stderr)
  assert.deepEqual(out.stdout.trimEnd().split('\n'), ['src/routes.ts  named by csv and route'])
})

test('exercise 3 (in Orca): the note starts from ch14-end and names the steps of the run book', () => {
  // the note solutions/ch14_ex3.md describes a run in Orca, so only its text is checked here
  const note = readFileSync(join(CODE_DIR, 'solutions/ch14_ex3.md'), 'utf8')
  const book = readFileSync(join(CODE_DIR, 'docs/runbook.md'), 'utf8')
  assert.match(note, /git switch -c ch14-csv-start ch14-end/)
  assert.match(note, /docs\/runbook\.md/)
  assert.match(note, /did not run/)
  for (const command of ['brief-check.ts', 'brief-overlap.ts', 'review.ts', 'merge-plan.ts', 'release-check.ts']) assert.match(book, new RegExp(command.replace('.', '\\.')))
})
// endregion
