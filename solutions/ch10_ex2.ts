// Exercise 2 of chapter 10: three working workspaces against Orca itself, from the memory snapshot.
// Book: Chapter 10, section 10.12
// Run: node solutions/ch10_ex2.ts   (reads replay/memory-three.json; no Orca needed)
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { memoryOf } from '../ch10/memory.ts'
import type { MemoryRow, Snapshot } from '../ch10/memory.ts'

// region: ex2
/** The largest of the named workspaces, their sum in MiB, and that sum as a multiple of Orca itself. */
export function against(snapshot: Snapshot, project: string, names: string[]): {
  largest: MemoryRow; sum: number; times: number
} {
  const { app, rows } = memoryOf(snapshot, project)
  const chosen = rows.filter((row) => names.includes(row.name))
  const largest = chosen.reduce((best, row) => (row.total > best.total ? row : best))
  const sum = chosen.reduce((running, row) => running + row.total, 0)
  return { largest, sum, times: sum / app.total }
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'replay', 'memory-three.json')
  const { largest, sum, times } = against(JSON.parse(readFileSync(file, 'utf8')), 'books-orca', ['watch-d', 'watch-e', 'watch-f'])
  console.log(`largest: ${largest.name}, ${largest.total} MiB (terminals ${largest.terminals}, chats ${largest.chats})`)
  console.log(`the three together: ${sum} MiB, ${times.toFixed(1)} times Orca itself`)
}
