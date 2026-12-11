// Two branches add a route at the same spot of one file: the first merges cleanly, the second conflicts.
// Book: Chapter 6, section 6.3
// Run: node ch06/conflict-demo.ts   (everything happens in a temporary folder; your clone is not touched)
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const ENV = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Eric W', GIT_AUTHOR_EMAIL: 'eric@example.invalid',
  GIT_COMMITTER_NAME: 'Eric W', GIT_COMMITTER_EMAIL: 'eric@example.invalid',
}
const repo = realpathSync(mkdtempSync(join(tmpdir(), 'conflict-demo-')))
const git = (...args: string[]) => spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', env: ENV })
const file = join(repo, 'routes.ts')
const route = (path: string): string => `  if (path === '${path}') return '${path}'\n`
const routes = (...paths: string[]): string =>
  `export function answer(path: string): string {\n${paths.map(route).join('')}  return 'not found'\n}\n`

// region: branches
// main knows /health; each branch adds one route right after it, as the two agents of chapter 3 did
writeFileSync(file, routes('/health'))
git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-q', '-m', 'Seed')
for (const [branch, path] of [['feature/overdue', '/loans/overdue'], ['feature/export', '/books.csv']]) {
  git('switch', '-q', '-c', branch, 'main')
  writeFileSync(file, routes('/health', path))
  git('commit', '-q', '-am', `Add ${path}`)
}
git('switch', '-q', 'main')
// endregion

// region: merges
for (const branch of ['feature/overdue', 'feature/export']) {
  const merge = git('merge', '--no-ff', '-m', `Merge ${branch}`, branch)
  console.log(`--- git merge ${branch}: exit ${merge.status}`)
  console.log(`${merge.stdout}${merge.stderr}`.trimEnd())
}
console.log('--- routes.ts now holds')
console.log(readFileSync(file, 'utf8').trimEnd())
// endregion

// region: resolve
// Both routes are wanted, so the resolution keeps both and drops the three marker lines.
writeFileSync(file, routes('/health', '/loans/overdue', '/books.csv'))
git('add', 'routes.ts')
const done = git('commit', '-q', '--no-edit')
console.log(`--- the resolution committed: exit ${done.status}`)
// git pads the graph with spaces; they are cut so the printed lines end cleanly
const graph = git('log', '--graph', '--format=%s').stdout.trimEnd().split('\n')
console.log(graph.map((line) => line.trimEnd()).join('\n'))
// endregion
