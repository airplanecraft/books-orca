// Two writers on one checkout, then on two: why a shared folder loses work.
// Book: Chapter 1, section 1.6
// Run: node ch01/concurrent-edits.ts   (in a temporary folder of its own)
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const base = mkdtempSync(join(tmpdir(), 'concurrent-edits-'))

// region: shared
/** Two agents append to the same file, with a pause between rounds. */
async function agent(name: string, file: string, rounds: number): Promise<void> {
  for (let i = 1; i <= rounds; i += 1) {
    const before = readFileSync(file, 'utf8')
    await new Promise((resolve) => setTimeout(resolve, 5))
    writeFileSync(file, `${before}${name} line ${i}\n`)
  }
}
mkdirSync(join(base, 'shared'))
const file = join(base, 'shared', 'notes.txt')
writeFileSync(file, '')
await Promise.all([
  agent('overdue-agent', file, 5), agent('export-agent', file, 5)])
const shared = readFileSync(file, 'utf8').trim().split('\n')
console.log(`one folder, 10 writes: ${shared.length} lines kept`)
// endregion

// region: separate
// The same two writers, one folder each: nothing is lost, because
// nothing is shared.
const noteOf = (folder: string) => join(base, folder, 'notes.txt')
for (const folder of ['overdue', 'export']) {
  mkdirSync(join(base, folder))
  writeFileSync(noteOf(folder), '')
}
await Promise.all([
  agent('overdue-agent', noteOf('overdue'), 5),
  agent('export-agent', noteOf('export'), 5)])
const lines = (folder: string) =>
  readFileSync(noteOf(folder), 'utf8').trim().split('\n').length
console.log(`two folders: ${lines('overdue')} lines in overdue/notes.txt,`)
console.log(`${lines('export')} in export/notes.txt`)
// endregion

rmSync(base, { recursive: true, force: true })
