// Exercise 2 of chapter 14: a third brief, the report as CSV, and which file it shares with the route brief.
// Book: Chapter 14, section 14.11
// Run: node solutions/ch14_ex2.ts   (reads ch14/briefs/*.md; no Orca needed)
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { overlaps } from '../ch09/brief-overlap.ts'

const folder = join(dirname(fileURLToPath(import.meta.url)), '..', 'ch14', 'briefs')
const read = (name: string) => readFileSync(join(folder, `${name}.md`), 'utf8')

// region: ex2
/** A third brief: the same report as CSV, one more row in the table of src/routes.ts. */
export const CSV = `Monthly report, part 3: the report as CSV.

Files you may edit: src/routes.ts, tests/report-csv.test.ts
`

/** The shared files of the two real briefs plus the CSV one, in order of file name. */
export function sharedWithCsv(): string[] {
  const briefs = { core: read('core'), csv: CSV, route: read('route') }
  return overlaps(briefs).map(({ file, briefs: who }) => `${file}  named by ${who.join(' and ')}`)
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const line of sharedWithCsv()) console.log(line)
}
