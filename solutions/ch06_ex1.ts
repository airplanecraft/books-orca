// Exercise 1 of chapter 6: two routes added at different places of one file merge without a conflict.
// Book: Chapter 6, section 6.11
// Run: node solutions/ch06_ex1.ts   (everything happens in a temporary folder; your clone is not touched)
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const ENV = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Eric W', GIT_AUTHOR_EMAIL: 'eric@example.invalid',
  GIT_COMMITTER_NAME: 'Eric W', GIT_COMMITTER_EMAIL: 'eric@example.invalid',
}
const repo = realpathSync(mkdtempSync(join(tmpdir(), 'ex1-')))
const git = (...args: string[]) => spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', env: ENV })
const file = join(repo, 'routes.ts')
const route = (path: string): string => `  if (path === '${path}') return '${path}'\n`
const routes = (...paths: string[]): string =>
  `export function answer(path: string): string {\n${paths.map(route).join('')}  return 'not found'\n}\n`

// region: ex1
// main knows three routes. One branch adds a route after the first, the other after the last:
// the route in the middle is a line that neither branch changed, and it keeps the two changes apart,
// so git can join them without help. In the demo of section 6.3 both routes went in at the same spot.
writeFileSync(file, routes('/health', '/books', '/members'))
git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-q', '-m', 'Seed')
const edits: Array<[string, string[]]> = [
  ['feature/overdue', ['/health', '/loans/overdue', '/books', '/members']],
  ['feature/export', ['/health', '/books', '/members', '/books.csv']],
]
for (const [branch, paths] of edits) {
  git('switch', '-q', '-c', branch, 'main')
  writeFileSync(file, routes(...paths))
  git('commit', '-q', '-am', `Edit for ${branch}`)
}
git('switch', '-q', 'main')
for (const [branch] of edits) {
  const merge = git('merge', '--no-ff', '-m', `Merge ${branch}`, branch)
  console.log(`--- git merge ${branch}: exit ${merge.status}`)
}
console.log(readFileSync(file, 'utf8').trimEnd())
// endregion
