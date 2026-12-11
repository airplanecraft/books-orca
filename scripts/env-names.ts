// Run the env-names script and print what it printed, with a count: the same list the agent's terminal would see.
// Book: Chapter 4, section 4.6
// Run: node scripts/env-names.ts
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// region: names
const here = dirname(fileURLToPath(import.meta.url))
const run = spawnSync('sh', [join(here, 'env-names.sh')], { encoding: 'utf8' })
const names = run.stdout.trim().split('\n')
console.log(`variables: ${names.length}`)
console.log(names.filter((name) => /^(PATH|HOME|SHELL|USER|LANG|TERM)$/.test(name)).join('\n'))
console.log(`DEEPSEEK_API_KEY present: ${names.includes('DEEPSEEK_API_KEY')}`)
// endregion
