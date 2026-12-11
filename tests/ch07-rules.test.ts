// The code of chapter 7, offline: where the rule files reach, which instruction files load, the skill catalog, and the tabs.
// Book: Chapter 7, section 7.2
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { catalog, frontmatter } from '../ch07/skill-catalog.ts'
import { report } from '../ch07/instruction-chain.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const scratch = (name: string): string => realpathSync(mkdtempSync(join(tmpdir(), `ch07-${name}-`)))
const write = (path: string, text: string): void => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text) }
const region = (text: string, name: string): string => text.split(`# region: ${name}\n`)[1].split('# endregion')[0]

test('rules-reach: an uncommitted AGENTS.md is missing from a new worktree, a committed one is there', () => {
  const run = spawnSync(process.execPath, [join(CODE_DIR, 'ch07', 'rules-reach.ts')], { encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  assert.match(run.stdout, /new worktree "before": AGENTS.md missing/)
  assert.match(run.stdout, /AGENTS.md committed on main: Add AGENTS.md/)
  assert.match(run.stdout, /new worktree "after": AGENTS.md present/)
  assert.match(run.stdout, /worktree "before" still: AGENTS.md missing/)
})

test('instruction-chain: global files first, then the project from the root down, a repeated text skipped', () => {
  const home = scratch('home')
  write(join(home, 'dsh', 'AGENTS.md'), 'Answer briefly.\n')
  const root = scratch('project')
  write(join(root, '.git'), 'gitdir: elsewhere\n') // a worktree's .git is a file, and it still marks the root
  write(join(root, 'AGENTS.md'), '# Rules\n')
  write(join(root, 'CLAUDE.md'), '# Rules\n')
  write(join(root, 'src', 'AGENTS.md'), '# Rules for src\n')
  write(join(root, 'src', 'AGENTS.local.md'), '# Mine\n')
  process.env.DSH_HOME = join(home, 'dsh')
  process.env.DSH_AGENTS_HOME = join(home, 'agents')
  const lines = report(join(root, 'src')).split('\n')
  assert.match(lines[0], /^user-global: 16 of 65536 bytes$/)
  assert.match(lines[1], /dsh\/AGENTS.md +16 bytes {2}loaded$/)
  assert.match(lines[2], /^project \(root: \.\): 31 of 65536 bytes$/)
  assert.deepEqual(lines.slice(3).map((line) => line.trim().split(/\s+/)[0]), ['AGENTS.md', 'CLAUDE.md', 'src/AGENTS.md', 'src/AGENTS.local.md'])
  assert.match(lines[4], /skipped: same text as above$/)
})

test('skill-catalog: this repository offers add-endpoint, with nothing to fix', () => {
  const skills = catalog(CODE_DIR)
  assert.deepEqual(skills.map((skill) => [skill.name, skill.root, skill.problems]), [['add-endpoint', '.agents/skills', []]])
  assert.ok(skills[0].description.length <= 500)
})

test('skill-catalog: the .dsh folder wins a name, and a bad skill is reported', () => {
  const root = scratch('skills')
  write(join(root, '.dsh', 'skills', 'tidy', 'SKILL.md'), '---\nname: tidy\ndescription: From .dsh.\n---\nBody\n')
  write(join(root, '.agents', 'skills', 'tidy', 'SKILL.md'), '---\nname: tidy\ndescription: From .agents.\n---\nBody\n')
  write(join(root, '.agents', 'skills', 'Release_Notes.md'), '# no frontmatter\n')
  const skills = catalog(root)
  assert.deepEqual(skills.map((skill) => [skill.name, skill.description]), [['tidy', 'From .dsh.'], ['Release_Notes', '']])
  assert.deepEqual(skills[1].problems, ['the name is not kebab-case', 'no description: the agent cannot tell when'])
})

test('the rule files fit a whole-file listing: 40 lines at most, frontmatter name equal to the folder', () => {
  for (const file of ['AGENTS.md', '.agents/skills/add-endpoint/SKILL.md']) {
    const text = readFileSync(join(CODE_DIR, file), 'utf8')
    assert.ok(text.trimEnd().split('\n').length <= 40, `${file} is longer than 40 lines`)
    assert.doesNotMatch(text, /^\s*(#|\/\/) (region:|endregion)/m, `${file} holds a region marker line`)
  }
  const { fields } = frontmatter(readFileSync(join(CODE_DIR, '.agents/skills/add-endpoint/SKILL.md'), 'utf8'))
  assert.equal(fields.name, 'add-endpoint')
})

test('defaultTabs: the setup part is unchanged, the first tab is left for the agent, colours are #RGB or #RRGGBB', () => {
  const next = readFileSync(join(CODE_DIR, 'ch07', 'orca.yaml'), 'utf8')
  assert.equal(region(next, 'file'), region(readFileSync(join(CODE_DIR, 'orca.yaml'), 'utf8'), 'file'))
  const tabs = region(next, 'tabs').split('\n').filter((line) => /^\s+(- )?\w+:/.test(line)).map((line) => line.trim().replace(/^- /, ''))
  assert.deepEqual(tabs, ['title: Agent', 'title: Tests', 'command: npm test', 'color: "#2f7d4f"'])
  assert.match(next, /color: "#([0-9a-f]{3}|[0-9a-f]{6})"/i)
})
