// Exercise 1 of chapter 1: Listing 1.1 with a third worktree on feature/home-column.
// Book: Chapter 1, section 1.9
// Run: node solutions/ch01_ex1.ts
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// region: ex1
const base = realpathSync(mkdtempSync(join(tmpdir(), 'ch01-ex1-')))
const repo = join(base, 'repo')
const git = (...args: string[]) => execFileSync('git', ['-C', repo, '-c', 'user.name=Eric W', '-c', 'user.email=eric@example.invalid', ...args], { encoding: 'utf8' }).trim()
mkdirSync(repo); writeFileSync(join(repo, 'README.md'), '# ShelfOtter\n')
git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-q', '-m', 'Seed')
for (const name of ['overdue', 'export', 'home-column']) git('worktree', 'add', '-q', '-b', `feature/${name}`, join(base, name))
console.log(git('worktree', 'list').replaceAll(base, '<temp>'))
// endregion
rmSync(base, { recursive: true, force: true })
