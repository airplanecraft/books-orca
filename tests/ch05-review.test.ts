// The review script on a scratch repository: what changed, and which of it the job named.
// Book: Chapter 5, section 5.2
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { namedOf, reviewOf } from '../scripts/review.ts'

const who = ['-c', 'user.name=A Reader', '-c', 'user.email=reader@example.invalid']

/** A scratch repository with two committed files, as a fresh workspace looks before an agent works in it. */
const withRepo = (check: (folder: string) => void): void => {
  const folder = mkdtempSync(join(tmpdir(), 'review-scratch-'))
  try {
    mkdirSync(join(folder, 'src'))
    writeFileSync(join(folder, 'src', 'app.ts'), 'export const one = 1\n')
    writeFileSync(join(folder, 'README.md'), 'scratch\n')
    const git = (...args: string[]): string => execFileSync('git', ['-C', folder, ...who, ...args], { encoding: 'utf8' })
    git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-q', '-m', 'Seed')
    // the agent's work: one file edited, one added, and a README it was not asked for
    appendFileSync(join(folder, 'src', 'app.ts'), 'export const two = 2\n')
    writeFileSync(join(folder, 'src', 'new.ts'), 'export const three = 3\n')
    writeFileSync(join(folder, 'README.md'), 'scratch\n\nA line the job never asked for.\n')
    check(folder)
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

// region: tests
test('a job names a file by a path with an extension, and nothing else', () => {
  assert.deepEqual(namedOf('Add GET /loans/fines and a test in tests/fines.test.ts, then stop. "src/server.ts" stays.'), ['tests/fines.test.ts', 'src/server.ts'])
  assert.deepEqual(namedOf('Add a GET /loans/fines endpoint that returns every overdue loan, as JSON. Add a test.'), [])
})

test('every changed file is listed with its lines, and the ones the job never named say so', () => {
  withRepo((folder) => {
    const git = (...args: string[]): string => execFileSync('git', ['-C', folder, ...args], { encoding: 'utf8' })
    const lines = reviewOf(git('status', '--porcelain'), git('diff', 'HEAD', '--numstat'), 'Edit src/app.ts and add src/new.ts.')
    // with git's own rows alone the new file counts zero: run in a repository, the script gives it a row of its own
    assert.deepEqual(lines, [' M README.md  +2 -0  (not named in the job)', ' M src/app.ts  +1 -0', '?? src/new.ts  +0 -0  (new file)'])
  })
})

test('a job that names no file flags nothing, and an unchanged tree says so', () => {
  withRepo((folder) => {
    const git = (...args: string[]): string => execFileSync('git', ['-C', folder, ...args], { encoding: 'utf8' })
    const lines = reviewOf(git('status', '--porcelain'), git('diff', 'HEAD', '--numstat'), 'Add a health endpoint.')
    assert.ok(lines.every((line) => !line.includes('not named')), lines.join('\n'))
    assert.deepEqual(reviewOf('', '', 'Add a health endpoint.'), ['nothing changed'])
  })
})

test('run in a repository the script prints those lines', () => {
  withRepo((folder) => {
    const run = spawnSync(process.execPath, [join(import.meta.dirname, '..', 'scripts', 'review.ts'), 'Edit src/app.ts.'], { cwd: folder, encoding: 'utf8' })
    assert.equal(run.status, 0, run.stderr)
    assert.equal(run.stdout.trim().split('\n').length, 3)
    assert.match(run.stdout, /^ M README\.md  \+2 -0  \(not named in the job\)$/m)
    // the new file counts its one line, and the job named one file, not two
    assert.match(run.stdout, /^\?\? src\/new\.ts  \+1 -0  \(new file\)  \(not named in the job\)$/m)
  })
})

test('a long path is not cut short, and the count still matches it', () => {
  withRepo((folder) => {
    const deep = join(folder, ...Array(5).fill('a-very-deep-folder'), 'file')
    mkdirSync(deep, { recursive: true })
    writeFileSync(join(deep, 'file.ts'), 'one\n')
    execFileSync('git', ['-C', folder, ...who, 'add', '-A'])
    execFileSync('git', ['-C', folder, ...who, 'commit', '-q', '-m', 'Deep'])
    appendFileSync(join(deep, 'file.ts'), 'two\n')
    const git = (...args: string[]): string => execFileSync('git', ['-C', folder, ...args], { encoding: 'utf8' })
    // git's --stat shortens such a path, which is why the script reads --numstat instead
    assert.match(git('diff', 'HEAD', '--stat'), /\.\.\.\//)
    const [line] = reviewOf(git('status', '--porcelain'), git('diff', 'HEAD', '--numstat'), 'Tidy.')
    assert.match(line, /^ M a-very-deep-folder\/a-very-deep-folder\/.*\/file\.ts  \+1 -0$/)
  })
})

test('the script runs through a link to it, and prints the same lines', { skip: process.platform === 'win32' }, () => {
  withRepo((folder) => {
    // the link sits beside the scratch repository, so that it is not a change of its own
    const link = join(folder, '..', 'review-link.ts')
    symlinkSync(join(import.meta.dirname, '..', 'scripts', 'review.ts'), link)
    try {
      const run = spawnSync(process.execPath, [link, 'Edit src/app.ts.'], { cwd: folder, encoding: 'utf8' })
      assert.equal(run.status, 0, run.stderr)
      assert.equal(run.stdout.trim().split('\n').length, 3)
    } finally {
      unlinkSync(link)
    }
  })
})

test('a file in a new folder is listed by itself, with its lines', () => {
  const folder = mkdtempSync(join(tmpdir(), 'review-folder-'))
  try {
    writeFileSync(join(folder, 'README.md'), 'scratch\n')
    const git = (...args: string[]): string => execFileSync('git', ['-C', folder, ...who, ...args], { encoding: 'utf8' })
    git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-q', '-m', 'Seed')
    mkdirSync(join(folder, 'lib'))
    writeFileSync(join(folder, 'lib', 'x.ts'), 'one\ntwo\n')
    const run = spawnSync(process.execPath, [join(import.meta.dirname, '..', 'scripts', 'review.ts'), 'Add lib/x.ts.'], { cwd: folder, encoding: 'utf8' })
    assert.equal(run.status, 0, run.stderr)
    assert.equal(run.stdout, '?? lib/x.ts  +2 -0  (new file)\n')
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
})
// endregion
