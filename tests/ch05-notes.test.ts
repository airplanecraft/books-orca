// The notes script: Orca's message cut into notes, and what the script prints.
// Book: Chapter 5, section 5.5
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { notesOf, show } from '../scripts/notes.ts'

const recorded = JSON.parse(readFileSync(new URL('../replay/notes.json', import.meta.url), 'utf8')) as Record<string, { message: string; reply: string }>

// region: tests
test('a message with one note is one note: its file, its line, its words', () => {
  const [note] = notesOf(recorded.one.message)
  assert.equal(note.file, 'src/server.ts')
  assert.equal(note.line, '51')
  assert.ok(note.comment.startsWith('A fine vanishes'))
})

test('a message with two notes is two notes, in the order they were sent', () => {
  const notes = notesOf(recorded.two.message)
  assert.deepEqual(notes.map((note) => `${note.file}:${note.line}`), ['src/loans.ts:25', 'tests/loans.test.ts:39'])
})

test('the quotes inside a note keep the backslashes the message carried', () => {
  const [first] = notesOf(recorded.two.message)
  assert.ok(first.comment.includes('\\"the limit is five\\"'), first.comment)
})

test('a recording that is not there says so, and names the ones that are', () => {
  const text = show(recorded, 'none')
  assert.match(text, /^no recording named none; this file holds: one, two$/)
})

test('the reply of a recording is kept whole, with the count of the tests the agent claimed', () => {
  assert.match(show(recorded, 'two'), /\n\nVerification: `node --test 'tests\/\*\.test\.ts'` → \*\*66 pass, 0 fail\*\*/, )
})

test('run with no argument the script prints the one-note message and the reply', () => {
  const run = spawnSync(process.execPath, ['scripts/notes.ts'], { encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  assert.match(run.stdout, /^The agent received:\nFile: src\/server.ts\nLine: 51\nUser comment: "/)
  assert.match(run.stdout, /\nAs a list:\n1\. src\/server\.ts, line 51: A fine vanishes/)
  assert.match(run.stdout, /\nThe agent's reply:\nFixed\./)
})
// endregion
