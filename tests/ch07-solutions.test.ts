// The offline exercises of chapter 7, and the note of the exercise done in Orca.
// Book: Chapter 7, section 7.10
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { report } from '../ch07/skill-catalog.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const run = (file: string) => spawnSync(process.execPath, [file], { cwd: CODE_DIR, encoding: 'utf8' })

// region: tests
test('exercise 1: a second AGENTS.md in src/ adds one line to the chain', () => {
  const out = run('solutions/ch07_ex1.ts')
  assert.equal(out.status, 0, out.stderr)
  const [first, second] = out.stdout.split('--- the agent starts in src/, two AGENTS.md\n')
  assert.match(first, /^--- the agent starts in src\/, one AGENTS.md\nuser-global: none\nproject \(root: \.\): \d+ of 65536 bytes\n {2}AGENTS.md +\d+ bytes {2}loaded\n$/)
  const lines = second.trim().split('\n')
  assert.equal(lines.length, 4)
  assert.match(lines[3], /^ {2}src\/AGENTS.md +\d+ bytes {2}loaded$/)
})

test('exercise 2: with add-test beside add-endpoint the catalog has nothing to fix', () => {
  const out = run('solutions/ch07_ex2.ts')
  assert.equal(out.status, 0, out.stderr)
  assert.match(out.stdout, /add-test \(\.agents\/skills\): How to add one test to ShelfOtter\./)
  assert.match(out.stdout, /add-endpoint \(\.agents\/skills\): How to add a GET endpoint/)
  assert.match(out.stdout, /add-test: \d+ bytes/)
  assert.match(out.stdout, /problems: none\n$/)
})

test('exercise 2, second step: without its description add-test is reported', () => {
  const project = realpathSync(mkdtempSync(join(tmpdir(), 'ex2b-')))
  const skills = join(project, '.agents', 'skills')
  mkdirSync(join(skills, 'add-test'), { recursive: true })
  writeFileSync(join(skills, 'add-test', 'SKILL.md'), '---\nname: add-test\n---\n\n1. Put the test next to the module.\n')
  cpSync(join(CODE_DIR, '.agents', 'skills', 'add-endpoint'), join(skills, 'add-endpoint'), { recursive: true })
  const lines = report(project).split('\n')
  assert.equal(lines.at(-2), 'problems:')
  assert.equal(lines.at(-1), '  add-test: no description: the agent cannot tell when')
})

test('exercise 3: only the workspace from main has the rules until main is pushed', () => {
  const out = run('solutions/ch07_ex3.ts')
  assert.equal(out.status, 0, out.stderr)
  assert.equal(out.stdout, [
    'AGENTS.md committed on the local main only',
    '  workspace from origin/main: AGENTS.md missing',
    '  workspace from main: AGENTS.md present',
    'main pushed to origin',
    '  workspace from origin/main: AGENTS.md present',
    '  workspace from main: AGENTS.md present',
    '',
  ].join('\n'))
})

test('exercise 4 (optional): the note names the three fields and the two things to check', () => {
  // the note solutions/ch07_ex4.md describes a run in Orca, so only its text is checked here
  const note = readFileSync(join(CODE_DIR, 'solutions/ch07_ex4.md'), 'utf8')
  assert.match(note, /a label, the command text, and a scope/)
  assert.match(note, /We did not do it/)
  assert.match(note, /`git status` shows no new file/)
})
// endregion
