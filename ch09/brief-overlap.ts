// Before you start workers: which files more than one task brief lets its worker edit. Those merges can conflict.
// Book: Chapter 9, section 9.2
// Run: node ch09/brief-overlap.ts   (reads ch09/briefs/*.md; or name another folder)
import { readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// region: overlap
const MARK = 'Files you may edit:'

/** The files one brief allows, from its line "Files you may edit: a, b". */
export function filesOf(brief: string): string[] {
  const line = brief.split('\n').find((text) => text.startsWith(MARK))
  if (!line) return []
  return line.slice(MARK.length).split(',').map((f) => f.trim()).filter(Boolean)
}

/** Each file that two or more briefs allow, with the briefs that name it. */
export function overlaps(briefs: Record<string, string>) {
  const byFile = new Map<string, string[]>()
  for (const [name, text] of Object.entries(briefs)) {
    for (const file of filesOf(text)) {
      byFile.set(file, [...(byFile.get(file) ?? []), name])
    }
  }
  return [...byFile].filter(([, names]) => names.length > 1)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([file, names]) => ({ file, briefs: names }))
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const here = dirname(fileURLToPath(import.meta.url))
  const folder = process.argv[2] ?? join(here, 'briefs')
  const names = readdirSync(folder).filter((f) => f.endsWith('.md')).sort().map((f) => basename(f, '.md'))
  const briefs = Object.fromEntries(names.map((n) => [n, readFileSync(join(folder, `${n}.md`), 'utf8')]))
  for (const name of names) console.log(`${name.padEnd(6)}  ${filesOf(briefs[name]).join(', ')}`)
  const shared = overlaps(briefs)
  if (shared.length === 0) console.log('no file is named by two briefs')
  for (const { file, briefs: who } of shared) {
    console.log(`${file}  named by ${who.join(' and ')}: the second merge may conflict`)
  }
}
