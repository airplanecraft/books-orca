// The chapter 8 scripts on the recorded answers: the board's lines, the questions it asks live, and the wait that ends when the agent is done.
// Book: Chapter 8, section 8.6
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { board, fromOrca } from '../scripts/board.ts'
import { stateOf, waitFor } from '../scripts/wait-for-agent.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (name: string) => JSON.parse(readFileSync(join(CODE_DIR, 'replay', name), 'utf8'))

// region: replay
test('the board names each workspace with its branch and its agent state', () => {
  const lines = board(read('worktrees.json').result.worktrees, read('agents-done.json').result.agents)
  const row = (name: string, branch: string, state: string) => `${name.padEnd(14)}  ${branch.padEnd(22)}  ${state}`
  assert.deepEqual(lines, [row('main', 'main', '-'), row('cli-board', 'feature/cli-board', 'done (dsh)')])
})

test('live, the board asks once for the workspaces and once per workspace by its id selector', () => {
  const asked: string[][] = []
  const answers = [read('worktrees.json').result, { agents: [] }, read('agents-done.json').result]
  const live = fromOrca('name:books-orca', (args) => { asked.push(args); return answers[asked.length - 1] })
  assert.deepEqual(asked.map((args) => args.join(' ')), [
    'worktree list --repo name:books-orca',
    `agent list --worktree id:${live.worktrees[0].id}`,
    `agent list --worktree id:${live.worktrees[1].id}`,
  ])
  assert.equal(board(live.worktrees, live.agents)[1].endsWith('done (dsh)'), true)
})

test('the wait ends at the first answer that is not working', () => {
  const working = () => stateOf(read('agents-working.json'), 'cli-board')
  const done = () => stateOf(read('agents-done.json'), 'cli-board')
  assert.deepEqual(waitFor([working, working, done]), { state: 'done', asks: 3 })
  assert.deepEqual(waitFor([working]), { state: 'working', asks: 1 })
  assert.equal(stateOf(read('agents-done.json'), 'main'), null)
})

test('both scripts run on the recorded answers', () => {
  const boardRun = spawnSync(process.execPath, ['scripts/board.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(boardRun.status, 0, boardRun.stderr)
  assert.match(boardRun.stdout, /cli-board\s+feature\/cli-board\s+done \(dsh\)/)
  const waitArgs = ['scripts/wait-for-agent.ts', 'cli-board', 'replay/agents-working.json', 'replay/agents-done.json']
  const waitRun = spawnSync(process.execPath, waitArgs, { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(waitRun.status, 0, waitRun.stderr)
  assert.match(waitRun.stdout, /cli-board: done after 2 recorded answers/)
})
// endregion
