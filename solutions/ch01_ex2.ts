// Exercise 2 of chapter 1: the two writers append instead of rewriting, so nothing is lost.
// Book: Chapter 1, section 1.9
// Run: node solutions/ch01_ex2.ts
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// region: ex2
const base = mkdtempSync(join(tmpdir(), 'ch01-ex2-'))
async function appender(name: string, file: string, rounds: number): Promise<void> {
  for (let i = 1; i <= rounds; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 5))
    appendFileSync(file, `${name} line ${i}\n`)
  }
}
mkdirSync(join(base, 'shared')); writeFileSync(join(base, 'shared', 'notes.txt'), '')
await Promise.all([appender('overdue-agent', join(base, 'shared', 'notes.txt'), 5), appender('export-agent', join(base, 'shared', 'notes.txt'), 5)])
const lines = (await import('node:fs')).readFileSync(join(base, 'shared', 'notes.txt'), 'utf8').trim().split('\n')
console.log(`one folder, 10 appends: ${lines.length} lines kept`)
// endregion
rmSync(base, { recursive: true, force: true })
