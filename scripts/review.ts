// Review what an agent left in a workspace: which files changed, how many lines in each, which the job never named.
// Book: Chapter 5, section 5.2
// Run: node scripts/review.ts "<the job you gave the agent>"   (in the workspace; needs git, no Orca, no key)
import { spawnSync } from 'node:child_process'
import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// region: review
export type Change = { path: string; status: string; plus: number; minus: number }

/** One entry per changed file: its status, and its plus and minus lines.
 *  `numstat` is what `git diff HEAD --numstat` prints: added, deleted, path.
 *  A file not in git yet has no row there. */
export function changedOf(status: string, numstat: string): Change[] {
  const rows = numstat.split('\n').filter((row) => row.includes('\t'))
  const counts = new Map(rows.map((row) => {
    const [plus, minus, path] = row.split('\t')
    return [path, [Number(plus), Number(minus)]] as [string, [number, number]]
  }))
  return status.split('\n').filter(Boolean).map((line) => {
    const path = line.slice(3).trim()
    const [plus, minus] = counts.get(path) ?? [0, 0]
    return { path, status: line.slice(0, 2), plus: plus || 0, minus: minus || 0 }
  })
}

/** The paths a job names: a slash and an extension, like src/fines.ts. */
export function namedOf(job: string): string[] {
  const bare = (word: string): string =>
    word.replace(/^['"(`]+/, '').replace(/['"`).,;:]+$/, '')
  const isPath = (word: string): boolean => /^[\w.-]+\/[\w./-]+\.\w+$/.test(word)
  return [...new Set(job.split(/\s+/).map(bare).filter(isPath))]
}

/** One line per changed file. One the job never named, or not in git yet, says so. */
export function reviewOf(status: string, stat: string, job: string): string[] {
  const named = namedOf(job)
  const lines = changedOf(status, stat).map((file) => {
    const unnamed = named.length > 0 && !named.includes(file.path)
    const marks = [
      file.status === '??' ? '  (new file)' : '',
      unnamed ? '  (not named in the job)' : '',
    ].join('')
    return `${file.status} ${file.path}  +${file.plus} -${file.minus}${marks}`
  })
  return lines.length ? lines : ['nothing changed']
}
// endregion

// run as a program, also through a link: a clone reached through a link gives a path that is not the file's own
const isMain = (): boolean => {
  try {
    return !!process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
  } catch {
    return false
  }
}
if (isMain()) {
  const git = (...args: string[]): string => spawnSync('git', args, { encoding: 'utf8' }).stdout
  const job = process.argv.slice(2).join(' ')
  // files that git does not track yet are listed one by one, each with all of its lines as added: git has no row for them
  const newFiles = git('ls-files', '-z', '--others', '--exclude-standard').split('\0').filter(Boolean)
  const tracked = git('status', '--porcelain').split('\n').filter((line) => line !== '' && !line.startsWith('??'))
  // a file that cannot be read counts zero
  const linesOf = (path: string): number => {
    try {
      return readFileSync(path, 'utf8').split('\n').length - 1
    } catch {
      return 0
    }
  }
  const status = [...tracked, ...newFiles.map((file) => `?? ${file}`)].join('\n')
  const numstat = git('diff', 'HEAD', '--numstat') + newFiles.map((file) => `${linesOf(file)}\t0\t${file}\n`).join('')
  console.log(reviewOf(status, numstat, job).join('\n'))
}
