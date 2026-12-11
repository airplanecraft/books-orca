// Exercise 1 of chapter 14: mend the agent's draft until the brief check passes.
// Book: Chapter 14, section 14.11
// Run: node solutions/ch14_ex1.ts   (reads ch14/draft-brief.md; no Orca needed)
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { briefProblems } from '../ch14/brief-check.ts'

const draftFile = join(dirname(fileURLToPath(import.meta.url)), '..', 'ch14', 'draft-brief.md')

// region: ex1
/** The draft with its open question decided, and the two missing rules added to the last paragraph. */
export function mend(draft: string): string {
  const decision = 'Decision: overdue is what overdue(loans, asOf) returns, the loans still overdue on asOf. '
    + 'A loan returned during the month, even late, is left out.'
  const rules = 'Open each new file with three comment lines like the other files: what it does, '
    + '"// Book: Chapter 14, section 14.1", and how to run it. Keep each file under 120 lines. '
  return draft.split('\n\n').map((paragraph) => {
    if (paragraph.startsWith('One point is not decided yet')) return decision
    return paragraph.replace('Do not stage, commit, or push.', `${rules}Do not stage, commit, or push.`)
  }).join('\n\n')
}

/** The names of the items a brief misses, in the order of the check. */
export const missingOf = (brief: string): string[] => briefProblems(brief).filter((item) => !item.ok).map((item) => item.name)
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const draft = readFileSync(draftFile, 'utf8')
  console.log(`draft: ${missingOf(draft).length} missing: ${missingOf(draft).join(', ')}`)
  console.log(`mended: ${missingOf(mend(draft)).length} missing`)
}
