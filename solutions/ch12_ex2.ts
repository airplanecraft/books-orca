// Exercise 2 of chapter 12: an eighth rule, scope, checked on top of the seven.
// Book: Chapter 12, section 12.12
// Run: node solutions/ch12_ex2.ts bot/OtterKeeper/SOUL.md   (no Orca needed)
//
// The answer to the second half of the exercise: the documentation's list of what Orca enforces has nothing about
// what a bot answers, so a scope line is only told to the bot. The closest enforced limit is Who can ask (section
// 12.8), which decides who may ask. Ask for approval and connecting only what the bot needs lower the risk, but the
// documentation says none of these settings is a guarantee (section 12.5).
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { checkSoul, reportOf } from '../ch12/soul.ts'
import type { SoulRule, Verdict } from '../ch12/soul.ts'

// region: ex2
/** The soul says what the bot will not answer. Only told, never enforced. */
export const SCOPE: SoulRule = {
  id: 'scope',
  why: 'it names what it will not answer (told, not enforced)',
  stated: (lines) => lines.some((line) =>
    /\bonly answer\b|\bdecline\b|\brefuse\b/i.test(line)),
}

export function checkWithScope(text: string): Verdict[] {
  const lines = text.split('\n').filter((line) => line.trim() !== '')
  return [...checkSoul(text), { rule: SCOPE, found: SCOPE.stated(lines) }]
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2] ?? 'bot/OtterKeeper/SOUL.md'
  for (const line of reportOf(checkWithScope(readFileSync(file, 'utf8')))) {
    console.log(line)
  }
}
