// Doctor: four checks with the section that fixes each, and four lines that only report; it never prints a value.
// Book: Chapter 13, section 13.2
// Run: node scripts/doctor.ts [replay/doctor.json [agent-id]]   (no file: asks Orca; a file: offline on recorded answers)
// A key is looked for by its name and by whether a file exists; an agent id after the file names the agent, else dsh.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { homedir, platform } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

interface Answer { ok: boolean; result?: any; error?: { message?: string } }
export interface Line { mark: 'ok' | 'FAIL' | 'info'; name: string; found: string; fix: string }

/** Where Orca writes its logs, by system, as its documentation gives the paths. */
export function logFolderOf(system: string = platform(), home: string = homedir(), appdata = process.env.APPDATA): string {
  if (system === 'win32') return join(appdata ?? join(home, 'AppData', 'Roaming'), 'Orca', 'logs')
  if (system === 'linux') return join(home, '.config', 'Orca', 'logs')
  return join(home, 'Library', 'Application Support', 'Orca', 'logs')
}

/** The key dsh would use, in the order of section 2.4, looked for by name only: a variable, the credentials
 *  file, a `.env` in the working folder, a `.env` in the agent's home. Nothing is printed but which of them. */
export function keyOf(env: NodeJS.ProcessEnv, cwd: string, home: string): string {
  const dshHome = env.DSH_HOME ?? join(home, '.dsh')
  const names = (file: string): boolean => existsSync(file) && /^\s*(export\s+)?DEEPSEEK_API_KEY\s*=/m.test(readFileSync(file, 'utf8'))
  if (env.DEEPSEEK_API_KEY !== undefined) return 'a variable in this shell; it wins over a saved key (2.4)'
  if (existsSync(join(dshHome, '.credentials.yaml'))) return 'the credentials file'
  if (names(join(cwd, '.env'))) return 'a line in the .env of this folder'
  if (names(join(dshHome, '.env'))) return 'a line in the .env of the agent home'
  return 'none in the four places of section 2.4'
}

// region: checks
const line = (mark: Line['mark'], name: string, found: string, fix: string): Line =>
  ({ mark, name, found, fix })

/** The four checks and the four reports. `ask` is where Orca's answers come from. */
export function doctor(ask: (command: string) => Answer, env: NodeJS.ProcessEnv, home: string, agent = 'dsh', cwd = '.'): Line[] {
  const status = ask('status')
  const agents: Array<{ id: string }> = ask('agent installed').result?.agents ?? []
  const worktrees: Array<{ displayName: string }> = ask('worktree list').result?.worktrees ?? []
  const repo = ask('repo show')
  const hooks = repo.ok ? repo.result?.repo?.hookSettings ?? {} : {}
  const [major, minor] = process.versions.node.split('.').map(Number)
  const up = status.ok && status.result?.app?.running === true
  const seen = up ? `${status.result.runtime.state}, ${status.result.runtime.appVersion}`
    : status.error?.message ?? 'no answer'
  const ids = agents.map((item) => item.id).join(', ') || 'none'
  const policy = hooks.commandSourcePolicy ?? 'not set'
  const saved = hooks.scripts?.setup || 'none'
  const names = worktrees.map((worktree) => worktree.displayName).join(', ') || 'none yet'
  const logs = logFolderOf(platform(), home)
  const switches = ['ORCA_TELEMETRY_DISABLED', 'DO_NOT_TRACK'].filter((name) => env[name] === '1')
  const orcaFix = 'Open the app, or register the command line (2.2, 13.3)'
  const nodeFix = 'Install Node 24.9 or newer (section 2.1)'
  const yamlFix = 'Set the command source to Run both (3.3)'
  const yamlSeen = repo.ok ? `${policy}; saved setup script: ${saved}` : repo.error?.message ?? 'no answer'
  const noVariable = 'none; the setting under Privacy is not visible from here'
  const logLine = existsSync(logs) ? logs : `${logs} (not there until Orca has run once)`
  return [
    line(up ? 'ok' : 'FAIL', 'Orca is running', seen, orcaFix),
    line(agents.some((item) => item.id === agent) ? 'ok' : 'FAIL', `The agent ${agent} is known`, ids, 'Install it (section 2.3)'),
    line(major > 24 || (major === 24 && minor >= 9) ? 'ok' : 'FAIL', 'Node is 24.9 or newer', process.versions.node, nodeFix),
    line(!repo.ok || policy === 'local-only' ? 'FAIL' : 'ok', 'orca.yaml scripts can run', yamlSeen, repo.ok ? yamlFix : orcaFix),
    line('info', 'A key for the agent', keyOf(env, cwd, home), 'Section 2.4'),
    line('info', 'Workspaces of the repository', names, 'Section 2.7'),
    line('info', 'The log folder', logLine, 'Section 13.5'),
    line('info', 'Telemetry switches in this shell', switches.join(', ') || noVariable, 'Section 4.7'),
  ]
}
// endregion

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, agent] = process.argv.slice(2)
  const recorded = file ? JSON.parse(readFileSync(file, 'utf8')) : {}
  const ask = (command: string): Answer => {
    const args = command === 'status' ? ['status']
      : command === 'agent installed' ? ['agent', 'installed']
      : command === 'repo show' ? ['repo', 'show', '--repo', 'name:books-orca']
      : ['worktree', 'list', '--repo', 'name:books-orca']
    if (recorded[command]) return recorded[command]
    try {
      return JSON.parse(execFileSync('orca', [...args, '--json'], { encoding: 'utf8' }))
    } catch (error) {
      const message = String((error as Error).message)
      return { ok: false, error: { message: message.includes('ENOENT') ? 'orca: command not found' : message } }
    }
  }
  const lines = doctor(ask, process.env, homedir(), agent ?? 'dsh')
  for (const item of lines) {
    console.log(`${item.mark.padEnd(5)} ${item.name.padEnd(36)} ${item.found}`)
    if (item.mark === 'FAIL') console.log(`     -> ${item.fix}`)
  }
  process.exit(lines.some((item) => item.mark === 'FAIL') ? 1 : 0)
}
