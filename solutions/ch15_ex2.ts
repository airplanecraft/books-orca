// Exercise 2 of chapter 15: the counting proxy in front of a model you made yourself, so that nothing leaves the machine.
// Book: Chapter 15, section 15.11
// Run: node solutions/ch15_ex2.ts   (no key and no Orca; it prints the proxy's line for one request, then its total)
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { createInterface } from 'node:readline'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const proxyFile = join(dirname(fileURLToPath(import.meta.url)), '..', 'ch15', 'count-proxy.ts')

// region: ex2
/** A model of our own: whatever it is asked, it answers with a plain JSON body that holds a usage count. */
const model = createServer((request, response) => {
  request.resume()
  request.on('end', () => {
    response.writeHead(200, { 'content-type': 'application/json' })
    response.end(JSON.stringify({ usage: { input_tokens: 11, output_tokens: 3 } }))
  })
})
await new Promise<void>((resolve) => model.listen(0, '127.0.0.1', resolve))
const upstream = `http://127.0.0.1:${(model.address() as { port: number }).port}`

const proxy = spawn(process.execPath, [proxyFile, '0'], {
  env: { ...process.env, COUNT_UPSTREAM: upstream },
  stdio: ['ignore', 'pipe', 'inherit'],
})
const lines = createInterface({ input: proxy.stdout })[Symbol.asyncIterator]()
const port = /:(\d+)$/.exec(((await lines.next()).value as string))?.[1]

// one request, with the field the proxy counts put in once
const body = JSON.stringify({ model: 'practice', system: [{ type: 'text', text: 'hi', cache_control: { type: 'ephemeral' } }] })
await fetch(`http://127.0.0.1:${port}/v1/messages`, { method: 'POST', headers: { 'content-type': 'application/json' }, body })
console.log((await lines.next()).value)
proxy.kill('SIGINT')
console.log((await lines.next()).value)
model.close()
// endregion
