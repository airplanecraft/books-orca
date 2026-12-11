// The MCP server of chapter 15, spoken to by hand: three requests in, three answers out, and an error for the rest.
// Book: Chapter 15, section 15.3
// Run: node --test tests/ch15-mcp.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

/** A data folder of its own with fixed dates: one loan 30 days out, one 20, one 5, one returned. */
function dataFolder(): string {
  const dir = mkdtempSync(join(tmpdir(), 'ch15-mcp-'))
  const write = (name: string, value: unknown) => writeFileSync(join(dir, name), JSON.stringify(value))
  write('books.json', [
    { id: 'b3', title: 'The Master and Margarita', author: 'Mikhail Bulgakov' },
    { id: 'b7', title: 'The Remains of the Day', author: 'Kazuo Ishiguro' },
    { id: 'b1', title: 'The Shipping News', author: 'Annie Proulx' },
  ])
  write('members.json', [{ id: 'm1', name: 'Priya Raman' }, { id: 'm2', name: 'Tomás Herrera' }])
  write('loans.json', [
    { id: 'loan-1', bookId: 'b3', memberId: 'm2', lentOn: '2026-11-11', returnedOn: null },
    { id: 'loan-2', bookId: 'b7', memberId: 'm1', lentOn: '2026-11-21', returnedOn: null },
    { id: 'loan-3', bookId: 'b1', memberId: 'm1', lentOn: '2026-12-06', returnedOn: null },
    { id: 'loan-4', bookId: 'b1', memberId: 'm2', lentOn: '2026-10-01', returnedOn: '2026-10-09' },
  ])
  return dir
}

/** Send JSON-RPC lines to the server and read back the lines it answers with. */
function talk(...messages: object[]): { replies: Array<Record<string, any>>; stdout: string; status: number | null } {
  const run = spawnSync(process.execPath, ['ch15/shelf-mcp.ts'], {
    cwd: CODE_DIR,
    input: messages.map((message) => JSON.stringify(message)).join('\n') + '\n',
    env: { ...process.env, DATA_DIR: dataFolder(), SHELF_TODAY: '2026-12-11' },
    encoding: 'utf8',
  })
  const lines = run.stdout.split('\n').filter((line) => line.trim())
  return { replies: lines.map((line) => JSON.parse(line)), stdout: run.stdout, status: run.status }
}

const initialize = { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } } }

test('initialize names the server and echoes the protocol version; the notification gets no answer', () => {
  const { replies, status } = talk(initialize, { jsonrpc: '2.0', method: 'notifications/initialized' })
  assert.equal(status, 0)
  assert.equal(replies.length, 1)
  assert.equal(replies[0].id, 1)
  assert.equal(replies[0].result.protocolVersion, '2025-06-18')
  assert.deepEqual(replies[0].result.serverInfo, { name: 'shelf', version: '1.0.0' })
  assert.deepEqual(replies[0].result.capabilities, { tools: {} })
})

test('tools/list has one tool, overdue, which takes no arguments', () => {
  const { replies } = talk(initialize, { jsonrpc: '2.0', id: 2, method: 'tools/list' })
  const tools = replies[1].result.tools
  assert.deepEqual(tools.map((tool: { name: string }) => tool.name), ['overdue'])
  assert.equal(tools[0].inputSchema.type, 'object')
  assert.deepEqual(tools[0].inputSchema.properties, {})
})

test('tools/call overdue answers with the two late loans, oldest first, with title and member', () => {
  const { replies } = talk(initialize, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'overdue', arguments: {} } })
  const content = replies[1].result.content
  assert.equal(content.length, 1)
  assert.equal(content[0].type, 'text')
  const loans = content[0].text.split('\n').map((line: string) => JSON.parse(line))
  assert.equal(loans.length, 2)
  assert.deepEqual(loans[0], { loan: 'loan-1', title: 'The Master and Margarita', member: 'Tomás Herrera', lentOn: '2026-11-11' })
  assert.equal(loans[1].title, 'The Remains of the Day')
})

test('an unknown method gets the JSON-RPC error -32601, and stdout holds nothing but protocol lines', () => {
  const { replies, stdout } = talk(initialize, { jsonrpc: '2.0', id: 4, method: 'resources/list' })
  assert.equal(replies[1].id, 4)
  assert.equal(replies[1].error.code, -32601)
  assert.ok(stdout.trimEnd().split('\n').every((line) => JSON.parse(line).jsonrpc === '2.0'))
})
