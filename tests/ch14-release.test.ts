// The pre-release check on this repository, and on the rules it applies.
// Book: Chapter 14, section 14.9
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { filesOf, headerProblem, missingTags, releaseCheck } from '../scripts/release-check.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

// region: rules
test('the three comment lines are checked after a shebang, and each missing one is named', () => {
  const good = ['#!/bin/sh', '# What it does.', '# Book: Chapter 14, section 14.6', '# Run: sh x.sh', 'echo hi'].join('\n')
  assert.equal(headerProblem('x.sh', good), null)
  assert.match(headerProblem('x.sh', '# What it does.\n# Run: sh x.sh'), /second line/)
  assert.match(headerProblem('x.ts', '// What\n// Book: Chapter 1, section 1.2\n// nothing'), /third line/)
  assert.match(headerProblem('x.ts', 'import nothing'), /first line/)
})

test('the tags a repository is missing are named chapter by chapter', () => {
  assert.deepEqual(missingTags(['ch01-end', 'ch02-end'], 3), ['ch03-end'])
  assert.deepEqual(missingTags([], 13).length, 13)
})

test('the walk leaves out the folders a reader never gets', () => {
  const files = filesOf(CODE_DIR)
  assert.ok(files.includes('scripts/release-check.ts'))
  assert.ok(!files.some((file) => file.startsWith('data/') || file.startsWith('node_modules/')))
})
// endregion

test('the check on this repository: the tests pass and no file looks like a key', (t) => {
  // inside the check's own run of the suite this test would start the suite again: it skips itself there
  if (process.env.RELEASE_CHECK_NESTED) {
    t.skip('already inside the release check')
    return
  }
  const lines = releaseCheck(CODE_DIR)
  assert.ok(lines[0].ok, lines[0].found)
  assert.ok(lines[2].ok, lines[2].found)
  assert.ok(lines[3].ok, lines[3].found)
  const run = spawnSync(process.execPath, ['scripts/release-check.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(run.stdout.trim().split('\n').length, 5)
})
