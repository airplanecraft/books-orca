// The state board: one line per workspace of one repository, with the state of the agent in it.
// Book: Chapter 8, section 8.5
// Run: node scripts/board.ts   (recorded answers in replay/, no Orca)   or   node scripts/board.ts --live name:books-orca
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))

// region: board
interface Worktree { displayName: string; branch: string; id: string }
interface Agent { worktreeId?: string; state?: string; agent?: string }

/** One line per workspace: name, branch, and its agent's state, or a dash. */
export function board(worktrees: Worktree[], agents: Agent[]): string[] {
  return worktrees.map((worktree) => {
    const agent = agents.find((item) => item.worktreeId === worktree.id)
    const name = worktree.displayName.padEnd(14)
    const branch = worktree.branch.replace('refs/heads/', '').padEnd(22)
    const state = agent ? `${agent.state} (${agent.agent})` : '-'
    return `${name}  ${branch}  ${state}`
  })
}
// endregion

// region: live
type Ask = (args: string[]) => any

/** One question to the running Orca: its JSON answer, without the envelope. */
const askOrca: Ask = (args) => {
  const answer = execFileSync('orca', [...args, '--json'], { encoding: 'utf8' })
  return JSON.parse(answer).result
}

/** The workspaces of one repository, then the agents of each, by id selector. */
export function fromOrca(repo: string, ask: Ask = askOrca) {
  const listed = ask(['worktree', 'list', '--repo', repo])
  const worktrees: Worktree[] = listed.worktrees
  const agents: Agent[] = worktrees.flatMap((worktree) =>
    ask(['agent', 'list', '--worktree', `id:${worktree.id}`]).agents)
  return { worktrees, agents }
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [first, second] = process.argv.slice(2)
  const read = (name: string) => JSON.parse(readFileSync(join(resolve(first ?? join(here, '..', 'replay')), name), 'utf8')).result
  const { worktrees, agents } = first === '--live'
    ? fromOrca(second ?? 'name:books-orca')
    : { worktrees: read('worktrees.json').worktrees, agents: read('agents-done.json').agents }
  for (const line of board(worktrees, agents)) console.log(line)
}
