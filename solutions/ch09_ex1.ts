// Exercise 1 of chapter 9: the tests task waits only for the endpoints task.
// Book: Chapter 9, section 9.10
// Run: node solutions/ch09_ex1.ts   (prints the nine commands; no Orca needed)
import { fileURLToPath } from 'node:url'
import { afterMerge, plan, shown } from '../scripts/team.ts'
import type { Step } from '../scripts/team.ts'

// region: ex1
/** The same steps, with the dependency list of the tests task cut down to the endpoints task. */
export function onlyApi(steps: Step[]): Step[] {
  return steps.map((step) => {
    if (step.name !== 'tests') return step
    const args = [...step.args]
    args[args.indexOf('--deps') + 1] = JSON.stringify(['<api>'])
    return { ...step, args }
  })
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const step of onlyApi(plan('name:books-orca'))) console.log(shown(step.args))
  for (const step of afterMerge('name:books-orca')) console.log(shown(step.args))
}
