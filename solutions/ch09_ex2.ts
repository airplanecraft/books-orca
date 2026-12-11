// Exercise 2 of chapter 9: a fourth brief, and which files two briefs now share.
// Book: Chapter 9, section 9.10
// Run: node solutions/ch09_ex2.ts   (reads ch09/briefs/*.md; no Orca needed)
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { overlaps } from '../ch09/brief-overlap.ts'

const folder = join(dirname(fileURLToPath(import.meta.url)), '..', 'ch09', 'briefs')
const read = (name: string) => readFileSync(join(folder, `${name}.md`), 'utf8')

// region: ex2
/** A fourth brief: list the new routes in the README, and say so on the home page. */
export const DOCS = `Reservations, part 4: the docs.

Files you may edit: README.md, src/pages.ts
`

/** The shared files of the three real briefs plus the fourth, in order of file name. */
export function sharedWithDocs(): string[] {
  const briefs = { api: read('api'), docs: DOCS, home: read('home'), tests: read('tests') }
  return overlaps(briefs).map(({ file, briefs: who }) => `${file}  named by ${who.join(' and ')}`)
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const line of sharedWithDocs()) console.log(line)
}
