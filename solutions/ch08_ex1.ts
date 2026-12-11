// Exercise 1 of chapter 8: the board with one more column, the last thing the agent was asked.
// Book: Chapter 8, section 8.11
// Run: node solutions/ch08_ex1.ts   (reads the recorded answers in replay/; no Orca needed)
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { board } from '../scripts/board.ts'

const replay = join(dirname(fileURLToPath(import.meta.url)), '..', 'replay')
const read = (name: string) => JSON.parse(readFileSync(join(replay, name), 'utf8')).result

// region: ex1
// board() leaves one line per workspace, in the order of the workspaces, so a line can be matched to its agent again
export function withAsked(worktrees: any[], agents: any[]): string[] {
  return board(worktrees, agents).map((line, index) => {
    const agent = agents.find((item) => item.worktreeId === worktrees[index].id)
    return agent ? `${line}  asked: "${agent.title}"` : line
  })
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const line of withAsked(read('worktrees.json').worktrees, read('agents-done.json').agents)) console.log(line)
}
