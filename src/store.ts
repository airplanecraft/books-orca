// The library's records as three JSON files in a data folder, read at the start of a request and written after a change.
// Book: Chapter 2, section 2.6
// Run: node --test 'tests/*.test.ts' (exercised through the server tests; DATA_DIR names the folder)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

export interface Book { id: string; title: string; author: string }
export interface Member { id: string; name: string }
export interface Loan { id: string; bookId: string; memberId: string; lentOn: string; returnedOn: string | null }

export function dataDir(): string {
  return resolve(process.env.DATA_DIR ?? 'data')
}

export function readJson<T>(name: string, fallback: T): T {
  const file = join(dataDir(), name)
  if (!existsSync(file)) return fallback
  return JSON.parse(readFileSync(file, 'utf8')) as T
}

export function writeJson(name: string, value: unknown): void {
  mkdirSync(dataDir(), { recursive: true })
  writeFileSync(join(dataDir(), name), `${JSON.stringify(value, null, 2)}\n`)
}

// region: local-config
/** The library's display name, from a local file that is not in git; "ShelfOtter" when it is missing. */
export function loadLibraryName(): string {
  const dir = process.env.CONFIG_DIR ?? 'config'
  const file = join(dir, 'local.json')
  if (!existsSync(file)) return 'ShelfOtter'
  return (JSON.parse(readFileSync(file, 'utf8')) as { libraryName?: string }).libraryName ?? 'ShelfOtter'
}
// endregion

export const loadBooks = (): Book[] => readJson<Book[]>('books.json', [])
export const loadMembers = (): Member[] => readJson<Member[]>('members.json', [])
export const loadLoans = (): Loan[] => readJson<Loan[]>('loans.json', [])
export const saveLoans = (loans: Loan[]): void => writeJson('loans.json', loans)
