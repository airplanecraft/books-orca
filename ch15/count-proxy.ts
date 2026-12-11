// A proxy that counts: it passes every request an agent makes to the model and prints one line per request.
// Book: Chapter 15, section 15.1
// Run: node ch15/count-proxy.ts [port]   (COUNT_UPSTREAM is where requests go; default DeepSeek's Anthropic endpoint)
import { createServer, type IncomingMessage } from 'node:http'

const UPSTREAM = process.env.COUNT_UPSTREAM ?? 'https://api.deepseek.com/anthropic'
/** Headers the next hop sets for itself. Nothing else is touched, and no header is ever printed. */
const SKIP = ['host', 'connection', 'content-length', 'accept-encoding']
let requests = 0

const readAll = async (request: IncomingMessage): Promise<Buffer> => {
  const chunks: Buffer[] = []
  for await (const chunk of request) chunks.push(chunk as Buffer)
  return Buffer.concat(chunks)
}

/** Token counts from a plain JSON answer or from its server-sent events (Anthropic or OpenAI shape). */
function usageOf(answer: string): { input: number; cached: number; output: number } {
  const events = answer.split(/\r?\n/).filter((line) => line.startsWith('data: {')).map((line) => line.slice(6))
  const total = { input: 0, cached: 0, output: 0 }
  for (const chunk of events.length > 0 ? events : [answer]) {
    let parsed: { usage?: Record<string, any>; message?: { usage?: Record<string, any> } }
    try { parsed = JSON.parse(chunk) } catch { continue }
    const usage = parsed.usage ?? parsed.message?.usage
    if (!usage) continue
    // message_delta repeats the running output total, so the largest number seen is the count
    total.input = Math.max(total.input, Number(usage.input_tokens ?? usage.prompt_tokens ?? 0))
    const cached = usage.cache_read_input_tokens ?? usage.prompt_tokens_details?.cached_tokens
    total.cached = Math.max(total.cached, Number(cached ?? 0))
    total.output = Math.max(total.output, Number(usage.output_tokens ?? usage.completion_tokens ?? 0))
  }
  return total
}

const modelOf = (body: string): string => {
  try { return String(JSON.parse(body).model ?? '-') } catch { return '-' }
}

// region: forward
const server = createServer(async (request, response) => {
  const body = await readAll(request)
  const headers = new Headers()
  for (const [name, value] of Object.entries(request.headers)) {
    if (value === undefined || SKIP.includes(name)) continue
    headers.set(name, Array.isArray(value) ? value.join(', ') : value)
  }
  let status = 502
  const answer: Buffer[] = []
  try {
    const reply = await fetch(UPSTREAM + request.url, {
      method: request.method,
      headers,
      body: request.method === 'GET' ? undefined : body,
    })
    status = reply.status
    const type = reply.headers.get('content-type') ?? 'application/json'
    response.writeHead(status, { 'content-type': type })
    for await (const chunk of reply.body ?? []) {
      answer.push(Buffer.from(chunk)) // kept only to read the counts
      response.write(chunk) // passed on as it arrives: streaming still streams
    }
  } catch (error) {
    response.writeHead(status, { 'content-type': 'text/plain' })
    answer.push(Buffer.from(`upstream failed: ${(error as Error).message}`))
  }
  response.end()
  requests += 1
  const text = body.toString('utf8')
  const usage = usageOf(Buffer.concat(answer).toString('utf8'))
  const marks = text.split('"cache_control"').length - 1
  console.log(`${requests} ${request.method} ${request.url}`
    + ` model=${modelOf(text)} in=${usage.input} cached=${usage.cached}`
    + ` out=${usage.output} cache_control=${marks}${status === 200 ? '' : ` status=${status}`}`)
})
// endregion

server.listen(Number(process.argv[2] ?? 0), '127.0.0.1', () => {
  console.log(`listening on http://127.0.0.1:${(server.address() as { port: number }).port}`)
})
process.on('SIGINT', () => {
  server.close()
  process.stdout.write(`requests: ${requests}\n`, () => process.exit(0))
})
