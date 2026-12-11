// The state board: one line per workspace of one repository, with the state of the agent in it.
// Book: Chapter 8, section 8.3
// Run: node scripts/board.ts   (reads the recorded answers in replay/, so it needs no Orca)
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))

// region: board
interface Worktree { displayName: string; branch: string; id: string }
interface Agent { worktreeId?: string; state?: string; agent?: string }

/** One line per workspace: its name, its branch, and the state of the agent in it, or a dash. */
export function board(worktrees: Worktree[], agents: Agent[]): string[] {
  return worktrees.map((worktree) => {
    const agent = agents.find((item) => item.worktreeId === worktree.id)
    const name = worktree.displayName.padEnd(14)
    const branch = worktree.branch.replace('refs/heads/', '').padEnd(22)
    return `${name}  ${branch}  ${agent ? `${agent.state} (${agent.agent})` : '-'}`
  })
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const folder = resolve(process.argv[2] ?? join(here, '..', 'replay'))
  const read = (name: string) => JSON.parse(readFileSync(join(folder, name), 'utf8')).result
  for (const line of board(read('worktrees.json').worktrees, read('agents-done.json').agents)) console.log(line)
}
