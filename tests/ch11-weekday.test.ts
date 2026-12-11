// The precheck of the nightly automation: run on a weekday, skip at the weekend.
// Book: Chapter 11, section 11.4
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

/** The exit code and the printed line of `sh scripts/weekday.sh [day]`. */
const weekday = (...args: string[]): { code: number | null; line: string } => {
  const run = spawnSync('sh', ['scripts/weekday.sh', ...args], { cwd: CODE_DIR, encoding: 'utf8' })
  return { code: run.status, line: run.stdout.trim() }
}

test('a Friday and a Monday run', () => {
  assert.deepEqual(weekday('2026-12-11'), { code: 0, line: '2026-12-11 is a Friday: run' })
  assert.deepEqual(weekday('2026-12-14'), { code: 0, line: '2026-12-14 is a Monday: run' })
})

test('a Saturday and a Sunday are skipped', () => {
  assert.deepEqual(weekday('2026-12-12'), { code: 1, line: '2026-12-12 is a Saturday: skip' })
  assert.deepEqual(weekday('2026-12-13'), { code: 1, line: '2026-12-13 is a Sunday: skip' })
})

test('January, February and a leap day count right', () => {
  assert.deepEqual(weekday('2027-01-01'), { code: 0, line: '2027-01-01 is a Friday: run' })
  assert.deepEqual(weekday('2028-02-29'), { code: 0, line: '2028-02-29 is a Tuesday: run' })
  assert.deepEqual(weekday('2000-03-01'), { code: 0, line: '2000-03-01 is a Wednesday: run' })
})

test('the day of the week matches the one JavaScript computes, for a year of days', () => {
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  for (let day = Date.UTC(2026, 0, 1); day < Date.UTC(2027, 0, 1); day += 7 * 86_400_000 + 86_400_000) {
    const date = new Date(day)
    const iso = date.toISOString().slice(0, 10)
    assert.match(weekday(iso).line, new RegExp(`^${iso} is a ${names[date.getUTCDay()]}: `))
  }
})

test('something that is not a date exits 2', () => {
  assert.equal(weekday('2026-13-01').code, 2)
  assert.equal(weekday('friday').code, 2)
})

test('with no date it uses today, by this computer clock', () => {
  const today = new Date()
  const working = today.getDay() >= 1 && today.getDay() <= 5
  assert.equal(weekday().code, working ? 0 : 1)
})
