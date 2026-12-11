// Checks that a SOUL.md states the rules a bot needs before it gets a job.
// Book: Chapter 12, section 12.3
// Run: node ch12/soul.ts bot/OtterKeeper/SOUL.md
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// region: rules
/** One rule a soul should state, and a test for words that state it. */
export type SoulRule = {
  id: string
  why: string
  stated: (lines: string[]) => boolean
}

const anyLine = (test: (line: string) => boolean) =>
  (lines: string[]): boolean => lines.some(test)

export const RULES: SoulRule[] = [
  { id: 'purpose', why: 'the first line says what the bot looks after',
    stated: (lines) => /^[A-Z][^-].*\.$/.test(lines[0] ?? '') },
  { id: 'agent', why: 'workers start on the agent you chose',
    stated: anyLine((line) => /--agent \w+/.test(line)) },
  { id: 'workspace', why: 'workers start from the repo and branch you named',
    stated: anyLine((line) =>
      /--repo/.test(line) && /--base-branch/.test(line)) },
  { id: 'asks', why: 'it asks before it picks between ways to do a job',
    stated: anyLine((line) => /\bask/i.test(line) && /Needs you/.test(line)) },
  { id: 'no-ship', why: 'a person, not the bot, commits and merges',
    stated: anyLine((line) =>
      /\b(does not|do not|never|must not) (stage|commit|push|merge)/i
        .test(line)) },
  { id: 'reports', why: 'it says what happened where it was asked',
    stated: anyLine((line) => /\breport/i.test(line)) },
  { id: 'no-secrets', why: 'it never asks you for a token or a sign-in',
    stated: anyLine((line) =>
      /token|sign-in/i.test(line) && /\b(no|never|not)\b/i.test(line)) },
]
// endregion

// region: check
/** A rule, and whether the soul states it. */
export type Verdict = { rule: SoulRule; found: boolean }

export function checkSoul(text: string): Verdict[] {
  const lines = text.split('\n').filter((line) => line.trim() !== '')
  return RULES.map((rule) => ({ rule, found: rule.stated(lines) }))
}

/** One line per rule, then one line that counts them. */
export function reportOf(verdicts: Verdict[]): string[] {
  const lines = verdicts.map(({ rule, found }) =>
    `${found ? 'found  ' : 'missing'}  ${rule.id.padEnd(12)}${rule.why}`)
  const missing = verdicts.filter((verdict) => !verdict.found)
  const found = verdicts.length - missing.length
  const names = missing.map((verdict) => verdict.rule.id).join(', ')
  const tail = missing.length > 0 ? `; missing: ${names}` : ''
  return [...lines, `${found} of ${verdicts.length} rules found${tail}`]
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2]
  if (!file) {
    console.error('usage: node ch12/soul.ts <SOUL.md>')
    process.exit(2)
  }
  let text = ''
  try {
    text = readFileSync(file, 'utf8')
  } catch {
    console.error(`cannot read ${file}`)
    process.exit(1)
  }
  const verdicts = checkSoul(text)
  for (const line of reportOf(verdicts)) console.log(line)
  process.exit(verdicts.every((verdict) => verdict.found) ? 0 : 1)
}
