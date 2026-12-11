// Print what an agent received when review notes were sent to it, from this chapter's recording, and what it replied.
// Book: Chapter 5, section 5.5
// Run: node scripts/notes.ts [one|two]   (one note on the fines change, two on the member limit; reads replay/, so it needs no Orca)
import { readFileSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// region: notes
export interface Note {
  file: string
  line: string
  comment: string
}

/** Orca puts every note that is sent into one message: three lines for each note,
 *  a blank line between two notes. */
export function notesOf(message: string): Note[] {
  const first = /^File: (.+)$/m
  const second = /^Line: (.+)$/m
  const third = /^User comment: "(.*)"$/m
  return message.trim().split('\n\n').map((block) => ({
    file: block.match(first)?.[1] ?? '',
    line: block.match(second)?.[1] ?? '',
    comment: block.match(third)?.[1] ?? '',
  }))
}
// endregion

/** A recording: the message Orca sent, and the agent's reply. */
export interface Recorded { message: string; reply: string }

/** One recording: its message, its notes as a list, and the agent's reply. */
export function show(recorded: Record<string, Recorded>, name: string): string {
  const rec = recorded[name]
  if (!rec) {
    const names = Object.keys(recorded).filter((key) => !key.startsWith('_'))
    return `no recording named ${name}; this file holds: ${names.join(', ')}`
  }
  const notes = notesOf(rec.message)
  const list = notes.map((note, at) =>
    `${at + 1}. ${note.file}, line ${note.line}: ${note.comment}`)
  const listText = list.join('\n')
  const head = `The agent received:\n${rec.message}\n\nAs a list:\n${listText}`
  return `${head}\n\nThe agent's reply:\n${rec.reply}`
}

// run as a program, also through a link: a clone reached through a link gives a path that is not the file's own
const isMain = (): boolean => {
  try {
    return !!process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
  } catch {
    return false
  }
}
if (isMain()) {
  // the two recordings of this chapter, as replay/notes.json holds them
  const recorded = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'replay', 'notes.json'), 'utf8'))
  console.log(show(recorded, process.argv[2] ?? 'one'))
}
