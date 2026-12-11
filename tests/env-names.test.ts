// The env-names script prints names only, sorted, and never a value.
// Book: Chapter 4, section 4.6
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

/** What the script prints when started with `extra` in its environment. */
const namesSeen = (extra: Record<string, string>): string =>
  spawnSync('sh', ['scripts/env-names.sh'], { cwd: CODE_DIR, encoding: 'utf8', env: { ...process.env, ...extra } }).stdout

// region: test
test('env-names.sh prints sorted names and no values', () => {
  const stdout = namesSeen({ ORCA_BOOK_PROBE: 'a value that must not appear' })
  const lines = stdout.trim().split('\n')
  assert.deepEqual(lines, [...lines].sort())
  assert.ok(lines.includes('ORCA_BOOK_PROBE'))
  assert.ok(lines.includes('PATH'))
  assert.ok(!stdout.includes('='))
  assert.ok(!stdout.includes('a value that must not appear'))
})

test('a value that runs over several lines shows none of its lines', () => {
  // `env` prints such a value as it is, and its second line would pass for a name
  const stdout = namesSeen({ ORCA_BOOK_PROBE: 'first line of a value\nsecond line of the same value' })
  assert.ok(stdout.includes('ORCA_BOOK_PROBE'))
  assert.ok(!stdout.includes('second line'))
})
// endregion
