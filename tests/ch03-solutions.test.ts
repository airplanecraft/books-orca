// Run the offline solutions of chapter 3: the Days out column, and the worktree list.
// Book: Chapter 3, section 3.11
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeJson } from '../src/store.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

test('exercise 1: the reference note names the workspace to make', () => {
  // the note solutions/ch03_ex1.md is read directly, so a reader of this test sees the path
  const note = readFileSync(join(CODE_DIR, 'solutions/ch03_ex1.md'), 'utf8')
  assert.match(note, /loans-csv/)
})

test('exercise 2: a 30-day-old loan shows 30 days out', () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'shelfotter-ch03-'))
  process.env.DATA_DIR = dataDir
  writeJson('books.json', [{ id: 'b3', title: 'The Master and Margarita', author: 'Mikhail Bulgakov' }])
  writeJson('members.json', [{ id: 'm2', name: 'Tomás Herrera' }])
  writeJson('loans.json', [])
  // the solution test seeds its own records; this one only needs the folder
  const env = { ...process.env, DATA_DIR: dataDir }
  delete env.NODE_TEST_CONTEXT
  const run = spawnSync(process.execPath, ['--test', 'solutions/ch03_ex2.test.ts'], { cwd: CODE_DIR, env, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stdout + run.stderr)
  assert.match(run.stdout, /pass 1/)
})

test('exercise 3: the worktree list of this repository, one line per worktree', (t) => {
  // a folder downloaded without its git history is no repository: the program then fails with git's own words
  const inside = spawnSync('git', ['-C', CODE_DIR, 'rev-parse', '--is-inside-work-tree'], { encoding: 'utf8' })
  if (inside.status !== 0) {
    const failed = spawnSync(process.execPath, ['solutions/ch03_ex3.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
    assert.notEqual(failed.status, 0)
    assert.match(failed.stderr, /not a git repository/)
    t.skip('this folder is not a git repository')
    return
  }
  const run = spawnSync(process.execPath, ['solutions/ch03_ex3.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stdout + run.stderr)
  const lines = run.stdout.trim().split('\n')
  assert.ok(lines.length >= 1)
  // the repository this copy of the code lives in: a clone for a reader, a larger repository for the author
  for (const line of lines) assert.ok(existsSync(join(line, 'package.json')), line)
})
