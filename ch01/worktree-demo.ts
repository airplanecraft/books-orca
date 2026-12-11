// Two worktrees of one repository, without Orca: two agents, two checkouts.
// Book: Chapter 1, section 1.6
// Run: node ch01/worktree-demo.ts   (everything happens in a temporary folder)
import { execFileSync } from 'node:child_process'
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// region: setup
/** A throwaway folder with a small repository of one commit, so the demo
 *  never touches a project of yours. */
function scratchRepository(base: string): string {
  const dir = join(base, 'repo')
  // a name and an address of its own, so the commit never depends on yours
  const who = { GIT_AUTHOR_NAME: 'Eric W', GIT_AUTHOR_EMAIL: 'eric@example.invalid',
    GIT_COMMITTER_NAME: 'Eric W', GIT_COMMITTER_EMAIL: 'eric@example.invalid' }
  const git = (...args: string[]) =>
    execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', env: { ...process.env, ...who } })
  mkdirSync(dir)
  writeFileSync(join(dir, 'README.md'), '# ShelfOtter\n')
  git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-q', '-m', 'Seed')
  return dir
}
// endregion

// realpath: git prints the resolved path on macOS, and the program replaces
// it as a whole
const base = realpathSync(mkdtempSync(join(tmpdir(), 'worktree-demo-')))
const repo = scratchRepository(base)
const git = (...args: string[]) =>
  execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim()

// region: worktrees
// Two agents, two checkouts: each worktree is a folder with the whole
// repository in it, on a branch of its own.
git('worktree', 'add', '-q', '-b', 'feature/overdue', join(base, 'overdue'))
git('worktree', 'add', '-q', '-b', 'feature/export', join(base, 'export'))
// the long temporary path is printed as <temp>, so the lines stay readable
console.log(git('worktree', 'list').replaceAll(base, '<temp>'))
// endregion

// region: isolation
// A file made in one worktree is invisible in the other:
// they share history, not files.
const overdue = join(base, 'overdue'), exportTree = join(base, 'export')
const note = join(overdue, 'overdue.txt')
writeFileSync(note, 'made in the overdue worktree\n')
console.log('overdue reads overdue.txt:', readFileSync(note, 'utf8').trim())
console.log('export has overdue.txt:',
  existsSync(join(exportTree, 'overdue.txt')))
const branchOf = (dir: string): string =>
  execFileSync('git', ['-C', dir, 'branch', '--show-current'],
    { encoding: 'utf8' }).trim()
console.log('branches:', branchOf(overdue), 'and', branchOf(exportTree))
// endregion

rmSync(base, { recursive: true, force: true })
