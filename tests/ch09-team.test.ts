// The chapter 9 scripts offline: the files two briefs share, the coordinator's commands in order, and the ids carried between them.
// Book: Chapter 9, section 9.3
// Run: node --test tests/ch09-team.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { filesOf, overlaps } from '../ch09/brief-overlap.ts'
import { afterMerge, fill, idIn, parseArgs, plan, runLive, shown } from '../scripts/team.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const brief = (name: string) => readFileSync(join(CODE_DIR, 'ch09', 'briefs', `${name}.md`), 'utf8')

test('the endpoints brief and the page brief both name src/routes.ts, and nothing else is shared', () => {
  assert.deepEqual(filesOf(brief('api')), ['src/reservations.ts', 'src/routes.ts', 'tests/reservations.test.ts'])
  assert.deepEqual(overlaps({ api: brief('api'), home: brief('home'), tests: brief('tests') }),
    [{ file: 'src/routes.ts', briefs: ['api', 'home'] }])
  assert.deepEqual(filesOf('no such line'), [])
})

test('the plan makes the Run first, the tests task waits for the other two, and the gate holds it', () => {
  const steps = plan('name:books-orca')
  assert.deepEqual(steps.map((step) => step.name), ['run', 'api', 'home', 'tests', 'gate', 'w-api', 'w-home'])
  const tests = steps[3].args
  assert.equal(tests[tests.indexOf('--deps') + 1], '["<api>","<home>"]')
  assert.equal(steps[4].args[steps[4].args.indexOf('--task') + 1], '<tests>')
  for (const start of steps.slice(5)) {
    assert.equal(start.args[start.args.indexOf('--base-branch') + 1], 'main')
    assert.equal(start.args[start.args.indexOf('--agent') + 1], 'dsh')
  }
  // an optional base branch: the two first workers start from it, the third still from feature/reservations
  assert.deepEqual(parseArgs(['--live', 'name:x', 'ch09-start']), { live: true, repo: 'name:x', base: 'ch09-start' })
  assert.deepEqual(parseArgs(['name:x']), { live: false, repo: 'name:x', base: 'main' })
  for (const start of plan('name:x', 'ch09-start').slice(5)) {
    assert.equal(start.args[start.args.indexOf('--base-branch') + 1], 'ch09-start')
  }
  const third = afterMerge('name:books-orca')[1].args
  assert.equal(third[third.indexOf('--base-branch') + 1], 'feature/reservations')
})

test('ids fill their places, and a command is shown with quotes only where the shell needs them', () => {
  assert.deepEqual(fill(['--deps', '["<api>","<home>"]'], { api: 'task_a', home: 'task_b' }), ['--deps', '["task_a","task_b"]'])
  assert.deepEqual(fill(['<gate>'], {}), ['<gate>'])
  assert.equal(shown(['orchestration', 'run-create', '--objective', 'two words']),
    "orca orchestration run-create --objective 'two words'")
})

test("a receipt's own id is found before the ids it points to", () => {
  const receipt = { task: { id: 'task_own', deps: ['task_other'] }, next: 'run task-list' }
  assert.equal(idIn(receipt, 'task_'), 'task_own')
  assert.equal(idIn({ result: { nothing: 1 } }, 'run_'), undefined)
})

test('live, each command gets the ids of the steps before it, and a task with no id stops the script', () => {
  const asked: string[] = []
  const lines: string[] = []
  const ids = runLive(plan('name:books-orca').slice(0, 4), (args) => {
    asked.push(args.join(' '))
    return asked.length === 1 ? { run: { id: 'run_1' } } : { task: { id: `task_${asked.length}` } }
  }, (line) => lines.push(line))
  assert.deepEqual(ids, { run: 'run_1', api: 'task_2', home: 'task_3', tests: 'task_4' })
  assert.match(asked[3], /--run run_1 .*--deps \["task_2","task_3"\]/)
  assert.equal(lines[0], 'run     run_1')
  assert.throws(() => runLive(plan('x').slice(0, 1), () => ({}), () => {}), /run: no id/)
  // a worker-start receipt names the task too; the dispatch id is the one that starts ctx_
  assert.deepEqual(runLive(plan('x').slice(5, 6), () => ({ taskId: 'task_1', dispatchId: 'ctx_1' }), () => {}), { 'w-api': 'ctx_1' })
})

test('both scripts run offline and print what the book shows', () => {
  const overlap = spawnSync(process.execPath, ['ch09/brief-overlap.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(overlap.status, 0, overlap.stderr)
  assert.match(overlap.stdout, /src\/routes\.ts {2}named by api and home/)
  const team = spawnSync(process.execPath, ['scripts/team.ts'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(team.status, 0, team.stderr)
  assert.equal(team.stdout.split('\n').filter((line) => line.startsWith('orca ')).length, 9)
  const based = spawnSync(process.execPath, ['scripts/team.ts', 'name:x', 'ch09-start'], { cwd: CODE_DIR, encoding: 'utf8' })
  assert.equal(based.status, 0, based.stderr)
  assert.equal(based.stdout.split('\n').filter((line) => line.includes('--base-branch ch09-start')).length, 2)
})
