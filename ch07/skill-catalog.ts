// What an agent sees of a project's skills up front: a name and a description.
// Book: Chapter 7, section 7.4
// Run: node ch07/skill-catalog.ts [project root]   (default: here)
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// region: roots
// DeepSeek Harness 0.2.2-rc.5 reads project skills from these two folders;
// a name in the first hides the same name in the second
const ROOTS = ['.dsh/skills', '.agents/skills']
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/ // kebab-case, the only form taken
const LIMIT = 500 // characters of a description the catalog keeps
// endregion

export interface Skill {
  name: string; root: string; description: string; bodyBytes: number; problems: string[]
}

// region: frontmatter
/** The `key: value` lines between the two `---` lines on top, and the rest. */
export function frontmatter(text: string): { fields: Record<string, string>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text)
  if (!match) return { fields: {}, body: text }
  const fields: Record<string, string> = {}
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(':')
    if (colon < 1) continue
    const value = line.slice(colon + 1).trim().replace(/^(["'])(.*)\1$/, '$2')
    fields[line.slice(0, colon).trim()] = value
  }
  return { fields, body: match[2] }
}
// endregion

// region: catalog
/** A folder `<name>/SKILL.md` or a file `<name>.md`; nothing else is a skill. */
function skillFile(folder: string, entry: { name: string; isDirectory(): boolean }) {
  if (entry.isDirectory()) return { name: entry.name, file: join(folder, entry.name, 'SKILL.md') }
  if (!entry.name.endsWith('.md')) return null
  return { name: entry.name.slice(0, -3), file: join(folder, entry.name) }
}

/** Every skill of the project, the two roots in order. */
export function catalog(projectRoot: string): Skill[] {
  const skills: Skill[] = []
  for (const root of ROOTS) {
    const folder = join(projectRoot, root)
    if (!existsSync(folder)) continue
    const entries = readdirSync(folder, { withFileTypes: true })
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const found = skillFile(folder, entry)
      if (!found || !existsSync(found.file)) continue
      const { name, file } = found
      if (skills.some((skill) => skill.name === name)) continue // first root wins
      const { fields, body } = frontmatter(readFileSync(file, 'utf8'))
      const description = fields.description ?? ''
      const problems: string[] = []
      if (!NAME.test(name)) problems.push('the name is not kebab-case')
      if (fields.name && fields.name !== name) problems.push(`it calls itself "${fields.name}"`)
      if (!description) problems.push('no description: the agent cannot tell when')
      if (description.length > LIMIT) problems.push(`description over ${LIMIT} characters`)
      skills.push({ name, root, description, bodyBytes: Buffer.byteLength(body), problems })
    }
  }
  return skills
}
// endregion

// region: report
export function report(projectRoot: string): string {
  const skills = catalog(projectRoot)
  if (!skills.length) return `no project skills in ${ROOTS.join(' or ')}`
  const problems = skills.flatMap((skill) => skill.problems.map((text) => `  ${skill.name}: ${text}`))
  return ['up front, in the first message:',
    ...skills.map((skill) => `  ${skill.name} (${skill.root}): ${skill.description}`),
    'only when the agent asks for it, the body:',
    ...skills.map((skill) => `  ${skill.name}: ${skill.bodyBytes} bytes`),
    ...(problems.length ? ['problems:', ...problems] : ['problems: none'])].join('\n')
}
// endregion

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  console.log(report(resolve(process.argv[2] ?? '.')))
}
