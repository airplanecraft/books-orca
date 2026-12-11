// The offline exercises of chapter 8, and the note of the exercise done in Orca.
// Book: Chapter 8, section 8.11
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isMachineBound, selectors } from '../solutions/ch08_ex2.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const run = (file: string) => spawnSync(process.execPath, [file], { cwd: CODE_DIR, encoding: 'utf8' })

// region: tests
test('exercise 1: the board gains the last question, and a workspace with no agent stays bare', () => {
  const out = run('solutions/ch08_ex1.ts')
  assert.equal(out.status, 0, out.stderr)
  const lines = out.stdout.trimEnd().split('\n')
  assert.equal(lines.length, 2)
  assert.match(lines[0], /^main +main +-$/)
  assert.match(lines[1], /^cli-board +feature\/cli-board +done \(dsh\) +asked: "Reply with the single word OK and nothing else\."$/)
})

test('exercise 2: three selectors per workspace, and only the id is tied to this machine', () => {
  const out = run('solutions/ch08_ex2.ts')
  assert.equal(out.status, 0, out.stderr)
  const lines = out.stdout.trimEnd().split('\n')
  assert.equal(lines.length, 8)
  assert.equal(lines[0], 'main')
  assert.equal(lines[1], '  name:main')
  assert.equal(lines[2], '  branch:main')
  assert.match(lines[3], /^ {2}id:[0-9a-f-]+::~\/books-orca {3}\(this machine only\)$/)
  assert.equal(lines[5], '  name:cli-board')
  assert.equal(lines[6], '  branch:feature/cli-board')
  assert.equal(isMachineBound(selectors({ displayName: 'x', branch: 'refs/heads/y', id: 'r::/p' })[2]), true)
  assert.equal(isMachineBound('name:x'), false)
})

test('exercise 3 (in Orca): the note names the four commands and the one thing to compare', () => {
  // the note solutions/ch08_ex3.md describes a run in Orca, so only its text is checked here
  const note = readFileSync(join(CODE_DIR, 'solutions/ch08_ex3.md'), 'utf8')
  assert.match(note, /orca terminal create --worktree active --title Board/)
  assert.match(note, /orca terminal read --terminal <handle> --screen/)
  assert.match(note, /orca terminal close --terminal <handle>/)
  assert.match(note, /We did not open a `Board` tab by hand/)
})
// endregion
