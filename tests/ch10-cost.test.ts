// The cost of one recorded session: the price by the hour, and the sums over the answers.
// Book: Chapter 10, section 10.5
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { answersOf, costOf, isPeak, total } from '../scripts/cost.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const text = readFileSync(join(CODE_DIR, 'replay/session-events.jsonl'), 'utf8')

// region: price
test('peak hours are the two morning windows of UTC on weekdays', () => {
  assert.equal(isPeak(new Date('2026-12-10T01:00:00Z')), true)
  assert.equal(isPeak(new Date('2026-12-10T03:59:00Z')), true)
  assert.equal(isPeak(new Date('2026-12-10T04:00:00Z')), false)
  assert.equal(isPeak(new Date('2026-12-10T09:59:00Z')), true)
  assert.equal(isPeak(new Date('2026-12-10T10:00:00Z')), false)
  assert.equal(isPeak(new Date('2026-12-12T03:00:00Z')), false)
})

test('an answer costs its cache reads at a fiftieth of the miss price, and half of that off-peak', () => {
  const usage = { inputTokens: 1_000_000, outputTokens: 1_000_000, cacheReadTokens: 1_000_000, cacheWriteTokens: 0 }
  assert.equal(costOf(usage, true), 0.006 + 0.3 + 1.2)
  assert.equal(costOf(usage, false), (0.006 + 0.3 + 1.2) / 2)
})
// endregion

test('the recorded session has its answers with their tokens, and a total in two prices', () => {
  const { model, answers } = answersOf(text)
  assert.equal(model, 'deepseek-flash')
  assert.equal(answers.length, 6)
  assert.deepEqual(answers[0].usage, { inputTokens: 1381, outputTokens: 151, cacheReadTokens: 5504, cacheWriteTokens: 0, totalTokens: 7036 })
  const sum = total(answers)
  assert.equal(sum.cacheRead, answers.reduce((n, a) => n + a.usage.cacheReadTokens, 0))
  // the session ran at 17:12 UTC on a Tuesday, outside the peak windows, so the two totals are the same
  assert.equal(sum.byHour, sum.offPeak)
})

test('the script prints the answers of the recorded session and the two totals', () => {
  const run = spawnSync(process.execPath, ['scripts/cost.ts', 'replay/session-events.jsonl'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  assert.match(run.stdout, /model deepseek-flash, 6 answers/)
  assert.match(run.stdout, /cost by the hour of each answer: US\$[\d.]+; all off-peak it would be US\$[\d.]+/)
  assert.doesNotMatch(run.stdout, /^note:/m)
})

test('a session on a model other than flash gets a note that the prices are flash prices', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ch10-cost-'))
  const file = join(dir, 'pro.jsonl')
  writeFileSync(file, text.replace('"model": "deepseek-flash"', '"model": "deepseek-v4-pro"'))
  const run = spawnSync(process.execPath, ['scripts/cost.ts', file], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  assert.match(run.stdout, /^note: the prices are deepseek-flash's; this session asked for deepseek-v4-pro$/m)
})
