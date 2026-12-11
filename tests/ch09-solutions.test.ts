// The offline exercises of chapter 9, and the note of the exercise done in Orca.
// Book: Chapter 9, section 9.10
// Run: node --test tests/ch09-solutions.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { onlyApi } from '../solutions/ch09_ex1.ts'
import { plan } from '../scripts/team.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const run = (file: string) => spawnSync(process.execPath, [file], { cwd: CODE_DIR, encoding: 'utf8' })

// region: tests
test('exercise 1: the tests task depends on the endpoints task alone', () => {
  const out = run('solutions/ch09_ex1.ts')
  assert.equal(out.status, 0, out.stderr)
  const lines = out.stdout.trimEnd().split('\n')
  assert.equal(lines.length, 9)
  assert.match(lines[3], /--deps '\["<api>"\]'$/)
  assert.equal(lines[1].includes('--deps'), false)
  assert.deepEqual(onlyApi(plan('x'))[0], plan('x')[0])
})

test('exercise 2: the docs brief shares src/pages.ts with home, and routes.ts is still shared', () => {
  const out = run('solutions/ch09_ex2.ts')
  assert.equal(out.status, 0, out.stderr)
  assert.deepEqual(out.stdout.trimEnd().split('\n'), [
    'src/pages.ts  named by docs and home',
    'src/routes.ts  named by api and home',
  ])
})

test('exercise 3 (in Orca): the note names the order of the three mail commands', () => {
  // the note solutions/ch09_ex3.md describes a run in Orca, so only its text is checked here
  const note = readFileSync(join(CODE_DIR, 'solutions/ch09_ex3.md'), 'utf8')
  assert.match(note, /check --run <run id> --peek --types question/)
  assert.match(note, /reply --id <message id>/)
  assert.match(note, /Only after that, run `orca orchestration check/)
  assert.match(note, /node scripts\/team\.ts --live/)
})
// endregion
