// The JSON files behind the register: read with a fallback, write, and the folder the tests point at.
// Book: Chapter 2, section 2.6
// Run: node --test 'tests/*.test.ts'
import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { loadBooks, loadLibraryName, loadLoans, saveLoans, writeJson, readJson, dataDir } from '../src/store.ts'

before(() => { process.env.DATA_DIR = mkdtempSync(join(tmpdir(), 'shelfotter-store-')) })

test('DATA_DIR names the data folder', () => {
  assert.equal(dataDir(), process.env.DATA_DIR)
})

test('a missing file reads as the fallback', () => {
  assert.deepEqual(loadBooks(), [])
  assert.deepEqual(loadLoans(), [])
})

test('what is written is read back', () => {
  writeJson('members.json', [{ id: 'm1', name: 'Priya' }])
  assert.deepEqual(readJson('members.json', []), [{ id: 'm1', name: 'Priya' }])
})

test('saveLoans writes loans.json with one loan per record', () => {
  saveLoans([{ id: 'loan-1', bookId: 'b1', memberId: 'm1', lentOn: '2026-11-30', returnedOn: null }])
  const text = readFileSync(join(process.env.DATA_DIR!, 'loans.json'), 'utf8')
  assert.match(text, /"id": "loan-1"/)
  assert.equal(loadLoans().length, 1)
})

test('a file that is not JSON throws instead of pretending to be empty', () => {
  writeFileSync(join(process.env.DATA_DIR!, 'books.json'), '{not json')
  assert.throws(() => loadBooks())
})

test('the library name comes from config/local.json, and falls back to ShelfOtter', () => {
  const previous = process.env.CONFIG_DIR
  const dir = mkdtempSync(join(tmpdir(), 'shelfotter-config-'))
  process.env.CONFIG_DIR = dir
  assert.equal(loadLibraryName(), 'ShelfOtter')
  writeFileSync(join(dir, 'local.json'), JSON.stringify({ libraryName: 'Harbor Library' }))
  assert.equal(loadLibraryName(), 'Harbor Library')
  process.env.CONFIG_DIR = previous
})
