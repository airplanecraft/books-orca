// Which instruction files DeepSeek Harness gives the agent as a session starts, in order.
// Book: Chapter 7, section 7.2
// Run: node ch07/instruction-chain.ts [folder]   (where the agent starts; default: here)
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// region: candidates
// dsh 0.2.2-rc.5's defaults (the README of its agent-instructions package)
const BASE = ['AGENTS.md', 'CLAUDE.md'] // in every folder, root down
const LOCAL = ['AGENTS.local.md', 'CLAUDE.local.md'] // yours, after those
const MAX_BYTES = 65536 // each chain's budget; broad files go first
// endregion

export interface Found { path: string; bytes: number; note: string }

// region: root
/** The nearest folder, from `start` up, with a `.git` entry (a folder, or a
 *  file in a worktree). Without one, `start` itself. */
export function projectRoot(start: string): string {
  let folder = resolve(start)
  while (!existsSync(join(folder, '.git'))) {
    const parent = dirname(folder)
    if (parent === folder) return resolve(start)
    folder = parent
  }
  return folder
}
// endregion

// region: chain
/** One folder: base names, then local ones; a repeated text is skipped. */
function inFolder(folder: string): Found[] {
  const kept: string[] = []
  const found: Found[] = []
  for (const name of [...BASE, ...LOCAL]) {
    const path = join(folder, name)
    if (!existsSync(path)) continue
    const text = readFileSync(path, 'utf8')
    const note = kept.includes(text.trim())
      ? 'skipped: same text as above' : 'loaded'
    kept.push(text.trim())
    found.push({ path, bytes: Buffer.byteLength(text), note })
  }
  return found
}

/** Every folder from the project root down to `start`, broadest first. */
export function projectChain(start: string): Found[] {
  const root = projectRoot(start)
  const folders = [root]
  const parts = relative(root, resolve(start)).split(sep).filter(Boolean)
  for (const part of parts) folders.push(join(folders.at(-1)!, part))
  return folders.flatMap(inFolder)
}

/** The harness's own home first, then the folder several agents share. */
export function globalChain(): Found[] {
  const dsh = process.env.DSH_HOME ?? join(homedir(), '.dsh')
  const shared = process.env.DSH_AGENTS_HOME ?? join(homedir(), '.agents')
  return [join(dsh, 'AGENTS.md'), join(shared, 'AGENTS.md')]
    .filter((path) => existsSync(path))
    .map((path) => ({ path, bytes: readFileSync(path).length, note: 'loaded' }))
}
// endregion

// region: report
export function report(start: string): string {
  const root = projectRoot(start)
  const home = homedir()
  const shown = (path: string): string => path.startsWith(root)
    ? relative(root, path) || '.'
    : path.startsWith(home) ? `~${path.slice(home.length)}` : path
  const block = (title: string, files: Found[]): string[] => {
    const loaded = files.filter((file) => file.note === 'loaded')
    const total = loaded.reduce((sum, file) => sum + file.bytes, 0)
    const head = files.length ? `${total} of ${MAX_BYTES} bytes` : 'none'
    return [`${title}: ${head}`, ...files.map((file) =>
      `  ${shown(file.path).padEnd(22)} ${String(file.bytes).padStart(6)} bytes  ${file.note}`)]
  }
  return [...block('user-global', globalChain()),
    ...block(`project (root: ${shown(root)})`, projectChain(start))].join('\n')
}
// endregion

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  console.log(report(process.argv[2] ?? process.cwd()))
}
