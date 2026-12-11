// What several agent sessions cost, one row each, from their session logs, with a total line.
// Book: Chapter 10, section 10.6
// Run: node ch10/spend-table.ts replay/parallel-a.jsonl replay/parallel-b.jsonl   (a .zstd log works too)
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { answersOf, total } from '../scripts/cost.ts'

// region: table
const KEYS = ['answers', 'cacheHit', 'input', 'output', 'byHour',
  'offPeak'] as const
type Key = (typeof KEYS)[number]
export type Row = { name: string } & Record<Key, number>

/** The workspace name in the folder of a session log (`...-books-orca-<name>--`),
 *  else the file's own name. */
export function nameOf(file: string): string {
  const folder = file.match(/-books-orca-([^/]+)--\//)
  return folder ? folder[1] : basename(file).replace(/\.(jsonl|zstd)$/, '')
}

/** One row from the text of a session log. The prices stay in scripts/cost.ts. */
export function rowOf(name: string, text: string): Row {
  const { answers } = answersOf(text)
  const sum = total(answers)
  return {
    name, answers: answers.length, cacheHit: sum.cacheRead, input: sum.input,
    output: sum.output, byHour: sum.byHour, offPeak: sum.offPeak,
  }
}

/** The table as lines: a header, one line per row, and a total line. */
export function tableOf(rows: Row[]): string[] {
  const widths = [8, 11, 8, 8, 13, 14]
  const cells = (values: Array<string | number>) =>
    String(values[0]).padEnd(12) + values.slice(1)
      .map((value, index) => String(value).padStart(widths[index])).join('')
  const line = (row: Row) => cells([row.name, row.answers, row.cacheHit,
    row.input, row.output, row.byHour.toFixed(4), row.offPeak.toFixed(4)])
  const sumOf = (key: Key) => rows.reduce((sum, row) => sum + row[key], 0)
  const all = Object.fromEntries(KEYS.map((key) => [key, sumOf(key)]))
  const head = ['session', 'answers', 'cache hit', 'input', 'output',
    'US$ by hour', 'US$ off-peak']
  return [cells(head), ...rows.map(line), line({ name: 'total', ...all } as Row)]
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2)
  if (files.length === 0) {
    console.error('usage: node ch10/spend-table.ts <session log> [<session log> ...]')
    process.exit(2)
  }
  const text = (file: string) => file.endsWith('.zstd')
    ? execFileSync('zstd', ['-dc', file], { encoding: 'utf8', maxBuffer: 256 << 20 })
    : readFileSync(file, 'utf8')
  const rows = files.map((file) => rowOf(nameOf(file), text(file)))
  for (const line of tableOf(rows)) console.log(line)
}
