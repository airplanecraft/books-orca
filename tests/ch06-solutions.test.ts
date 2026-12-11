// The offline exercises of chapter 6, and the note of the exercise done in Orca.
// Book: Chapter 6, section 6.11
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const run = (file: string) => spawnSync(process.execPath, [file], { cwd: CODE_DIR, encoding: 'utf8' })

// region: tests
test('exercise 1: routes at different places of one file merge without a conflict', () => {
  const out = run('solutions/ch06_ex1.ts')
  assert.equal(out.status, 0, out.stderr)
  assert.match(out.stdout, /--- git merge feature\/overdue: exit 0\n--- git merge feature\/export: exit 0/)
  assert.doesNotMatch(out.stdout, /<<<<<<<|>>>>>>>/)
  for (const path of ['/health', '/loans/overdue', '/books', '/members', '/books.csv']) {
    assert.ok(out.stdout.includes(`path === '${path}'`), path)
  }
})

test('exercise 2: the extra rule refuses a staged test.only( and lets an ordinary test through', () => {
  const out = run('solutions/ch06_ex2.ts')
  assert.equal(out.status, 0, out.stderr)
  assert.match(out.stdout, /--- a focused test: exit 1\npre-commit: test\.only\( is staged/)
  assert.match(out.stdout, /--- an ordinary test: exit 0/)
})

test('exercise 3: the note names what the panel and the agent showed', () => {
  // the note solutions/ch06_ex3.md describes a run in Orca, so only its text is checked here
  const note = readFileSync(join(CODE_DIR, 'solutions/ch06_ex3.md'), 'utf8')
  assert.match(note, /Commit blocked/)
  assert.match(note, /Started an AI agent for the commit failure\./)
  assert.match(note, /pre-commit: fix the lines above, stage them again, and commit again/)
})
// endregion
