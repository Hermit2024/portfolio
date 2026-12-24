/**
 * Low-level executable discovery, gh/git invocation and output parsing for the
 * GitHub publish plugin. Everything here is process-local: callers pass the
 * Cordis ctx (subprocess service) and the normalized plugin config.
 */
import { access, readFile } from 'node:fs/promises'
import { constants as FS } from 'node:fs'
import { homedir } from 'node:os'
import { basename, resolve, sep } from 'node:path'

export const DEFAULT_GH = 'C:/Users/tianq/AppData/Local/fsg-tools/bin/gh.exe'
export const DEFAULT_GIT = 'C:/Users/tianq/AppData/Local/fsg-tools/git/cmd/git.exe'
export const DEFAULT_PROXY = 'http://127.0.0.1:7897'
export const GITHUB_DEVICE_URL = 'https://github.com/login/device'

const IS_WIN = process.platform === 'win32'

export class PublishError extends Error {
  constructor(code, message, data) {
    super(message)
    this.name = 'PublishError'
    this.code = code
    this.data = data
  }
}

function positiveNumber(value, fallback) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

export function normalizeConfig(input) {
  const c = input && typeof input === 'object' ? input : {}
  const stringValue = (value) => (typeof value === 'string' ? value.trim() : '')
  return {
    ghPath: stringValue(c.ghPath),
    gitPath: stringValue(c.gitPath),
    proxy: stringValue(c.proxy),
    defaultVisibility: c.defaultVisibility === 'private' ? 'private' : 'public',
    defaultPages: c.defaultPages !== false,
    defaultBranch: stringValue(c.defaultBranch) || 'main',
    allowedRoots: Array.isArray(c.allowedRoots) ? c.allowedRoots.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()) : [],
    ghAuthScopes: Array.isArray(c.ghAuthScopes) && c.ghAuthScopes.length
      ? c.ghAuthScopes.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
      : ['repo', 'read:org', 'gist', 'workflow'],
    warnFileBytes: positiveNumber(c.warnFileBytes, 50 * 1024 * 1024),
    blockFileBytes: positiveNumber(c.blockFileBytes, 95 * 1024 * 1024),
    warnTotalBytes: positiveNumber(c.warnTotalBytes, 250 * 1024 * 1024),
    warnFileCount: positiveNumber(c.warnFileCount, 5000),
    scanLimit: positiveNumber(c.scanLimit, 40),
    logLimit: positiveNumber(c.logLimit, 200),
    openBrowserOnAuth: c.openBrowserOnAuth !== false,
    identityName: stringValue(c.identityName),
    identityEmail: stringValue(c.identityEmail),
    allowForeignRemote: c.allowForeignRemote === true,
  }
}

export function samePath(a, b) {
  if (!a || !b) return false
  let left = resolve(a)
  let right = resolve(b)
  if (left.endsWith(sep)) left = left.slice(0, -1)
  if (right.endsWith(sep)) right = right.slice(0, -1)
  return IS_WIN ? left.toLowerCase() === right.toLowerCase() : left === right
}

export function isWithin(child, parent) {
  if (!child || !parent) return false
  let base = resolve(parent)
  if (base.endsWith(sep)) base = base.slice(0, -1)
  const prefix = base + sep
  const candidate = resolve(child)
  return IS_WIN
    ? candidate.toLowerCase() === base.toLowerCase() || candidate.toLowerCase().startsWith(prefix.toLowerCase())
    : candidate === base || candidate.startsWith(prefix)
}

