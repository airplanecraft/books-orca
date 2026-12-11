// The code of chapter 6, offline: the merge plan, the pre-commit hook, the conflict, and the local remote.
// Book: Chapter 6, section 6.1
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { overlaps, report } from '../scripts/merge-plan.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const ENV = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Eric W', GIT_AUTHOR_EMAIL: 'eric@example.invalid',
  GIT_COMMITTER_NAME: 'Eric W', GIT_COMMITTER_EMAIL: 'eric@example.invalid',
}
const run = (cwd: string, command: string, ...args: string[]) =>
  spawnSync(command, args, { cwd, encoding: 'utf8', env: ENV })
const scratch = (name: string): string => realpathSync(mkdtempSync(join(tmpdir(), `ch06-${name}-`)))

test('overlaps lists only the files two or more branches changed', () => {
  const changes = new Map([
    ['feature/export', ['src/export.ts', 'src/server.ts']],
    ['feature/overdue', ['src/server.ts', 'tests/server.test.ts']],
    ['feature/home-column', ['src/pages.ts']],
  ])
  assert.deepEqual([...overlaps(changes)], [['src/server.ts', ['feature/export', 'feature/overdue']]])
  assert.match(report(changes), /src\/server\.ts is changed by feature\/export, feature\/overdue: may conflict/)
  assert.equal(report(new Map()), 'every local branch is merged already')
})

test('merge-plan reads the unmerged branches of a real repository', () => {
  const repo = scratch('plan')
  run(repo, 'git', 'init', '-q', '-b', 'main')
  writeFileSync(join(repo, 'routes.ts'), 'health\n')
  run(repo, 'git', 'add', '-A'); run(repo, 'git', 'commit', '-q', '-m', 'Seed')
  for (const [branch, line] of [['feature/a', 'a'], ['feature/b', 'b']]) {
    run(repo, 'git', 'switch', '-q', '-c', branch, 'main')
    writeFileSync(join(repo, 'routes.ts'), `health\n${line}\n`)
    run(repo, 'git', 'commit', '-q', '-am', line)
  }
  run(repo, 'git', 'switch', '-q', 'main')
  const plan = run(repo, process.execPath, join(CODE_DIR, 'scripts/merge-plan.ts'))
  assert.equal(plan.status, 0, plan.stderr)
  assert.match(plan.stdout, /^feature\/a: 1 file\(s\): routes\.ts$/m)
  assert.match(plan.stdout, /routes\.ts is changed by feature\/a, feature\/b: may conflict/)
})

test('the hook refuses trailing spaces and a conflict marker, then lets the fixed file through', () => {
  const demo = run(CODE_DIR, process.execPath, 'ch06/hook-demo.ts')
  assert.equal(demo.status, 0, demo.stderr)
  assert.match(demo.stdout, /--- a line that ends in two spaces: exit 1\nnote\.ts:1: trailing whitespace\./)
  assert.match(demo.stdout, /<space><space>/)
  assert.match(demo.stdout, /note\.ts:1: leftover conflict marker/)
  assert.match(demo.stdout, /--- the lines fixed: exit 0\ncommits on main: 1/)
})

test('the second of two routes at one spot conflicts, and keeping both resolves it', () => {
  const demo = run(CODE_DIR, process.execPath, 'ch06/conflict-demo.ts')
  assert.equal(demo.status, 0, demo.stderr)
  assert.match(demo.stdout, /--- git merge feature\/overdue: exit 0/)
  assert.match(demo.stdout, /--- git merge feature\/export: exit 1\nAuto-merging routes\.ts\nCONFLICT \(content\): Merge conflict in routes\.ts/)
  assert.match(demo.stdout, /<<<<<<< HEAD\n.*\/loans\/overdue.*\n=======\n.*\/books\.csv.*\n>>>>>>> feature\/export/)
  assert.match(demo.stdout, /--- the resolution committed: exit 0\n\*\s+Merge feature\/export/)
  assert.doesNotMatch(demo.stdout, / +$/m)
})

test('make-remote keeps the old origin as book and pushes main to a bare repository', () => {
  const base = scratch('remote')
  const clone = join(base, 'books-orca')
  run(base, 'git', 'init', '-q', '-b', 'main', clone)
  writeFileSync(join(clone, 'README.md'), '# ShelfOtter\n')
  run(clone, 'git', 'add', '-A'); run(clone, 'git', 'commit', '-q', '-m', 'Seed')
  run(clone, 'git', 'remote', 'add', 'origin', 'https://example.invalid/books-orca.git')
  const made = run(clone, 'sh', join(CODE_DIR, 'scripts/make-remote.sh'))
  assert.equal(made.status, 0, made.stderr)
  assert.match(made.stdout, /the old origin is now called book/)
  const remote = join(base, 'books-orca-remote.git')
  assert.ok(made.stdout.includes(`origin is ${remote}, and main is pushed to it`), made.stdout)
  assert.match(made.stdout, /\trefs\/heads\/main$/m)
  assert.equal(run(clone, 'git', 'remote', 'get-url', 'origin').stdout.trim(), remote)
  assert.equal(run(clone, 'git', 'remote', 'get-url', 'book').stdout.trim(), 'https://example.invalid/books-orca.git')
  const again = run(clone, 'sh', join(CODE_DIR, 'scripts/make-remote.sh'))
  assert.equal(again.status, 1)
  assert.match(again.stderr, /both origin and book exist/)
})

test('make-remote writes an absolute origin, so a workspace elsewhere reaches it too', () => {
  const base = scratch('workspace')
  const clone = join(base, 'books-orca')
  run(base, 'git', 'init', '-q', '-b', 'main', clone)
  writeFileSync(join(clone, 'README.md'), '# ShelfOtter\n')
  run(clone, 'git', 'add', '-A'); run(clone, 'git', 'commit', '-q', '-m', 'Seed')
  // a workspace the way Orca makes one: a git worktree in another folder, not beside the clone
  const workspace = join(base, 'workspaces', 'books-orca', 'tidy')
  run(clone, 'git', 'worktree', 'add', '-q', '-b', 'feature/tidy', workspace)
  const made = run(workspace, 'sh', join(CODE_DIR, 'scripts/make-remote.sh'))
  assert.equal(made.status, 0, made.stderr)
  const remote = join(base, 'books-orca-remote.git')
  assert.equal(run(workspace, 'git', 'remote', 'get-url', 'origin').stdout.trim(), remote)
  assert.match(run(workspace, 'git', 'ls-remote', '--heads', 'origin').stdout, /\trefs\/heads\/main$/m)
  assert.equal(run(workspace, 'git', 'push', '-q', 'origin', 'feature/tidy').status, 0)
  assert.match(run(clone, 'git', 'ls-remote', '--heads', 'origin').stdout, /\trefs\/heads\/feature\/tidy$/m)
})
