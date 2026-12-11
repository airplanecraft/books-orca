// Before a worker gets a brief: does it say what a worker needs, with no choice left open?
// Book: Chapter 14, section 14.1
// Run: node ch14/brief-check.ts ch14/briefs/core.md   (exits 1 when an item is missing)
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// region: check
export interface Item { ok: boolean; name: string }

const FILES = 'Files you may edit:'
// a question left to the worker says "not decided yet" or "decide it yourself",
// or lists --options
const OPEN = /not decided yet|decide it yourself|--options/i

/** The eight things a brief has to say, each answered yes or no from its text. */
export function briefProblems(brief: string): Item[] {
  const has = (pattern: RegExp): boolean => pattern.test(brief)
  const files = brief.split('\n').find((line) => line.startsWith(FILES)) ?? ''
  const item = (name: string, ok: boolean): Item => ({ ok, name })
  return [
    item('has a goal', has(/^Goal:/m)),
    item('names the files it may edit', files.slice(FILES.length).trim() !== ''),
    item('puts its rules first', has(/these rules come before AGENTS\.md/)),
    item('asks for the three header lines', has(/Book: Chapter/)),
    item('sets a size limit', has(/under \d+ lines/)),
    item('forbids commit and push', has(/Do not stage, commit, or push/)),
    item('says when it is done', has(/^Done when:/m)),
    item('leaves no choice open', !has(OPEN)),
  ]
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2]
  if (!file) { console.error('usage: node ch14/brief-check.ts <brief.md>'); process.exit(2) }
  const items = briefProblems(readFileSync(file, 'utf8'))
  for (const item of items) console.log(`${item.ok ? 'ok     ' : 'missing'} ${item.name}`)
  process.exit(items.every((item) => item.ok) ? 0 : 1)
}
