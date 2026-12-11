// Exercise 1 of chapter 10: the same answers, priced as if they had come on a Wednesday at 02:00 UTC.
// Book: Chapter 10, section 10.12
// Run: node solutions/ch10_ex1.ts   (reads replay/session-events.jsonl; no Orca needed)
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { answersOf, total } from '../scripts/cost.ts'
import type { Answer } from '../scripts/cost.ts'

// region: ex1
/** The same answers with every moment replaced by `when`. */
export function movedTo(answers: Answer[], when: string): Answer[] {
  return answers.map((answer) => ({ ...answer, at: new Date(when) }))
}

/** What the answers cost by the hour of each answer: once as recorded, once moved to `when`. */
export function recordedAndMoved(text: string, when: string): { recorded: number; moved: number } {
  const { answers } = answersOf(text)
  return { recorded: total(answers).byHour, moved: total(movedTo(answers, when)).byHour }
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'replay', 'session-events.jsonl')
  const { recorded, moved } = recordedAndMoved(readFileSync(file, 'utf8'), '2026-12-09T02:00:00Z')
  console.log(`as recorded (Tuesday 17:12 UTC):  US$${recorded.toFixed(4)}`)
  console.log(`at Wednesday 02:00 UTC (peak):    US$${moved.toFixed(4)}`)
}
