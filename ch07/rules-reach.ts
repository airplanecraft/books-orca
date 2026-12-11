// A rule file reaches a new worktree only once committed: worktrees come from commits.
// Book: Chapter 7, section 7.3
// Run: node ch07/rules-reach.ts   (in a temporary folder; your clone is not touched)
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// a name of its own and no settings of yours, so the result never depends on your git
const ENV = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Eric W', GIT_AUTHOR_EMAIL: 'eric@example.invalid',
  GIT_COMMITTER_NAME: 'Eric W', GIT_COMMITTER_EMAIL: 'eric@example.invalid',
}
const git = (cwd: string, ...args: string[]): string => {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', env: ENV })
  if (result.status !== 0) throw new Error(`git ${args.join(' ')}: ${result.stderr.trim()}`)
  return result.stdout.trim()
}

// region: setup
const base = realpathSync(mkdtempSync(join(tmpdir(), 'rules-reach-')))
const clone = join(base, 'clone')
mkdirSync(clone)
git(clone, 'init', '-q', '-b', 'main')
writeFileSync(join(clone, 'README.md'), '# A project\n')
git(clone, 'add', 'README.md')
git(clone, 'commit', '-q', '-m', 'Start')
// endregion

const seen = (folder: string): string =>
  existsSync(join(folder, 'AGENTS.md')) ? 'present' : 'missing'

// region: reach
const rules = '# Notes for agents\n\n- Run npm test after a change.\n'
writeFileSync(join(clone, 'AGENTS.md'), rules)
console.log('AGENTS.md written in the clone, not committed')
git(clone, 'worktree', 'add', '-q', '-b', 'before', join(base, 'before'))
console.log(`  new worktree "before": AGENTS.md ${seen(join(base, 'before'))}`)

git(clone, 'add', 'AGENTS.md')
git(clone, 'commit', '-q', '-m', 'Add AGENTS.md')
const subject = git(clone, 'log', '-1', '--format=%s')
console.log(`AGENTS.md committed on main: ${subject}`)
git(clone, 'worktree', 'add', '-q', '-b', 'after', join(base, 'after'))
console.log(`  new worktree "after": AGENTS.md ${seen(join(base, 'after'))}`)
console.log(`  worktree "before" still: AGENTS.md ${seen(join(base, 'before'))}`)
// endregion
