// Exercise 3 of chapter 7: rules committed only on the local main are missing from a workspace made from origin/main.
// Book: Chapter 7, section 7.10
// Run: node solutions/ch07_ex3.ts   (everything happens in a temporary folder; your clone is not touched)
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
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

// region: ex3
// a bare repository standing in for GitHub, and a clone whose origin it is
const base = realpathSync(mkdtempSync(join(tmpdir(), 'ex3-')))
const remote = join(base, 'origin.git')
const clone = join(base, 'clone')
git(base, 'init', '-q', '--bare', '-b', 'main', remote)
git(base, 'init', '-q', '-b', 'main', clone)
git(clone, 'remote', 'add', 'origin', remote)
writeFileSync(join(clone, 'README.md'), '# A project\n')
git(clone, 'add', 'README.md')
git(clone, 'commit', '-q', '-m', 'Start')
git(clone, 'push', '-q', '-u', 'origin', 'main')

// a workspace is a worktree made from a ref; say whether the file is in it
const look = (name: string, from: string): void => {
  git(clone, 'worktree', 'add', '-q', '-b', name, join(base, name), from)
  const state = existsSync(join(base, name, 'AGENTS.md')) ? 'present' : 'missing'
  console.log(`  workspace from ${from}: AGENTS.md ${state}`)
}

writeFileSync(join(clone, 'AGENTS.md'), '# Notes for agents\n\n- Run npm test after a change.\n')
git(clone, 'add', 'AGENTS.md')
git(clone, 'commit', '-q', '-m', 'Add AGENTS.md')
console.log('AGENTS.md committed on the local main only')
look('first-origin', 'origin/main')
look('first-main', 'main')

git(clone, 'push', '-q', 'origin', 'main')
console.log('main pushed to origin')
look('second-origin', 'origin/main')
look('second-main', 'main')
// endregion
