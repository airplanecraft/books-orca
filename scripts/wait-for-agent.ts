// Wait for the agent of one workspace to stop working, by asking Orca for its state until it changes.
// Book: Chapter 8, section 8.4
// Run: node scripts/wait-for-agent.ts <workspace> <answer.json>...   (offline: recorded answers, read in order)
//      node scripts/wait-for-agent.ts <workspace> --live             (online: asks the running Orca every 5 seconds)
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

interface Snapshot { result: { agents: Array<{ workspace?: string; state?: string }> } }

// region: wait
/** The state of the agent in one workspace as Orca reports it, or null when no agent is open there. */
export function stateOf(snapshot: Snapshot, workspace: string): string | null {
  return snapshot.result.agents.find((agent) => agent.workspace === workspace)?.state ?? null
}

/** Ask until the state is anything but working. Offline the answers are files read in order; live, each answer asks Orca. */
export function waitFor(answers: Array<() => string | null>): { state: string | null; asks: number } {
  let state: string | null = null
  for (let asks = 1; asks <= answers.length; asks += 1) {
    state = answers[asks - 1]()
    if (state !== 'working') return { state, asks }
  }
  return { state, asks: answers.length }
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [workspace, ...rest] = process.argv.slice(2)
  if (!workspace || !rest.length) {
    console.error('usage: node scripts/wait-for-agent.ts <workspace> <answer.json>... | --live')
    process.exit(2)
  }
  const fromFile = (file: string) => () => stateOf(JSON.parse(readFileSync(file, 'utf8')), workspace)
  const askOrca = () => {
    execFileSync('sleep', ['5'])
    const answer = execFileSync('orca', ['agent', 'list', '--worktree', `name:${workspace}`, '--json'], { encoding: 'utf8' })
    return stateOf(JSON.parse(answer), workspace)
  }
  const answers = rest[0] === '--live' ? Array.from({ length: 60 }, () => askOrca) : rest.map(fromFile)
  const result = waitFor(answers)
  console.log(`${workspace}: ${result.state ?? 'no agent'} after ${result.asks} ${rest[0] === '--live' ? 'asks' : 'recorded answers'}`)
  process.exit(result.state === 'done' ? 0 : 1)
}
