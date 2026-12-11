// Exercise 1 of chapter 15: a copy of the shelf server with a second tool, loans_out, for every loan not yet returned.
// Book: Chapter 15, section 15.11
// Run: node solutions/ch15_ex1.ts   (it waits for JSON lines on stdin, as ch15/shelf-mcp.ts does)
import { createInterface } from 'node:readline'
import { overdue } from '../src/loans.ts'
import { loadBooks, loadLoans, loadMembers, type Loan } from '../src/store.ts'

/** The given loans as one JSON line each, with the book's title and the member's name. */
function describe(loans: Loan[], none: string): string {
  const books = loadBooks()
  const members = loadMembers()
  const lines = loans.map((loan) => JSON.stringify({
    loan: loan.id,
    title: books.find((book) => book.id === loan.bookId)?.title ?? loan.bookId,
    member: members.find((member) => member.id === loan.memberId)?.name ?? loan.memberId,
    lentOn: loan.lentOn,
  }))
  return lines.length > 0 ? lines.join('\n') : none
}

const today = process.env.SHELF_TODAY ?? new Date().toISOString().slice(0, 10)

// region: ex1
const TOOLS = [
  { name: 'overdue', description: 'The loans that are overdue today, with title and member', inputSchema: { type: 'object', properties: {} } },
  { name: 'loans_out', description: 'Every loan not yet returned, with title and member', inputSchema: { type: 'object', properties: {} } },
]

function textOf(name: unknown): string | undefined {
  if (name === 'overdue') return describe(overdue(loadLoans(), today), `no loan is overdue on ${today}`)
  if (name === 'loans_out') return describe(loadLoans().filter((loan) => loan.returnedOn === null), 'no loan is out')
  return undefined
}
// endregion

function answer(method: string, params: Record<string, unknown>): unknown {
  if (method === 'initialize') {
    return { protocolVersion: params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'shelf', version: '1.0.0' } }
  }
  if (method === 'tools/list') return { tools: TOOLS }
  if (method === 'tools/call') {
    const text = textOf(params.name)
    return text === undefined
      ? { content: [{ type: 'text', text: `no tool ${String(params.name)}` }], isError: true }
      : { content: [{ type: 'text', text }] }
  }
  return undefined
}

const send = (message: object): void => {
  process.stdout.write(`${JSON.stringify(message)}\n`)
}
createInterface({ input: process.stdin }).on('line', (line) => {
  if (!line.trim()) return
  const message = JSON.parse(line) as { id?: number; method: string; params?: Record<string, unknown> }
  if (message.id === undefined) return
  const result = answer(message.method, message.params ?? {})
  send(result === undefined
    ? { jsonrpc: '2.0', id: message.id, error: { code: -32601, message: `no method ${message.method}` } }
    : { jsonrpc: '2.0', id: message.id, result })
})
