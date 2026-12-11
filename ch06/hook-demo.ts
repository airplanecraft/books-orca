// The book's pre-commit hook at work, without Orca: a commit refused twice, then let through once the lines are fixed.
// Book: Chapter 6, section 6.4
// Run: node ch06/hook-demo.ts   (everything happens in a temporary folder; your clone is not touched)
import { spawnSync } from 'node:child_process'
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
// a name of its own and no settings of yours, so the result never depends on your git
const ENV = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Eric W', GIT_AUTHOR_EMAIL: 'eric@example.invalid',
  GIT_COMMITTER_NAME: 'Eric W', GIT_COMMITTER_EMAIL: 'eric@example.invalid',
}

// region: setup
const repo = join(realpathSync(mkdtempSync(join(tmpdir(), 'hook-demo-'))), 'repo')
mkdirSync(join(repo, '.githooks'), { recursive: true })
copyFileSync(join(CODE_DIR, '.githooks', 'pre-commit'), join(repo, '.githooks', 'pre-commit'))
chmodSync(join(repo, '.githooks', 'pre-commit'), 0o755) // git runs a hook only if it may execute it
const git = (...args: string[]) => spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', env: ENV })
git('init', '-q', '-b', 'main')
// one setting turns the hook on: the folder git looks in before every commit
git('config', 'core.hooksPath', '.githooks')
// endregion

// region: attempts
/** Write the file, stage it, try to commit, and print what came back. */
function attempt(title: string, text: string): void {
  writeFileSync(join(repo, 'note.ts'), text)
  git('add', '-A')
  const commit = git('commit', '-q', '-m', title)
  console.log(`--- ${title}: exit ${commit.status}`)
  // the hook prints to both streams; the folder name is the same every time
  // git repeats the faulty line; its trailing spaces are shown as <space> so a reader can see them
  const said = `${commit.stdout}${commit.stderr}`.replaceAll(repo, '<repo>').trimEnd()
    .split('\n').map((line) => line.replace(/ +$/, (spaces) => '<space>'.repeat(spaces.length))).join('\n')
  if (said) console.log(said)
}
attempt('a line that ends in two spaces', "export const name = 'ShelfOtter'  \n")
attempt('a conflict marker left in', "<<<<<<< HEAD\nexport const name = 'ShelfOtter'\n")
attempt('the lines fixed', "export const name = 'ShelfOtter'\n")
console.log(`commits on main: ${git('rev-list', '--count', 'main').stdout.trim()}`)
// endregion
