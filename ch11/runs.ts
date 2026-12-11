// The run history of one automation as a table, from `orca automations runs --json`.
// Book: Chapter 11, section 11.5
// Run: node ch11/runs.ts replay/automation-runs.json   (or --live <automation id>, with Orca running)
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// region: table
/** The fields of one run that the table reads. */
export type AutomationRun = {
  runNumber: number; trigger: string; status: string
  scheduledFor: number; createdAt: number
  workspaceDisplayName: string | null
}

/** The runs in the text of `orca automations runs --json`, newest first. */
export function runsOf(text: string): AutomationRun[] {
  return JSON.parse(text).result.runs
}

/** Milliseconds as minutes and seconds, such as `3m38s`. */
export function lateness(milliseconds: number): string {
  const seconds = Math.round(milliseconds / 1000)
  return `${Math.floor(seconds / 60)}m${String(seconds % 60).padStart(2, '0')}s`
}

/** One line per run (its time in UTC, how it started, how late, its status,
 *  its workspace), then one line that counts the statuses. */
export function tableOf(runs: AutomationRun[]): string[] {
  if (runs.length === 0) return ['no runs yet']
  const cells = (values: Array<string | number>): string =>
    [4, 21, 11, 7, 18, 0].map((width, index) =>
      String(values[index]).padEnd(width)).join('').trimEnd()
  const counts = new Map<string, number>()
  const lines = runs.map((run) => {
    counts.set(run.status, (counts.get(run.status) ?? 0) + 1)
    const when = new Date(run.scheduledFor).toISOString()
    return cells([run.runNumber, when.slice(0, 19).replace('T', ' '),
      run.trigger, lateness(run.createdAt - run.scheduledFor), run.status,
      run.workspaceDisplayName ?? '-'])
  })
  const tally = [...counts].sort().map(([status, n]) => `${status} ${n}`)
  const noun = runs.length === 1 ? 'run' : 'runs'
  return [cells(['run', 'scheduled for (UTC)', 'how', 'late', 'status',
    'workspace']), ...lines, `${runs.length} ${noun}: ${tally.join(', ')}`]
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [source, id] = process.argv.slice(2)
  if (!source || (source === '--live' && !id)) {
    console.error('usage: node ch11/runs.ts <runs.json | --live <automation id>>')
    process.exit(2)
  }
  let text = ''
  try {
    text = source === '--live'
      ? execFileSync('orca', ['automations', 'runs', '--id', id, '--json'],
        { encoding: 'utf8', maxBuffer: 64 << 20 })
      : readFileSync(source, 'utf8')
  } catch {
    console.error(`cannot read ${source === '--live' ? 'the history from Orca' : source}`)
    process.exit(1)
  }
  for (const line of tableOf(runsOf(text))) console.log(line)
}
