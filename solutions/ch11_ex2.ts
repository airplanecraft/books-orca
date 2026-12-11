// Exercise 2 of chapter 11: the runs of the recorded history that opened no workspace.
// Book: Chapter 11, section 11.10
// Run: node solutions/ch11_ex2.ts   (reads replay/automation-runs.json; no Orca needed)
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runsOf } from '../ch11/runs.ts'
import type { AutomationRun } from '../ch11/runs.ts'

// region: ex2
/** The runs that opened no workspace: Orca stopped them before it made one. */
export function withoutWorkspace(runs: AutomationRun[]): AutomationRun[] {
  return runs.filter((run) => run.workspaceDisplayName === null)
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'replay', 'automation-runs.json')
  const runs = runsOf(readFileSync(file, 'utf8'))
  const skipped = withoutWorkspace(runs)
  for (const run of skipped) {
    const when = new Date(run.scheduledFor).toISOString().slice(0, 19).replace('T', ' ')
    console.log(`run ${run.runNumber}: ${run.status}, ${run.trigger}, ${when} UTC`)
  }
  console.log(`${skipped.length} of ${runs.length} runs opened no workspace`)
}
