// Exercise 1 of chapter 7: a second AGENTS.md in a subfolder adds one line to the instruction chain.
// Book: Chapter 7, section 7.10
// Run: node solutions/ch07_ex1.ts   (everything happens in a temporary folder; your clone is not touched)
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { report } from '../ch07/instruction-chain.ts'

// region: ex1
// a project root is a folder with a `.git` entry; the harness homes point at empty folders
const root = realpathSync(mkdtempSync(join(tmpdir(), 'ex1-')))
process.env.DSH_HOME = join(root, 'home-dsh')
process.env.DSH_AGENTS_HOME = join(root, 'home-agents')
const project = join(root, 'project')
mkdirSync(join(project, '.git'), { recursive: true })
mkdirSync(join(project, 'src'))
writeFileSync(join(project, 'AGENTS.md'), '# Rules\n\n- Run npm test after a change.\n')

console.log('--- the agent starts in src/, one AGENTS.md')
console.log(report(join(project, 'src')))
writeFileSync(join(project, 'src', 'AGENTS.md'), '# Rules for src\n\n- Logic lives in its own module.\n')
console.log('--- the agent starts in src/, two AGENTS.md')
console.log(report(join(project, 'src')))
// endregion
