// Exercise 3 of chapter 3: the worktrees of the repository you are in, one line each.
// Book: Chapter 3, section 3.11
// Run: node solutions/ch03_ex3.ts
import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// region: ex3
const here = dirname(realpathSync(fileURLToPath(import.meta.url)))
const root = execFileSync('git', ['-C', here, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()
const list = execFileSync('git', ['-C', root, 'worktree', 'list', '--porcelain'], { encoding: 'utf8' })
for (const line of list.split('\n')) if (line.startsWith('worktree ')) console.log(line.slice('worktree '.length))
// endregion
