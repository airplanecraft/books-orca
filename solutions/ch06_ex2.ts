// Exercise 2 of chapter 6: a second rule for the pre-commit hook, refusing a staged `test.only(`.
// Book: Chapter 6, section 6.11
// Run: node solutions/ch06_ex2.ts   (everything happens in a temporary folder; your clone is not touched)
import { spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const ENV = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Eric W', GIT_AUTHOR_EMAIL: 'eric@example.invalid',
  GIT_COMMITTER_NAME: 'Eric W', GIT_COMMITTER_EMAIL: 'eric@example.invalid',
}

// region: ex2
// the book's hook plus one rule: a staged line that adds `test.only(` is refused
// (-U0 keeps only the changed lines; a leading + marks an added one)
const HOOK = `#!/bin/sh
if ! git diff --cached --check; then
  echo "pre-commit: fix the lines above, stage them again, and commit again" >&2
  exit 1
fi
if git diff --cached -U0 -- '*.ts' | grep -q '^+.*test\\.only('; then
  echo "pre-commit: test.only( is staged; remove it, stage again, and commit again" >&2
  exit 1
fi
`
const repo = join(realpathSync(mkdtempSync(join(tmpdir(), 'ex2-'))), 'repo')
mkdirSync(join(repo, '.githooks'), { recursive: true })
writeFileSync(join(repo, '.githooks', 'pre-commit'), HOOK)
chmodSync(join(repo, '.githooks', 'pre-commit'), 0o755)
const git = (...args: string[]) => spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', env: ENV })
git('init', '-q', '-b', 'main')
git('config', 'core.hooksPath', '.githooks')
for (const [title, line] of [['a focused test', "test.only('lends a book', () => {})"], ['an ordinary test', "test('lends a book', () => {})"]]) {
  writeFileSync(join(repo, 'loans.test.ts'), `${line}\n`)
  git('add', '-A')
  const commit = git('commit', '-q', '-m', title)
  console.log(`--- ${title}: exit ${commit.status}`)
  if (commit.stderr) console.log(commit.stderr.trimEnd())
}
// endregion
