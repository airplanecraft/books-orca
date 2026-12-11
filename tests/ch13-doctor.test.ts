// The doctor on recorded answers: the four checks, the four reports, and what a failing line looks like.
// Book: Chapter 13, section 13.2
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { doctor, keyOf, logFolderOf } from '../scripts/doctor.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const recorded = JSON.parse(readFileSync(join(CODE_DIR, 'replay', 'doctor.json'), 'utf8'))
const fromFile = (command: string) => recorded[command]
const emptyHome = join(CODE_DIR, 'no-such-home')
const nothing = 'none in the four places of section 2.4'
/** A scratch folder with one file in it, removed after the check. */
const withFile = (name: string, text: string, check: (folder: string) => void): void => {
  const folder = mkdtempSync(join(tmpdir(), 'doctor-scratch-'))
  try {
    writeFileSync(join(folder, name), text)
    check(folder)
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

// region: doctor
test('on the recorded answers three checks pass, the command source fails, and four lines report', () => {
  const lines = doctor(fromFile, {}, emptyHome, 'dsh', emptyHome)
  assert.deepEqual(lines.map((line) => line.mark), ['ok', 'ok', 'ok', 'FAIL', 'info', 'info', 'info', 'info'])
  assert.equal(lines[0].found, 'ready, 1.4.294')
  assert.equal(lines[1].found, 'claude, pi, dsh')
  // the third check reads the Node that runs this test, which is the one the book asks for
  assert.equal(lines[2].found, process.versions.node)
  assert.equal(lines[3].found, 'local-only; saved setup script: npm install')
  assert.match(lines[3].fix, /3\.3/)
  assert.equal(lines[4].found, nothing)
  assert.equal(lines[5].found, 'main')
  assert.match(lines[6].found, /not there until Orca has run once/)
  assert.match(lines[7].found, /none; the setting under Privacy/)
})

test('the key is looked for in the order of section 2.4, by name only', () => {
  assert.match(keyOf({ DEEPSEEK_API_KEY: 'x' }, emptyHome, emptyHome), /^a variable in this shell; it wins/)
  const placeholder = 'DEEPSEEK_API_KEY=a placeholder, never printed\n'
  // the credentials file sits directly in the agent's home, wherever DSH_HOME says that is
  withFile('.credentials.yaml', placeholder, (dshHome) => {
    assert.equal(keyOf({ DSH_HOME: dshHome }, emptyHome, emptyHome), 'the credentials file')
    // a .env in the working folder comes after it
    writeFileSync(join(dshHome, '.env'), placeholder)
    withFile('.env', placeholder, (cwd) => {
      assert.equal(keyOf({ DSH_HOME: dshHome }, cwd, emptyHome), 'the credentials file')
    })
  })
  // without the credentials file, the two .env files come in order
  withFile('.env', placeholder, (dshHome) => {
    withFile('.env', placeholder, (cwd) => {
      assert.equal(keyOf({ DSH_HOME: dshHome }, cwd, emptyHome), 'a line in the .env of this folder')
    })
    assert.equal(keyOf({ DSH_HOME: dshHome }, emptyHome, emptyHome), 'a line in the .env of the agent home')
  })
  assert.equal(keyOf({}, emptyHome, emptyHome), nothing)
})

test('a failing check quotes what came back and names the section that fixes it', () => {
  const silent = doctor(() => ({ ok: false, error: { message: 'Could not connect to the runtime' } }), {}, emptyHome, 'dsh', emptyHome)
  assert.deepEqual([silent[0].mark, silent[0].found], ['FAIL', 'Could not connect to the runtime'])
  assert.match(silent[0].fix, /2\.2, 13\.3/)
  // the fourth check fails the same way when the repository does not answer
  assert.deepEqual([silent[3].mark, silent[3].found, silent[3].fix], ['FAIL', 'Could not connect to the runtime', 'Open the app, or register the command line (2.2, 13.3)'])
  const unknown = doctor(fromFile, {}, emptyHome, 'no-such-agent', emptyHome)
  assert.deepEqual([unknown[1].mark, unknown[1].found, unknown[1].name], ['FAIL', 'claude, pi, dsh', 'The agent no-such-agent is known'])
})

test('without the orca command on the path, the checks fail in lines instead of a crash', () => {
  const run = spawnSync(process.execPath, ['scripts/doctor.ts'], { cwd: CODE_DIR, encoding: 'utf8', env: { PATH: '/no-such-folder' } })
  assert.equal(run.status, 1)
  assert.match(run.stdout, /FAIL\s+Orca is running\s+orca: command not found\n\s+-> Open the app, or register/)
  assert.equal(run.stdout.trim().split('\n').filter((item) => /^(ok|FAIL|info) /.test(item)).length, 8)
})

test('the log folder follows the documentation on each system', () => {
  assert.equal(logFolderOf('darwin', '/home/u'), '/home/u/Library/Application Support/Orca/logs')
  assert.equal(logFolderOf('linux', '/home/u'), '/home/u/.config/Orca/logs')
  assert.equal(logFolderOf('win32', '/home/u', 'C:/Users/u/AppData/Roaming'), 'C:/Users/u/AppData/Roaming/Orca/logs')
})
// endregion

test('the script runs offline: eight lines, a failing check under its fix, exit 1', () => {
  const run = spawnSync(process.execPath, ['scripts/doctor.ts', 'replay/doctor.json'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(run.stdout.trim().split('\n').filter((item) => /^(ok|FAIL|info) /.test(item)).length, 8)
  assert.match(run.stdout, /FAIL\s+orca\.yaml scripts can run\s+local-only; saved setup script: npm install\n\s+-> Set the command source/)
  assert.equal(run.status, 1)
})
