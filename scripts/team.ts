// You as the coordinator: one orchestration Run, three tasks from the briefs in ch09/briefs/, a decision gate, two workers.
// Book: Chapter 9, section 9.3
// Run: node scripts/team.ts   (prints the commands, no Orca)   or   node scripts/team.ts --live name:books-orca [base-branch]
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// region: plan
/** One orca command: a name for the id it returns, and its arguments.
 * `<name>` in an argument stands for the id an earlier step returned. */
export interface Step { name: string; args: string[] }

const task = (name: string, title: string, deps: string[] = []): Step => ({
  name,
  args: ['orchestration', 'task-create', '--run', '<run>',
    '--task-title', title, '--spec-file', `ch09/briefs/${name}.md`,
    ...(deps.length ? ['--deps', JSON.stringify(deps.map((d) => `<${d}>`))] : []),
  ],
})
const worker = (task: string, workspace: string,
  repo: string, base: string): Step => ({
  name: `w-${task}`,
  args: ['orchestration', 'worker-start', '--task', `<${task}>`,
    '--worktree', 'new-top-level', '--repo', repo, '--name', workspace,
    '--base-branch', base, '--agent', 'dsh', '--setup', 'run'],
})

/** The Run, three tasks (tests wait for the other two), a gate, two workers. */
export function plan(repo: string, base = 'main'): Step[] {
  return [
    { name: 'run', args: ['orchestration', 'run-create',
      '--objective', 'Reservations: endpoints, a page, and tests'] },
    task('api', 'Reservations: endpoints'),
    task('home', 'Reservations: page from home'),
    task('tests', 'Reservations: HTTP tests', ['api', 'home']),
    { name: 'gate', args: ['orchestration', 'gate-create', '--task', '<tests>',
      '--question', 'Are both branches merged into feature/reservations?',
      '--options', '["yes","no"]'] },
    worker('api', 'resv-api', repo, base),
    worker('home', 'resv-home', repo, base),
  ]
}

// endregion

// region: after
/** What you type after the merge: answer the gate, start the third worker. */
export function afterMerge(repo: string): Step[] {
  return [
    { name: 'resolved', args: ['orchestration', 'gate-resolve',
      '--id', '<gate>', '--resolution', 'yes'] },
    worker('tests', 'resv-tests', repo, 'feature/reservations'),
  ]
}

/** Puts each id found so far in place of its `<name>`. */
export const fill = (args: string[], ids: Record<string, string>): string[] =>
  args.map((a) => a.replace(/<([a-z-]+)>/g, (all, n: string) => ids[n] ?? all))

/** One command as you would type it, quoted where the shell needs it. */
export const shown = (args: string[]): string => ['orca', ...args]
  .map((arg) => (/^[\w./:@=-]+$/.test(arg) ? arg : `'${arg}'`)).join(' ')
// endregion

type Ask = (args: string[]) => unknown
/** One command to the running Orca: its JSON receipt, without the envelope. */
const askOrca: Ask = (args) =>
  JSON.parse(execFileSync('orca', [...args, '--json'], { encoding: 'utf8' })).result

// region: live
/** The shallowest string in a receipt that starts with `prefix`:
 * a record's own id sits above the ids it points to. */
export function idIn(receipt: unknown, prefix: string): string | undefined {
  let level: unknown[] = [receipt]
  while (level.length) {
    const hit = level.find((v): v is string =>
      typeof v === 'string' && v.startsWith(prefix))
    if (hit) return hit
    level = level.flatMap((v) =>
      (v && typeof v === 'object' ? Object.values(v) : []))
  }
  return undefined
}

/** The ids later steps need; a Run or a task without one stops the script. */
const NEEDED: Record<string, string> = {
  run: 'run_', api: 'task_', home: 'task_', tests: 'task_',
}
const prefixOf = (name: string): string =>
  NEEDED[name] ?? (name === 'gate' ? 'gate_' : 'ctx_')

/** Runs the steps in order and prints the id each one returned. */
export function runLive(steps: Step[], ask: Ask = askOrca,
  say = (line: string): void => console.log(line)): Record<string, string> {
  const ids: Record<string, string> = {}
  for (const step of steps) {
    const id = idIn(ask(fill(step.args, ids)), prefixOf(step.name))
    if (!id && NEEDED[step.name]) {
      throw new Error(`${step.name}: no id in the receipt`)
    }
    if (id) ids[step.name] = id
    say(`${step.name.padEnd(8)}${id ?? '(no id in the receipt)'}`)
  }
  return ids
}
// endregion

/** `[--live] [repo] [base]`: the project the workers start in, and the branch they start from (default main). */
export function parseArgs(argv: string[]): { live: boolean; repo: string; base: string } {
  const live = argv[0] === '--live'
  const [repo = 'name:books-orca', base = 'main'] = live ? argv.slice(1) : argv
  return { live, repo, base }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { live, repo, base } = parseArgs(process.argv.slice(2))
  const ids = live ? runLive(plan(repo, base)) : {}
  if (!live) for (const step of plan(repo, base)) console.log(shown(step.args))
  console.log(live ? '\nafter you merge both branches into feature/reservations:' : '\nafter the merge:')
  for (const step of afterMerge(repo)) console.log(shown(fill(step.args, ids)))
}
