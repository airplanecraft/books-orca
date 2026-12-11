// The notes of the three exercises of chapter 5, and the shapes they describe.
// Book: Chapter 5, section 5.12
// Run: node --test 'tests/*.test.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { notesOf } from '../scripts/notes.ts'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const recorded = JSON.parse(readFileSync(join(CODE_DIR, 'replay', 'notes.json'), 'utf8')) as Record<string, { message: string }>

// region: tests
test('exercise 1: the note shows the script run from the clone, and the mark of a file the job never named', () => {
  // the note solutions/ch05_ex1.md is read directly, so a reader of this test sees the path
  const note = readFileSync(join(CODE_DIR, 'solutions/ch05_ex1.md'), 'utf8')
  assert.match(note, /node \.\.\/books-orca\/scripts\/review\.ts "Edit src\/app\.ts and add src\/new\.ts\."/)
  assert.match(note, /not named in the job/)
})

test('exercise 2: the note names the browser of the workspace and the command that reads the page', () => {
  // the note solutions/ch05_ex2.md
  const note = readFileSync(join(CODE_DIR, 'solutions/ch05_ex2.md'), 'utf8')
  // the script is run from the clone by its path, and the page comes from the workspace
  assert.match(note, /sh ~\/books-orca\/ch05\/page\.sh 3056 \//)
  assert.match(note, /orca snapshot/)
  assert.match(note, /git checkout ch05-end -- src\/pages\.ts/)
})

test('exercise 3: the note gives the shape of a note and of the message the agent receives', () => {
  // the note solutions/ch05_ex3.md describes a run in Orca, so only its text is checked here
  const note = readFileSync(join(CODE_DIR, 'solutions/ch05_ex3.md'), 'utf8')
  assert.match(note, /File:`?/)
  assert.match(note, /User comment:/)
  // and that shape is what the recording holds: two notes, three lines each
  assert.equal(notesOf(recorded.two.message).length, 2)
})
// endregion
