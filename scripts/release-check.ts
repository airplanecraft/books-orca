// The check to run before this repository is published: tests, headers, chapter folders, tags, and no key.
// Book: Chapter 14, section 14.6
// Run: node scripts/release-check.ts   (in the root of the repository; exits 1 when a check fails)
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

// region: rules
export interface Line { ok: boolean; name: string; found: string }

/** Every file under the repository, with the folders a reader never gets left out. */
export function filesOf(root: string, skip = /^(node_modules|\.git|data)(\/|$)/): string[] {
  const walk = (folder: string): string[] => readdirSync(folder).flatMap((name) => {
    const path = join(folder, name)
    if (skip.test(relative(root, path))) return []
    return statSync(path).isDirectory() ? walk(path) : [relative(root, path)]
  })
  return walk(root).sort()
}

/** A source file opens with three comment lines: what it does, the chapter and section, and how to run it. */
export function headerProblem(file: string, text: string): string | null {
  // a shell script opens with its shebang line; the three comment lines follow it
  const lines = text.split('\n').slice(file.endsWith('.sh') ? 1 : 0)
  const comment = file.endsWith('.sh') ? '#' : '//'
  if (!lines[0]?.startsWith(`${comment} `)) return 'no first line saying what it does'
  if (!new RegExp(`^${comment} Book: Chapter \\d+, section \\d+\\.\\d+$`).test(lines[1] ?? '')) return 'second line is not "Book: Chapter N, section N.M"'
  if (!lines[2]?.startsWith(`${comment} Run: `)) return 'third line does not say how to run it'
  return null
}

const KEY = [/sk-[A-Za-z0-9]{20,}/, /(DEEPSEEK|OPENAI|ANTHROPIC)_API_KEY\s*=\s*['"]\w/]

/** The chapter tags a repository is missing, given the tags it has and the chapters the book ships. */
export function missingTags(have: string[], chapters: number): string[] {
  return Array.from({ length: chapters }, (_, i) => `ch${String(i + 1).padStart(2, '0')}-end`).filter((tag) => !have.includes(tag))
}

// endregion

// region: run
/** The five checks. `root` is the repository, `here` the folder to run the tests in. */
export function releaseCheck(root = '.', chapters = 13): Line[] {
  const files = filesOf(root)
  const sources = files.filter((file) => /\.(ts|sh)$/.test(file) && !file.startsWith('tests/') && !file.startsWith('solutions/'))
  const badHeaders = sources.filter((file) => headerProblem(file, readFileSync(join(root, file), 'utf8')))
  const withKey = files.filter((file) => KEY.some((re) => re.test(readFileSync(join(root, file), 'utf8'))))
  const folders = Array.from({ length: 15 }, (_, i) => `ch${String(i + 1).padStart(2, '0')}`).filter((folder) => !existsSync(join(root, folder, 'README.md')))
  // the suite is started with a mark in its environment, so the test that runs this check again skips itself
  const suiteEnv: NodeJS.ProcessEnv = { ...process.env, RELEASE_CHECK_NESTED: '1' }
  // inside another run of the suite, that marker would make this one report to its parent instead of printing
  delete suiteEnv.NODE_TEST_CONTEXT
  const tests = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'tests/*.test.ts'], { cwd: root, encoding: 'utf8', env: suiteEnv })
  const failed = Number((tests.stdout.match(/^# fail (\d+)$/m) ?? [])[1] ?? -1)
  const passed = Number((tests.stdout.match(/^# pass (\d+)$/m) ?? [])[1] ?? -1)
  const tags = spawnSync('git', ['-C', root, 'tag', '-l'], { encoding: 'utf8' })
  const missing = tags.status === 0 ? missingTags(tags.stdout.split('\n'), chapters) : []
  return [
    { ok: failed === 0 && passed > 0, name: 'The test suite passes', found: `${passed} pass, ${failed} fail` },
    { ok: badHeaders.length === 0, name: 'Every source file opens with its three lines', found: badHeaders.join(', ') || `${sources.length} files` },
    { ok: withKey.length === 0, name: 'No file looks like a key', found: withKey.join(', ') || 'none' },
    { ok: folders.length === 0, name: 'Every chapter folder has a README', found: folders.join(', ') || 'all 15' },
    { ok: tags.status !== 0 || missing.length === 0, name: 'Every chapter tag exists', found: tags.status === 0 ? missing.join(', ') || 'all there' : 'not a git repository, not checked' },
  ]
}
// endregion

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const lines = releaseCheck('.')
  for (const line of lines) console.log(`${line.ok ? 'ok   ' : 'FAIL '} ${line.name.padEnd(46)} ${line.found}`)
  process.exit(lines.some((line) => !line.ok) ? 1 : 0)
}
