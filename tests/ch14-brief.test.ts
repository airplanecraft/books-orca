// The brief check of chapter 14: what a brief must say before a worker gets it.
// Book: Chapter 14, section 14.1
// Run: node --test tests/ch14-brief.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { briefProblems } from '../ch14/brief-check.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (file: string) => readFileSync(join(CODE_DIR, file), 'utf8')
const missing = (text: string) => briefProblems(text).filter((item) => !item.ok).map((item) => item.name)

test('both briefs of the chapter pass every item', () => {
  assert.deepEqual(missing(read('ch14/briefs/core.md')), [])
  assert.deepEqual(missing(read('ch14/briefs/route.md')), [])
})

test('the draft the agent wrote misses the header lines, the size limit, and leaves a choice open', () => {
  assert.deepEqual(missing(read('ch14/draft-brief.md')), [
    'asks for the three header lines',
    'sets a size limit',
    'leaves no choice open',
  ])
})

test('an empty brief misses every item, and a stray ask line does not count as an open choice', () => {
  assert.equal(missing('').length, briefProblems('').length - 1)
  assert.deepEqual(missing('Goal: x\nask the coordinator with orca orchestration ask'), briefProblems('').map((item) => item.name).filter((name) => !/^(has a goal|leaves no choice open)/.test(name)))
})

test('the command prints one line per item and exits 1 when one is missing', () => {
  const good = spawnSync(process.execPath, ['ch14/brief-check.ts', 'ch14/briefs/core.md'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(good.status, 0, good.stderr)
  assert.equal(good.stdout.trimEnd().split('\n').length, briefProblems('').length)
  assert.ok(good.stdout.split('\n').every((line) => line === '' || line.startsWith('ok ')))
  const bad = spawnSync(process.execPath, ['ch14/brief-check.ts', 'ch14/draft-brief.md'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(bad.status, 1)
  assert.equal(bad.stdout.split('\n').filter((line) => line.startsWith('missing')).length, 3)
})
