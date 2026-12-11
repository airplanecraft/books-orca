// Exercise 2 of chapter 8: three selectors for each recorded workspace, and which of them stays valid on another machine.
// Book: Chapter 8, section 8.11
// Run: node solutions/ch08_ex2.ts   (reads the recorded answers in replay/; no Orca needed)
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const replay = join(dirname(fileURLToPath(import.meta.url)), '..', 'replay')
const read = (name: string) => JSON.parse(readFileSync(join(replay, name), 'utf8')).result

// region: ex2
export function selectors(worktree: { displayName: string; branch: string; id: string }): string[] {
  return [`name:${worktree.displayName}`, `branch:${worktree.branch.replace('refs/heads/', '')}`, `id:${worktree.id}`]
}

/** An id holds the repository's id and the folder, so it names a workspace of one machine only. */
export const isMachineBound = (selector: string): boolean => selector.startsWith('id:') && selector.includes('::')
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const worktree of read('worktrees.json').worktrees) {
    console.log(worktree.displayName)
    for (const selector of selectors(worktree)) console.log(`  ${selector}${isMachineBound(selector) ? '   (this machine only)' : ''}`)
  }
}
