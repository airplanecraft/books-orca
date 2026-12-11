// The counting proxy of chapter 15 in front of a fake model: the answer passes through unchanged and one line is printed.
// Book: Chapter 15, section 15.1
// Run: node --test tests/ch15-proxy.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { createInterface } from 'node:readline'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

/** What a model endpoint streams back: the start with the input counts, then the text, then the output count. */
const EVENTS = [
  'event: message_start',
  'data: {"type":"message_start","message":{"model":"deepseek-flash","usage":{"input_tokens":120,"cache_read_input_tokens":3000,"output_tokens":1}}}',
  '',
  'event: content_block_delta',
  'data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"src/routes.ts"}}',
  '',
  'event: message_delta',
  'data: {"type":"message_delta","delta":{"stop_reason":"end_turn"},"usage":{"output_tokens":42}}',
  '',
].join('\n')

test('one request goes through unchanged and is counted on one line; Ctrl-C prints the total', { timeout: 15_000 }, async (t) => {
  const seen: Array<{ path: string; body: string }> = []
  const upstream = createServer((request, response) => {
    let body = ''
    request.on('data', (chunk) => { body += chunk })
    request.on('end', () => {
      seen.push({ path: request.url ?? '', body })
      response.writeHead(200, { 'content-type': 'text/event-stream' })
      response.end(EVENTS)
    })
  })
  await new Promise<void>((resolve) => upstream.listen(0, '127.0.0.1', resolve))
  const upstreamPort = (upstream.address() as { port: number }).port

  const proxy = spawn(process.execPath, ['ch15/count-proxy.ts', '0'], {
    cwd: CODE_DIR,
    env: { ...process.env, COUNT_UPSTREAM: `http://127.0.0.1:${upstreamPort}/anthropic` },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  t.after(() => { proxy.kill(); upstream.close() })
  const lines = createInterface({ input: proxy.stdout })[Symbol.asyncIterator]()
  const first = (await lines.next()).value as string
  const match = /^listening on http:\/\/127\.0\.0\.1:(\d+)$/.exec(first)
  assert.ok(match, first)

  const request = { model: 'deepseek-flash', system: [{ type: 'text', text: 'x', cache_control: { type: 'ephemeral' } }], messages: [] }
  const reply = await fetch(`http://127.0.0.1:${match[1]}/v1/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': 'not-a-real-key' },
    body: JSON.stringify(request),
  })
  assert.equal(reply.status, 200)
  assert.equal(await reply.text(), EVENTS)
  assert.equal(seen[0].path, '/anthropic/v1/messages')
  assert.deepEqual(JSON.parse(seen[0].body), request)

  const line = (await lines.next()).value as string
  assert.equal(line, '1 POST /v1/messages model=deepseek-flash in=120 cached=3000 out=42 cache_control=1')
  assert.doesNotMatch(line, /not-a-real-key/)

  proxy.kill('SIGINT')
  assert.equal((await lines.next()).value, 'requests: 1')
})
