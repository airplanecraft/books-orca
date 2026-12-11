// Exercise 2 of chapter 7: a second skill, add-test, and a catalog with nothing to fix.
// Book: Chapter 7, section 7.10
// Run: node solutions/ch07_ex2.ts   (everything happens in a temporary folder; your clone is not touched)
import { cpSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { report } from '../ch07/skill-catalog.ts'

// region: ex2
const SKILL = `---
name: add-test
description: How to add one test to ShelfOtter. Use it when a change has no test yet.
---

# Add a test to ShelfOtter

1. Put the test in tests/<module>.test.ts, next to the module it checks.
2. Use node:test, and give the test a name that says what it expects.
3. Run npm test and quote the \`# tests\`, \`# pass\` and \`# fail\` lines.
`
const project = realpathSync(mkdtempSync(join(tmpdir(), 'ex2-')))
const skills = join(project, '.agents', 'skills')
mkdirSync(join(skills, 'add-test'), { recursive: true })
writeFileSync(join(skills, 'add-test', 'SKILL.md'), SKILL)
// the book's own skill beside it, so the catalog lists two
cpSync(join(dirname(fileURLToPath(import.meta.url)), '..', '.agents', 'skills', 'add-endpoint'), join(skills, 'add-endpoint'), { recursive: true })
console.log(report(project))
// endregion