export function sanitizeRepoName(input) {
  let name = String(input || '').trim()
  name = name.replace(/[\s~^:?*[\\]+/g, '-')
  name = name.replace(/[^A-Za-z0-9._-]+/g, '-')
  name = name.replace(/\.git$/i, '')
  name = name.replace(/-+/g, '-')
  name = name.replace(/^[-._]+|[-._]+$/g, '')
  if (name.length > 100) name = name.slice(0, 100)
  return name
}

export function isValidRepoName(name) {
  if (typeof name !== 'string') return false
  if (!name || name.length > 100) return false
  if (name === '.' || name === '..') return false
  return /^[A-Za-z0-9._-]+$/.test(name) && !name.startsWith('.')
}

export function parseGitHubRemote(url) {
  const text = String(url || '').trim()
  if (!text) return null
  let match = /^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/i.exec(text)
  if (!match) match = /^git@github\.com:([^/]+)\/([^/]+?)(?:\.git)?$/i.exec(text)
  if (!match) match = /^ssh:\/\/git@github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/i.exec(text)
  if (!match) return null
  return { owner: match[1], repo: match[2].replace(/\.git$/i, '') }
}

export function isSshRemote(url) {
  return /^(git@|ssh:)/i.test(String(url || '').trim())
}

export function tailText(result, lines = 6) {
  if (!result) return ''
  const combined = [result.stderr, result.stdout].filter(Boolean).join('\n').trim()
  if (!combined) return `退出码 ${result.code === null ? '未知' : result.code}`
  const parts = combined.split(/\r?\n/).filter((line) => line.trim())
  return parts.slice(-lines).join('\n')
}

function fileExists(path) {
  if (!path) return Promise.resolve(false)
  return access(path, FS.F_OK).then(() => true, () => false)
}

export async function detectExecutable(ctx, configured, fallback, name) {
  const candidates = []
  if (configured) candidates.push(configured)
  if (fallback) candidates.push(fallback)
  for (const candidate of candidates) {
    if (await fileExists(candidate)) return candidate
  }
  try {
    const resolved = await ctx.subprocess.resolveExecutable(name)
    return typeof resolved === 'string' ? resolved : ''
  } catch {
    return ''
  }
}

export function commandEnv(config, { auth = false, extra = {} } = {}) {
  const env = { ...process.env }
  if (config.proxy) {
    for (const key of ['HTTPS_PROXY', 'HTTP_PROXY', 'ALL_PROXY', 'https_proxy', 'http_proxy', 'all_proxy']) {
      env[key] = config.proxy
    }
    env.NO_PROXY = '127.0.0.1,localhost,::1'
    env.no_proxy = env.NO_PROXY
  }
  env.GIT_TERMINAL_PROMPT = '0'
  env.GCM_INTERACTIVE = 'never'
  env.GH_NO_UPDATE_NOTIFIER = '1'
  env.GH_SPINNER_DISABLED = '1'
  env.NO_COLOR = '1'
  env.CLICOLOR = '0'
  env.GH_PAGER = ''
  env.GIT_PAGER = 'cat'
  if (!auth) env.GH_PROMPT_DISABLED = '1'
  else delete env.GH_PROMPT_DISABLED
  return { ...env, ...extra }
}

function readColumn(handle, key) {
  const reader = handle && handle.collected ? handle.collected[key] : undefined
  if (!reader) return ''
  try {
    const read = reader.readFrom(0)
    return read && typeof read.text === 'string' ? read.text : ''
  } catch {
    return ''
  }
}

export async function run(ctx, config, spec) {
  const {
    argv,
    cwd,
    timeoutMs = 60000,
    signal,
    stdin,
    auth = false,
    extraEnv,
  } = spec
  const env = commandEnv(config, { auth, extra: extraEnv })
  let handle
  try {
    handle = ctx.subprocess.spawn({
      argv,
      cwd: cwd || homedir(),
      stdio: {
        stdin: stdin === undefined ? 'ignore' : { data: stdin },
        stdout: { maxBytes: 8 * 1024 * 1024 },
        stderr: { maxBytes: 8 * 1024 * 1024 },
      },
      graceMs: 5000,
      signal,
      env,
    })
  } catch (error) {
    throw new PublishError('SPAWN_FAILED', `无法启动 ${argv[0]}：${error && error.message ? error.message : error}`)
  }
  let timedOut = false
  const timer = timeoutMs > 0
    ? setTimeout(() => {
      timedOut = true
      try {
        handle.terminate()
      } catch {
        // best effort
      }
    }, timeoutMs)
    : null
  let outcome
  try {
    outcome = await handle.done
  } catch (error) {
    throw new PublishError('SPAWN_FAILED', `命令执行失败：${error && error.message ? error.message : error}`)
  } finally {
    if (timer) clearTimeout(timer)
  }
  return {
    code: outcome ? outcome.exitCode : null,
    signal: outcome ? outcome.signal : null,
    stdout: readColumn(handle, 'stdout'),
    stderr: readColumn(handle, 'stderr'),
    timedOut,
    argv,
  }
}

export function spawnStreaming(ctx, config, spec) {
  const env = commandEnv(config, { auth: true, extra: spec.extraEnv })
  return ctx.subprocess.spawn({
    argv: spec.argv,
    cwd: spec.cwd || homedir(),
    stdio: {
      stdin: spec.stdin === undefined ? 'ignore' : { data: spec.stdin },
      stdout: { maxBytes: 8 * 1024 * 1024 },
      stderr: { maxBytes: 8 * 1024 * 1024 },
    },
    graceMs: 6000,
    signal: spec.signal,
    env,
  })
}

export function readStream(handle, key, fromByte) {
  const reader = handle && handle.collected ? handle.collected[key] : undefined
  if (!reader) return null
  try {
    const read = reader.readFrom(Math.max(0, fromByte || 0))
    if (!read || typeof read.text !== 'string') return null
    return read
  } catch {
    return null
  }
}

/**
 * Detect GitHub login state without using `gh auth status`, whose online token
 * validation turns a slow proxy into a false "not authorized" state. The local
 * token presence check never leaves this function, and the token is neither
 * logged nor returned.
 */
export async function detectGhAuth(ctx, config, ghPath) {
  const unavailable = { authenticated: false, status: 'unverified', account: '', scopes: [], message: '' }
  if (!ghPath) return { ...unavailable, message: 'gh 不可用' }
  let api = null
  try {
    api = await run(ctx, config, {
      argv: [ghPath, 'api', 'user', '-i'],
      timeoutMs: 12000,
    })
  } catch (error) {
    api = { code: null, stdout: '', stderr: error && error.message ? error.message : String(error) }
  }
  if (api && api.code === 0) {
    const text = api.stdout || ''
    const headerMatch = /^x-oauth-scopes:\s*(.+)$/im.exec(text)
    const scopes = headerMatch
      ? headerMatch[1].split(',').map((item) => item.trim()).filter(Boolean)
      : []
    let login = ''
    const bodyIndex = text.indexOf('{')
    if (bodyIndex >= 0) {
      try {
        login = String(JSON.parse(text.slice(bodyIndex)).login || '')
      } catch {
        login = ''
      }
    }
    return { authenticated: true, status: 'authenticated', account: login, scopes, message: '' }
  }
  let token = null
  try {
    token = await run(ctx, config, {
      argv: [ghPath, 'auth', 'token', '--hostname', 'github.com'],
      timeoutMs: 12000,
    })
  } catch (error) {
    token = { code: null, stdout: '', stderr: error && error.message ? error.message : String(error) }
  }
  const tokenPresent = token && token.code === 0 && Boolean((token.stdout || '').trim())
  if (tokenPresent) {
    return {
      authenticated: true,
      status: 'unverified',
      account: '',
      scopes: [],
      message: api ? tailText(api) : '无法在线验证 GitHub 账号',
    }
  }
  const text = `${token ? token.stderr || '' : ''}\n${token ? token.stdout || '' : ''}`.trim()
  const missing = /not logged into any GitHub hosts|not logged in|no accounts|no oauth token|to get started with github cli|gh auth login|not authenticated/i.test(text)
  return {
    authenticated: false,
    status: missing ? 'missing' : 'unverified',
    account: '',
    scopes: [],
    message: text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(-2).join(' / ') || (api ? tailText(api) : ''),
  }
}

async function versionOf(ctx, config, executable) {
  const result = await run(ctx, config, { argv: [executable, '--version'], timeoutMs: 15000 })
  const text = (result.stdout || result.stderr || '').split(/\r?\n/).find((line) => line.trim()) || ''
  return { ok: result.code === 0, version: text.trim(), error: result.code === 0 ? '' : tailText(result) }
}

export async function detectCredentialHelper(ctx, config, gitPath) {
  const result = await run(ctx, config, {
    argv: [gitPath, 'config', '--global', '--get', 'credential.https://github.com.helper'],
    timeoutMs: 15000,
  })
  const value = (result.stdout || '').trim()
  return { ok: result.code === 0 && Boolean(value), value, error: result.code === 0 ? '' : tailText(result) }
}

export async function setupCredentialHelper(ctx, config, ghPath) {
  const result = await run(ctx, config, {
    argv: [ghPath, 'auth', 'setup-git', '--hostname', 'github.com'],
    timeoutMs: 30000,
  })
  if (result.code !== 0) {
    throw new PublishError('GIT_HELPER_FAILED', `gh auth setup-git 失败：${tailText(result)}`)
  }
}

function messageOf(error) {
  return error && error.message ? error.message : String(error)
}

export async function detectEnvironment(ctx, config) {
  const [ghPath, gitPath] = await Promise.all([
    detectExecutable(ctx, config.ghPath, DEFAULT_GH, 'gh'),
    detectExecutable(ctx, config.gitPath, DEFAULT_GIT, 'git'),
  ])
  const ghInfoPromise = ghPath
    ? versionOf(ctx, config, ghPath).catch((error) => ({ ok: false, version: '', error: messageOf(error) }))
    : Promise.resolve({ ok: false, version: '', error: '未找到 gh 可执行文件' })
  const gitInfoPromise = gitPath
    ? versionOf(ctx, config, gitPath).catch((error) => ({ ok: false, version: '', error: messageOf(error) }))
    : Promise.resolve({ ok: false, version: '', error: '未找到 git 可执行文件' })
  const authPromise = ghPath
    ? detectGhAuth(ctx, config, ghPath).catch((error) => ({
      authenticated: false,
      status: 'unverified',
      account: '',
      scopes: [],
      message: messageOf(error),
    }))
    : Promise.resolve({ authenticated: false, status: 'unverified', account: '', scopes: [], message: 'gh 不可用' })
  const helperPromise = gitPath
    ? detectCredentialHelper(ctx, config, gitPath).catch((error) => ({ ok: false, value: '', error: messageOf(error) }))
    : Promise.resolve({ ok: false, value: '', error: 'git 不可用' })

  const [ghInfo, gitInfo, auth, credentialHelper] = await Promise.all([
    ghInfoPromise,
    gitInfoPromise,
    authPromise,
    helperPromise,
  ])
  return {
    gh: { ...ghInfo, path: ghPath },
    git: { ...gitInfo, path: gitPath },
    auth,
    credentialHelper,
    proxy: { configured: Boolean(config.proxy), value: config.proxy },
    checkedAt: Date.now(),
  }
}

export function gitArgv(config, gitPath, args) {
  const argv = [gitPath, '-c', 'core.quotepath=false', '-c', 'core.longpaths=true']
  if (config.proxy) {
    argv.push('-c', `http.proxy=${config.proxy}`, '-c', `https.proxy=${config.proxy}`)
  }
  argv.push(...args)
  return argv
}

export async function gitTopLevel(ctx, config, gitPath, cwd, signal) {
  try {
    const result = await run(ctx, config, {
      argv: gitArgv(config, gitPath, ['rev-parse', '--show-toplevel']),
      cwd,
      timeoutMs: 20000,
      signal,
    })
    if (result.code !== 0) return ''
    return (result.stdout || '').trim().split(/\r?\n/)[0] || ''
  } catch {
    return ''
  }
}

export async function gitBranch(ctx, config, gitPath, cwd, signal) {
  try {
    const result = await run(ctx, config, {
      argv: gitArgv(config, gitPath, ['symbolic-ref', '--short', 'HEAD']),
      cwd,
      timeoutMs: 20000,
      signal,
    })
    if (result.code !== 0) return ''
    return (result.stdout || '').trim() || ''
  } catch {
    return ''
  }
}

export async function gitRemoteUrl(ctx, config, gitPath, cwd, name = 'origin', signal) {
  try {
    const result = await run(ctx, config, {
      argv: gitArgv(config, gitPath, ['remote', 'get-url', name]),
      cwd,
      timeoutMs: 20000,
      signal,
    })
    if (result.code !== 0) return ''
    return (result.stdout || '').trim() || ''
  } catch {
    return ''
  }
}

export async function readGitRemoteFast(projectPath) {
  try {
    const text = await readFile(`${projectPath}${sep}.git${sep}config`, 'utf8')
    const lines = text.split(/\r?\n/)
    let inOrigin = false
    for (const line of lines) {
      const trimmed = line.trim()
      if (trimmed.startsWith('[')) {
        inOrigin = /^\[remote\s+"origin"\]$/.test(trimmed)
        continue
      }
      if (!inOrigin) continue
      const match = /^url\s*=\s*(.+)$/.exec(trimmed)
      if (match) return match[1].trim()
    }
    return ''
  } catch {
    return ''
  }
}

export async function runGit(ctx, config, env, cwd, args, { timeoutMs = 120000, signal } = {}) {
  if (!env.git.ok) throw new PublishError('GIT_MISSING', `未找到 git 可执行文件${env.git.path ? `：${env.git.path}` : ''}`)
  return run(ctx, config, {
    argv: gitArgv(config, env.git.path, args),
    cwd,
    timeoutMs,
    signal,
  })
}

export async function runGh(ctx, config, env, args, { timeoutMs = 60000, signal, stdin } = {}) {
  if (!env.gh.ok) throw new PublishError('GH_MISSING', `未找到 gh 可执行文件${env.gh.path ? `：${env.gh.path}` : ''}`)
  return run(ctx, config, {
    argv: [env.gh.path, ...args],
    timeoutMs,
    signal,
    stdin,
  })
}

export async function ghApiUser(ctx, config, ghPath, signal) {
  const result = await run(ctx, config, {
    argv: [ghPath, 'api', 'user'],
    timeoutMs: 20000,
    signal,
  })
  if (result.code !== 0) {
    throw new PublishError('GH_API_FAILED', `读取 GitHub 账号失败：${tailText(result)}`)
  }
  try {
    const user = JSON.parse(result.stdout)
    return { login: String(user.login || ''), id: user.id || null, name: String(user.name || '') }
  } catch {
    throw new PublishError('GH_API_FAILED', 'gh api user 返回了无法解析的 JSON')
  }
}

export async function ghRepoInfo(ctx, config, ghPath, owner, repo, { timeoutMs = 15000, signal } = {}) {
  if (!owner || !repo) return { exists: null }
  const result = await run(ctx, config, {
    argv: [ghPath, 'repo', 'view', `${owner}/${repo}`, '--json', 'name,visibility,url,isPrivate'],
    timeoutMs,
    signal,
  })
  if (result.code === 0) {
    try {
      const data = JSON.parse(result.stdout)
      return { exists: true, visibility: data.visibility || '', url: data.url || '', isPrivate: Boolean(data.isPrivate) }
    } catch {
      return { exists: true }
    }
  }
  const text = `${result.stderr}\n${result.stdout}`
  if (/Could not resolve to a Repository|not found|HTTP 404/i.test(text)) {
    return { exists: false }
  }
  return { exists: null, error: tailText(result) }
}

export async function ghRepoCreate(ctx, config, ghPath, owner, repo, visibility, description, signal, account) {
  const personal = !owner || !account || owner.toLowerCase() === account.toLowerCase()
  if (personal) {
    const restArgs = ['api', '--method', 'POST', '/user/repos', '-f', `name=${repo}`, '-F', `private=${visibility === 'private'}`]
    if (description && description.trim()) restArgs.push('-f', `description=${description.trim()}`)
    const rest = await run(ctx, config, {
      argv: [ghPath, ...restArgs],
      timeoutMs: 60000,
      signal,
    })
    if (rest.code === 0) return rest
    if (!/already exists/i.test(tailText(rest))) {
      // Fall through to the GraphQL command for a second, independent attempt.
      const args = ['repo', 'create', `${owner}/${repo}`, visibility === 'private' ? '--private' : '--public']
      if (description && description.trim()) args.push('--description', description.trim())
      const fallback = await run(ctx, config, { argv: [ghPath, ...args], timeoutMs: 90000, signal })
      if (fallback.code === 0) return fallback
      return {
        ...fallback,
        stdout: '',
        stderr: `REST: ${tailText(rest)}\nGraphQL: ${tailText(fallback)}`,
      }
    }
    return rest
  }
  const args = ['repo', 'create', `${owner}/${repo}`, visibility === 'private' ? '--private' : '--public']
  if (description && description.trim()) args.push('--description', description.trim())
  return run(ctx, config, {
    argv: [ghPath, ...args],
    timeoutMs: 90000,
    signal,
  })
}

export async function ghLogin(ctx, config, ghPath, signal) {
  const result = await run(ctx, config, {
    argv: [ghPath, 'api', 'user', '--jq', '.login'],
    timeoutMs: 20000,
    signal,
  })
  return result.code === 0 ? (result.stdout || '').trim() : ''
}

export function buildAuthArgv(config, ghPath, mode) {
  const scopes = config.ghAuthScopes.join(',')
  if (mode === 'refresh') {
    return [ghPath, 'auth', 'refresh', '--hostname', 'github.com', '--clipboard', '--scopes', scopes]
  }
  return [ghPath, 'auth', 'login', '--hostname', 'github.com', '--git-protocol', 'https', '--web', '--clipboard', '--scopes', scopes]
}

export function withoutClipboard(argv) {
  return argv.filter((item) => item !== '--clipboard')
}

export function normalizeDisplayPath(path) {
  return basename(String(path || ''))
}
