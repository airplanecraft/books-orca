// Run the offline solutions of chapter 1: a third worktree, and appends that lose nothing.
// Book: Chapter 1, section 1.9
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

test('exercise 2: three worktrees on top of the main checkout', () => {
  const run = spawnSync(process.execPath, ['solutions/ch01_ex1.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stdout + run.stderr)
  assert.equal(run.stdout.trim().split('\n').length, 4)
  assert.match(run.stdout, /\[feature\/home-column\]/)
})

test('exercise 3: appending keeps every line even in one folder', () => {
  const run = spawnSync(process.execPath, ['solutions/ch01_ex2.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stdout + run.stderr)
  assert.match(run.stdout, /one folder, 10 appends: 10 lines kept/)
})

test('exercise 1: the note explains why the count stands still', () => {
  // the note solutions/ch01_ex3.md is read directly, so a reader of this test sees the path
  const file = join(CODE_DIR, 'solutions/ch01_ex3.md')
  assert.ok(existsSync(file))
  assert.match(readFileSync(file, 'utf8'), /5 lines kept/)
})
