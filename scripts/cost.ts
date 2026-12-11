// What one agent session cost, read from the session's own log: every answer's tokens, priced by the hour.
// Book: Chapter 10, section 10.5
// Run: node scripts/cost.ts replay/session-events.jsonl   (a session.v4.jsonl.zstd file works too, with the zstd command)
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

export interface Usage { inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number }
export interface Answer { at: Date; usage: Usage }

// region: price
/** DeepSeek's list prices for deepseek-flash per million tokens, as its pricing
 *  page gave them on 8 December 2026. */
const PRICE = { hit: 0.006, miss: 0.3, output: 1.2 }

/** Peak hours by the clock of UTC: 01:00 to 04:00 and 06:00 to 10:00, Monday to
 *  Friday. */
export function isPeak(at: Date): boolean {
  const day = at.getUTCDay()
  const hour = at.getUTCHours()
  if (day === 0 || day === 6) return false
  return (hour >= 1 && hour < 4) || (hour >= 6 && hour < 10)
}

/** One answer in dollars: cache reads at the hit price, the rest of the input at
 *  the miss price, output apart. Off-peak every price is half. A cache write is
 *  billed like a miss. */
export function costOf(usage: Usage, peak: boolean): number {
  const miss = usage.inputTokens + usage.cacheWriteTokens
  const full = (usage.cacheReadTokens * PRICE.hit + miss * PRICE.miss
    + usage.outputTokens * PRICE.output) / 1e6
  return peak ? full : full / 2
}
// endregion

/** The answers of one session log, in order, with the model it asked for. */
export function answersOf(text: string): { model: string; answers: Answer[] } {
  const lines = text.split('\n').filter((line) => line.trim())
  const events = lines.map((line) => JSON.parse(line))
  const context = events.find((event) => event.type === 'request/context')
  const answers = events.filter((event) => event.type === 'assistant/message')
    .map((event) => ({ at: new Date(event.time), usage: event.data.usage }))
  return { model: context?.data.model ?? 'unknown', answers }
}

/** Dollars summed two ways: by the hour of each answer, and as if every answer
 *  had been off-peak. The token sums come along. */
export function total(answers: Answer[]): {
  byHour: number; offPeak: number; cacheRead: number; input: number
  output: number
} {
  const sum = { byHour: 0, offPeak: 0, cacheRead: 0, input: 0, output: 0 }
  for (const { at, usage } of answers) {
    sum.byHour += costOf(usage, isPeak(at))
    sum.offPeak += costOf(usage, false)
    sum.cacheRead += usage.cacheReadTokens
    sum.input += usage.inputTokens
    sum.output += usage.outputTokens
  }
  return sum
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const file = process.argv[2]
  if (!file) {
    console.error('usage: node scripts/cost.ts <session log: .jsonl or .zstd>')
    process.exit(2)
  }
  const text = file.endsWith('.zstd') ? execFileSync('zstd', ['-dc', file], { encoding: 'utf8', maxBuffer: 256 << 20 }) : readFileSync(file, 'utf8')
  const { model, answers } = answersOf(text)
  const sum = total(answers)
  console.log(`model ${model}, ${answers.length} answers`)
  if (!model.includes('flash')) console.log(`note: the prices are deepseek-flash's; this session asked for ${model}`)
  console.log('answer  cache hit    input   output  at (UTC)          price    usd')
  answers.forEach(({ at, usage }, i) => {
    const day = at.toISOString().slice(0, 16).replace('T', ' ')
    console.log(`${String(i + 1).padEnd(7)}${String(usage.cacheReadTokens).padStart(10)}${String(usage.inputTokens).padStart(8)}${String(usage.outputTokens).padStart(9)}  ${day}  ${isPeak(at) ? 'peak    ' : 'off-peak'}  ${costOf(usage, isPeak(at)).toFixed(4)}`)
  })
  console.log(`total: cache hit ${sum.cacheRead}, input ${sum.input}, output ${sum.output} tokens`)
  console.log(`cost by the hour of each answer: US$${sum.byHour.toFixed(4)}; all off-peak it would be US$${sum.offPeak.toFixed(4)}`)
}
