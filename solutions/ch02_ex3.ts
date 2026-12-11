// Exercise 3 of chapter 2: the home page and the books list of an empty data folder.
// Book: Chapter 2, section 2.14
// Run: node solutions/ch02_ex3.ts   (PORT optional, 4000 by default)
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// region: ex3
const port = Number(process.env.PORT ?? 4000)
const dataDir = mkdtempSync(join(tmpdir(), 'shelfotter-empty-'))
const server = spawn(process.execPath, ['src/server.ts'], { env: { ...process.env, DATA_DIR: dataDir, PORT: String(port) }, stdio: ['ignore', 'inherit', 'inherit'] })
await new Promise((resolve) => setTimeout(resolve, 800))
const page = await (await fetch(`http://127.0.0.1:${port}/`)).text()
const books = await (await fetch(`http://127.0.0.1:${port}/books`)).text()
console.log(page.match(/<p>.*<\/p>/)?.[0])
console.log(`rows in the table: ${page.match(/<tr><td>/g)?.length ?? 0}`)
console.log(`/books answered ${books.trim().split('\n').join(' ')}`)
server.kill()
// endregion
