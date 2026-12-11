// An MCP server with one tool, `overdue`: JSON-RPC over stdin and stdout, one message per line.
// Book: Chapter 15, section 15.3
// Run: node ch15/shelf-mcp.ts   (an agent starts it; SHELF_TODAY=YYYY-MM-DD fixes the date, DATA_DIR the records)
import { createInterface } from 'node:readline'
import { overdue } from '../src/loans.ts'
import { loadBooks, loadLoans, loadMembers } from '../src/store.ts'

/** The late loans as one JSON line each, with the book's title and the member's name. */
function overdueLines(): string {
  const today = process.env.SHELF_TODAY ?? new Date().toISOString().slice(0, 10)
  const books = loadBooks()
  const members = loadMembers()
  const late = overdue(loadLoans(), today).map((loan) => JSON.stringify({
    loan: loan.id,
    title: books.find((book) => book.id === loan.bookId)?.title ?? loan.bookId,
    member: members.find((member) => member.id === loan.memberId)?.name ?? loan.memberId,
    lentOn: loan.lentOn,
  }))
  return late.length > 0 ? late.join('\n') : `no loan is overdue on ${today}`
}

// region: tools
const TOOLS = [{
  name: 'overdue',
  description: 'The loans that are overdue today, with title and member',
  inputSchema: { type: 'object', properties: {} },
}]

type Params = Record<string, unknown>

/** The result for one request; undefined when there is no such method. */
function answer(method: string, params: Params): unknown {
  if (method === 'initialize') {
    return {
      // we answer in whatever protocol version the agent asked for
      protocolVersion: params.protocolVersion,
      capabilities: { tools: {} },
      serverInfo: { name: 'shelf', version: '1.0.0' },
    }
  }
  if (method === 'ping') return {}
  if (method === 'tools/list') return { tools: TOOLS }
  if (method === 'tools/call' && params.name === 'overdue') {
    return { content: [{ type: 'text', text: overdueLines() }] }
  }
  if (method === 'tools/call') {
    const text = `no tool ${String(params.name)}`
    return { content: [{ type: 'text', text }], isError: true }
  }
  return undefined
}
// endregion

// region: loop
// stdout carries the protocol and nothing else: a stray line there
// reaches the agent as a broken message.
const send = (message: object): void => {
  process.stdout.write(`${JSON.stringify(message)}\n`)
}
createInterface({ input: process.stdin }).on('line', (line) => {
  if (!line.trim()) return
  let message: { id?: number | string; method: string; params?: Params }
  try { message = JSON.parse(line) } catch {
    send({ jsonrpc: '2.0', id: null,
      error: { code: -32700, message: 'not JSON' } })
    return
  }
  // a notification, such as notifications/initialized, wants no answer
  if (message.id === undefined) return
  const result = answer(message.method, message.params ?? {})
  send(result === undefined
    ? { jsonrpc: '2.0', id: message.id,
      error: { code: -32601, message: `no method ${message.method}` } }
    : { jsonrpc: '2.0', id: message.id, result })
})
console.error('shelf: ready on stdin') // logs go to stderr
// endregion
