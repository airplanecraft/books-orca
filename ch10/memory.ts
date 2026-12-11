// The memory Orca and one project's workspaces hold, from a snapshot of `orca diagnostics memory`.
// Book: Chapter 10, section 10.6
// Run: node ch10/memory.ts replay/memory-three.json books-orca   (or --live books-orca, with Orca running)
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** The parts of `orca diagnostics memory --json` that this script reads. */
export type Snapshot = { result: {
  app: Part & { main: Part; renderer: Part; other: Part }
  worktrees: Array<Part & { repoName: string; worktreeName: string
    sessions?: Part[]; chats?: Part[] }>
  host: { totalMemory: number; availableMemory: number }
} }

// region: memory
type Part = { memory: number }
export type MemoryRow = { name: string; terminals: number; chats: number
  total: number }

/** Bytes as whole MiB (1 MiB = 1,048,576 bytes). */
export const mib = (bytes: number): number => Math.round(bytes / 1048576)
const sumOf = (items: Part[] = []): number =>
  items.reduce((sum, item) => sum + item.memory, 0)

/** Orca's own processes, and a row for each workspace of the named project:
 *  its terminals, its chats, and the whole. Other projects are left out. */
export function memoryOf(snapshot: Snapshot, project: string): {
  app: { main: number; renderer: number; other: number; total: number }
  rows: MemoryRow[]
  machine: { total: number; available: string }
} {
  const { app, worktrees, host } = snapshot.result
  const mine = worktrees.filter((tree) => tree.repoName === project)
  const rows = mine.map((tree) => ({
    name: tree.worktreeName,
    terminals: mib(sumOf(tree.sessions)),
    chats: mib(sumOf(tree.chats)),
    total: mib(tree.memory),
  }))
  return {
    app: {
      main: mib(app.main.memory),
      renderer: mib(app.renderer.memory),
      other: mib(app.other.memory),
      total: mib(app.memory),
    },
    rows,
    machine: {
      total: Math.round(host.totalMemory / 2 ** 30),
      available: (host.availableMemory / 2 ** 30).toFixed(1),
    },
  }
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [source, project] = process.argv.slice(2)
  if (!source || !project) {
    console.error('usage: node ch10/memory.ts <snapshot.json | --live> <project name>')
    process.exit(2)
  }
  // one full sweep of the machine's processes: ask when you need a reading, not in a loop
  const text = source === '--live'
    ? execFileSync('orca', ['diagnostics', 'memory', '--json'], { encoding: 'utf8', maxBuffer: 64 << 20 })
    : readFileSync(source, 'utf8')
  const { app, rows, machine } = memoryOf(JSON.parse(text), project)
  const cells = (name: string, ...numbers: Array<string | number>) =>
    name.padEnd(12) + numbers.map((value) => String(value).padStart(9)).join('')
  console.log(`Orca itself: ${app.total} MiB (main ${app.main}, renderer ${app.renderer}, other ${app.other})`)
  console.log(`machine: ${machine.total} GiB, ${machine.available} GiB available`)
  if (rows.length === 0) console.log(`no workspace of the project ${project} in this snapshot`)
  else console.log(cells('workspace', 'terminals', 'chats', 'total'))
  for (const row of rows) console.log(cells(row.name, row.terminals, row.chats, row.total))
}
