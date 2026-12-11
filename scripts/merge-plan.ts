// Before you merge several branches: the files each one changed, and the files more than one of them changed.
// Book: Chapter 6, section 6.1
// Run: node scripts/merge-plan.ts [base]   (in the main checkout; the base is main unless you name another)
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8' }).trim()
const linesOf = (text: string): string[] => text.split('\n').filter((line) => line !== '')

// region: changed
/** Every local branch not yet merged into the base, with the files it changed since it left the base.
 *  `base...branch` (three dots) compares with the commit where the branch started, so work that landed on
 *  the base later does not count as the branch's. */
export function changedFiles(cwd: string, base: string): Map<string, string[]> {
  const branches = linesOf(git(cwd, 'branch', '--no-merged', base, '--format=%(refname:short)'))
  const changes = new Map<string, string[]>()
  for (const branch of branches.sort()) {
    changes.set(branch, linesOf(git(cwd, 'diff', '--name-only', `${base}...${branch}`)).sort())
  }
  return changes
}
// endregion

// region: overlaps
/** The files that two or more branches changed, each with the branches that changed it.
 *  A file on this list may conflict when the second of those branches is merged; a file off it cannot. */
export function overlaps(changes: Map<string, string[]>): Map<string, string[]> {
  const byFile = new Map<string, string[]>()
  for (const [branch, files] of changes) {
    for (const file of files) byFile.set(file, [...(byFile.get(file) ?? []), branch])
  }
  return new Map([...byFile].filter(([, branches]) => branches.length > 1).sort(([a], [b]) => a.localeCompare(b)))
}
// endregion

// region: report
export function report(changes: Map<string, string[]>): string {
  if (changes.size === 0) return 'every local branch is merged already'
  const lines = [...changes].map(([branch, files]) => `${branch}: ${files.length} file(s): ${files.join(', ')}`)
  const shared = overlaps(changes)
  lines.push('')
  if (shared.size === 0) lines.push('no file is changed by more than one branch: the merges cannot conflict')
  for (const [file, branches] of shared) {
    lines.push(`${file} is changed by ${branches.join(', ')}: may conflict`)
  }
  return lines.join('\n')
}
// endregion

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const base = process.argv[2] ?? 'main'
  console.log(report(changedFiles(process.cwd(), base)))
}
