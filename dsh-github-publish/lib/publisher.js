/**
 * Publish engine: one task at a time, from environment probe to a pushed GitHub
 * repository. The engine is transport agnostic; the Host plugin exposes it over
 * Connection Fetch routes and an agent tool.
 */
import { readdir, readFile, realpath, stat } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

import {
  GITHUB_DEVICE_URL,
  PublishError,
  buildAuthArgv,
  detectCredentialHelper,
  detectEnvironment,
  ghApiUser,
  ghRepoCreate,
  ghRepoInfo,
  gitBranch,
  gitRemoteUrl,
  gitTopLevel,
  isSshRemote,
  isWithin,
  isValidRepoName,
  normalizeConfig,
  parseGitHubRemote,
  readGitRemoteFast,
  readStream,
  runGh,
  runGit,
  samePath,
  sanitizeRepoName,
  setupCredentialHelper,
  spawnStreaming,
  tailText,
  withoutClipboard,
} from './commands.js'

const STEPS = [
  { id: 'env', severity: 'info' },
  { id: 'auth', severity: 'info' },
  { id: 'prepare', severity: 'info' },
  { id: 'commit', severity: 'info' },
  { id: 'create-repo', severity: 'info' },
  { id: 'push', severity: 'info' },
  { id: 'pages', severity: 'info' },
  { id: 'done', severity: 'info' },
]

const JUNK_DIR_NAMES = ['node_modules', '.venv', 'venv', '__pycache__', 'dist', 'build', 'coverage', '.next', '.cache', 'target']
const SENSITIVE_NAME = /^(\.env(\..*)?|\.npmrc|\.netrc|id_rsa|id_ed25519|credentials\.json|secrets?\.(json|ya?ml|txt)|.*\.(pem|key|p12|pfx))$/i
const BRANCH_NAME = /^[A-Za-z0-9._/-]{1,200}$/

function now() {
  return Date.now()
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${bytes} B`
}

function abortedError() {
  return new PublishError('CANCELLED', '已取消发布')
}

function classifyPushFailure(text) {
  const value = String(text || '').toLowerCase()
  if (value.includes('could not read username') || value.includes('authentication failed') || value.includes('terminal prompts disabled') || value.includes('permission denied')) return 'PUSH_AUTH'
  if (value.includes('repository not found') || value.includes('does not appear to be a git repository')) return 'REPO_NOT_FOUND'
  if (value.includes('could not resolve host') || value.includes('failed to connect') || value.includes('timed out') || value.includes('proxy')) return 'PUSH_NETWORK'
  if (value.includes('file size limit') || value.includes('exceeds github')) return 'PUSH_LARGE_FILE'
  if (value.includes('gh013') || value.includes('push declined') || value.includes('protected branch')) return 'PUSH_RULE'
  if (value.includes('refusing to allow') && value.includes('workflow')) return 'PUSH_SCOPE'
  return 'PUSH_FAILED'
}

function isIgnoredProjectName(name) {
  return name.startsWith('.')
    || name.startsWith('~')
    || name === 'node_modules'
    || name === '_lt'
    || /^pip[-_]/i.test(name)
    || JUNK_DIR_NAMES.includes(name)
}

async function walkFiles(root, signal) {  const files = []
  const stack = [root]
  const startedAt = now()
  while (stack.length > 0 && files.length < 6000 && now() - startedAt < 2500) {
    if (signal && signal.aborted) break
    const dir = stack.pop()
    let entries
    try {
      entries = await readdir(dir, { withFileTypes: true })
    } catch {
      continue
    }
    for (const entry of entries) {
      if (entry.name === '.git' || JUNK_DIR_NAMES.includes(entry.name)) continue
      const path = join(dir, entry.name)
      if (entry.isDirectory()) {
        stack.push(path)
      } else if (entry.isFile()) {
        try {
          const info = await stat(path)
          files.push({ path: path.slice(root.length + 1), size: info.size })
        } catch {
          // unreadable file: ignore
        }
      }
      if (files.length >= 6000) break
    }
  }
  return files
}

async function isFile(path) {
  try {
    const info = await stat(path)
    return info.isFile()
  } catch {
    return false
  }
}

function pagesUrl(owner, repo) {
  const login = String(owner || '').toLowerCase()
  const name = String(repo || '')
  if (!login || !name) return ''
  if (name.toLowerCase() === `${login}.github.io`) return `https://${login}.github.io/`
  return `https://${login}.github.io/${name}/`
}

export class Publisher {
  constructor(ctx, config) {
    this.ctx = ctx
    this.config = normalizeConfig(config)
    this.task = null
    this.controller = null
    this.proc = null
    this.disposed = false
    this.selfDir = fileURLToPath(new URL('..', import.meta.url))
    this.cache = {
      env: null,
      envAt: 0,
      projects: null,
      projectsAt: 0,
      roots: null,
      rootsAt: 0,
    }
  }

  async environment(force = false) {
    if (!force && this.cache.env && now() - this.cache.envAt < 60000) return this.cache.env
    const env = await detectEnvironment(this.ctx, this.config)
    this.cache.env = env
    this.cache.envAt = now()
    return env
  }

  async workspaceRoots(force = false) {
    if (!force && this.cache.roots && now() - this.cache.rootsAt < 30000) return this.cache.roots
    const roots = []
    const registry = this.ctx.get('workspaceRegistry')
    if (registry && typeof registry.list === 'function') {
      try {
        for (const workspace of registry.list()) {
          if (workspace && typeof workspace.path === 'string' && workspace.path) {
            const path = resolve(workspace.path)
            if (!roots.some((item) => samePath(item.path, path))) {
              roots.push({ path, title: workspace.title || basename(path) })
            }
          }
        }
      } catch {
        // registry read failure: fall through to configured roots
      }
    }
    for (const item of this.config.allowedRoots) {
      const path = resolve(item)
      if (!roots.some((entry) => samePath(entry.path, path))) {
        roots.push({ path, title: basename(path) })
      }
    }
    if (roots.length === 0) {
      const workingDirectory = this.ctx.get('workingDirectory')
      const fallback = workingDirectory && typeof workingDirectory.defaultDirectory === 'string'
        ? workingDirectory.defaultDirectory
        : ''
      if (fallback) roots.push({ path: resolve(fallback), title: basename(fallback) })
    }
    this.cache.roots = roots
    this.cache.rootsAt = now()
    return roots
  }

  async assertAllowed(realPath) {
    const roots = await this.workspaceRoots()
    if (roots.length === 0) return
    if (roots.some((root) => isWithin(realPath, root.path))) return
    throw new PublishError('PATH_NOT_ALLOWED', `目录不在允许的工作区内：${realPath}`)
  }

  async projects(force = false) {
    if (!force && this.cache.projects && now() - this.cache.projectsAt < 15000) return this.cache.projects
    const roots = await this.workspaceRoots()
    const items = []
    const seen = new Set()
    for (const root of roots) {
      let entries = []
      try {
        entries = await readdir(root.path, { withFileTypes: true })
      } catch {
        continue
      }
      const children = []
      for (const entry of entries) {
        if (!entry.isDirectory()) continue
        if (isIgnoredProjectName(entry.name)) continue
        children.push({ path: join(root.path, entry.name), name: entry.name, isRoot: false })
      }
      const candidates = children.length > 0
        ? children
        : [{ path: root.path, name: root.title, isRoot: true }]
      for (const candidate of candidates) {
        const key = candidate.path.toLowerCase()
        if (seen.has(key)) continue
        if (samePath(candidate.path, this.selfDir)) continue
        seen.add(key)
        try {
          const info = await stat(candidate.path)
          if (!info.isDirectory()) continue
          const isRepo = await stat(join(candidate.path, '.git')).then(() => true, () => false)
          const remote = isRepo ? await readGitRemoteFast(candidate.path) : ''
          const parsed = remote ? parseGitHubRemote(remote) : null
          items.push({
            path: candidate.path,
            name: candidate.name,
            isRoot: candidate.isRoot,
            isRepo,
            remote,
            owner: parsed ? parsed.owner : '',
            repo: parsed ? parsed.repo : '',
            mtime: info.mtimeMs,
            workspace: root.title,
          })
        } catch {
          // unreadable candidate: skip
        }
      }
    }
    items.sort((left, right) => right.mtime - left.mtime)
    const limited = items.slice(0, this.config.scanLimit)
    this.cache.projects = limited
    this.cache.projectsAt = now()
    return limited
  }

  async guessDescription(realPath) {
    try {
      const text = await readFile(join(realPath, 'README.md'), 'utf8')
      const heading = /^#\s+(.+)$/m.exec(text.slice(0, 4096))
      if (heading) {
        const cleaned = heading[1].replace(/[*_`]/g, '').trim()
        if (cleaned) return cleaned.slice(0, 200)
      }
    } catch {
      // no README
    }
    return basename(realPath)
  }

  async analyze(realPath, isRepo, env, signal) {
    const entries = []
    let changed = 0
    let untracked = 0
    let trackedCount = 0
    if (isRepo) {
      const status = await runGit(this.ctx, this.config, env, realPath, ['status', '--porcelain'], { timeoutMs: 30000, signal })
      const lines = (status.stdout || '').split(/\r?\n/).filter(Boolean)
      changed = lines.filter((line) => !line.startsWith('??')).length
      untracked = lines.filter((line) => line.startsWith('??')).length
      const paths = []
      for (const line of lines) {
        const match = /^(..) (.+)$/.exec(line)
        if (!match) continue
        let path = match[2]
        const arrow = path.indexOf(' -> ')
        if (arrow >= 0) path = path.slice(arrow + 4)
        paths.push(path.replace(/^"|"$/g, ''))
      }
      for (const path of paths.slice(0, 3000)) {
        try {
          const info = await stat(join(realPath, path))
          if (info.isFile()) entries.push({ path, size: info.size })
        } catch {
          // deleted file in status: ignore
        }
      }
      try {
        const listed = await runGit(this.ctx, this.config, env, realPath, ['ls-files'], { timeoutMs: 30000, signal })
        trackedCount = (listed.stdout || '').split(/\r?\n/).filter(Boolean).length
      } catch {
        trackedCount = 0
      }
    } else {
      const walked = await walkFiles(realPath, signal)
      for (const file of walked) entries.push(file)
    }

    let totalBytes = 0
    const large = []
    const sensitive = []
    for (const file of entries) {
      totalBytes += file.size
      if (file.size > this.config.warnFileBytes) large.push(file)
      if (SENSITIVE_NAME.test(basename(file.path))) sensitive.push(file.path)
    }
    large.sort((left, right) => right.size - left.size)

    let hasGitignore = false
    const junkDirs = []
    try {
      const top = await readdir(realPath, { withFileTypes: true })
      for (const entry of top) {
        if (entry.name === '.gitignore') hasGitignore = true
        if (entry.isDirectory() && JUNK_DIR_NAMES.includes(entry.name)) junkDirs.push(entry.name)
      }
    } catch {
      // ignore
    }
    let hasWorkflows = false
    try {
      const workflows = await stat(join(realPath, '.github', 'workflows'))
      hasWorkflows = workflows.isDirectory()
    } catch {
      hasWorkflows = false
    }

    return {
      fileCount: trackedCount + entries.length,
      changed,
      untracked,
      totalBytes,
      large: large.slice(0, 8),
      sensitive: sensitive.slice(0, 8),
      hasGitignore,
      junkDirs,
      hasWorkflows,
      truncated: entries.length >= 6000,
    }
  }

  async inspect(rawPath) {
    const env = await this.environment()
    if (!env.git.ok) throw new PublishError('GIT_MISSING', `未找到 git 可执行文件${env.git.path ? `：${env.git.path}` : ''}`)
    if (!env.gh.ok) throw new PublishError('GH_MISSING', `未找到 gh 可执行文件${env.gh.path ? `：${env.gh.path}` : ''}`)
    const input = String(rawPath || '').trim()
    if (!input) throw new PublishError('PATH_REQUIRED', '请选择项目目录')
    let realPath
    try {
      realPath = await realpath(resolve(input))
    } catch {
      throw new PublishError('PATH_NOT_FOUND', `目录不存在：${input}`)
    }
    const info = await stat(realPath)
    if (!info.isDirectory()) throw new PublishError('NOT_A_DIRECTORY', `不是目录：${realPath}`)
    await this.assertAllowed(realPath)

    const top = await gitTopLevel(this.ctx, this.config, env.git.path, realPath)
    if (top && !samePath(top, realPath)) {
      throw new PublishError('NESTED_REPO', `该目录位于另一个 Git 仓库（${top}）内，请直接发布仓库根目录`)
    }
    const isRepo = Boolean(top)
    let branch = ''
    let remote = ''
    if (isRepo) {
      branch = await gitBranch(this.ctx, this.config, env.git.path, realPath)
      remote = await gitRemoteUrl(this.ctx, this.config, env.git.path, realPath)
    }
    const parsedRemote = remote ? parseGitHubRemote(remote) : null
    const account = env.auth.account || ''
    const name = basename(realPath)
    const suggestedName = sanitizeRepoName(name) || name.toLowerCase()
    const analysis = await this.analyze(realPath, isRepo, env, undefined)

    const warnings = []
    if (analysis.fileCount === 0) warnings.push({ code: 'EMPTY_PROJECT', severity: 'block' })
    if (isRepo && !branch) warnings.push({ code: 'DETACHED_HEAD', severity: 'block' })
    for (const file of analysis.large) {
      const blocking = file.size > this.config.blockFileBytes
      warnings.push({
        code: blocking ? 'BLOCKING_FILE' : 'LARGE_FILE',
        severity: blocking ? 'block' : 'warn',
        params: { path: file.path, size: formatBytes(file.size), bytes: String(file.size) },
      })
    }
    for (const path of analysis.sensitive) {
      warnings.push({ code: 'SENSITIVE_FILE', severity: 'warn', params: { path } })
    }
    if (analysis.fileCount > this.config.warnFileCount) {
      warnings.push({ code: 'MANY_FILES', severity: 'warn', params: { count: String(analysis.fileCount) } })
    }
    if (analysis.totalBytes > this.config.warnTotalBytes) {
      warnings.push({ code: 'BIG_TOTAL', severity: 'warn', params: { size: formatBytes(analysis.totalBytes) } })
    }
    if (analysis.junkDirs.length > 0 && !analysis.hasGitignore) {
      warnings.push({ code: 'NO_GITIGNORE', severity: 'warn', params: { names: analysis.junkDirs.join(', ') } })
    }
    if (analysis.hasWorkflows && env.auth.scopes.length > 0 && !env.auth.scopes.includes('workflow')) {
      warnings.push({ code: 'MISSING_WORKFLOW_SCOPE', severity: 'warn' })
    }
    if (remote && !parsedRemote) {
      warnings.push({ code: 'NON_GITHUB_REMOTE', severity: 'block', params: { url: remote } })
    }
    if (remote && isSshRemote(remote)) {
      warnings.push({ code: 'SSH_REMOTE', severity: 'warn', params: { url: remote } })
    }
    if (parsedRemote && account && parsedRemote.owner.toLowerCase() !== account.toLowerCase()) {
      warnings.push({ code: 'FOREIGN_REMOTE', severity: 'block', params: { owner: parsedRemote.owner, repo: parsedRemote.repo } })
    }
    if (!env.auth.authenticated) warnings.push({ code: 'AUTH_REQUIRED', severity: 'info' })

    const targetOwner = parsedRemote ? parsedRemote.owner : account
    const targetRepo = parsedRemote ? parsedRemote.repo : suggestedName
    let repoExists = null
    let remoteVisibility = ''
    if (targetOwner) {
      const view = await ghRepoInfo(this.ctx, this.config, env.gh.path, targetOwner, targetRepo, { timeoutMs: 12000 })
      repoExists = view.exists === true ? true : view.exists === false ? false : null
      remoteVisibility = view.visibility || ''
      if (repoExists === true && !remote) {
        warnings.push({ code: 'REPO_EXISTS', severity: 'warn', params: { owner: targetOwner, repo: targetRepo } })
      }
    }

    const rootIndex = await isFile(join(realPath, 'index.html'))
    const docsIndex = await isFile(join(realPath, 'docs', 'index.html'))
    const pages = rootIndex
      ? { eligible: true, sourcePath: '/', htmlFile: 'index.html' }
      : docsIndex
        ? { eligible: true, sourcePath: '/docs', htmlFile: 'docs/index.html' }
        : { eligible: false, sourcePath: '/', htmlFile: '', reason: 'NO_INDEX' }

    return {
      ok: true,
      project: {
        path: realPath,
        name,
        isRepo,
        branch,
        remote,
        owner: parsedRemote ? parsedRemote.owner : '',
        repo: parsedRemote ? parsedRemote.repo : '',
        repoExists,
        remoteVisibility,
        target: { owner: targetOwner, repo: targetRepo },
        pages,
        files: {
          changed: analysis.changed,
          untracked: analysis.untracked,
          total: analysis.fileCount,
        },
        analysis: {
          totalBytes: analysis.totalBytes,
          totalSize: formatBytes(analysis.totalBytes),
          junkDirs: analysis.junkDirs,
          hasGitignore: analysis.hasGitignore,
          truncated: analysis.truncated,
        },
        warnings,
        suggested: {
          repoName: suggestedName,
          visibility: this.config.defaultVisibility,
          description: await this.guessDescription(realPath),
          commitMessage: isRepo ? `Update ${name}` : `Initial commit: ${name}`,
          branch: branch || this.config.defaultBranch,
        },
      },
    }
  }

  async start(options) {
    if (this.task && this.task.status === 'running') {
      return { ok: false, code: 'BUSY', message: '已有发布任务正在运行', task: this.snapshot() }
    }
    if (this.disposed) return { ok: false, code: 'DISPOSED', message: '插件已卸载' }
    const opts = options && typeof options === 'object' ? options : {}
    const inspection = await this.inspect(opts.path)
    const project = inspection.project
    const warnings = project.warnings.filter((warning) => warning.severity === 'warn' || warning.severity === 'block')

    if (warnings.length > 0 && !opts.confirmWarnings) {
      return { ok: false, code: 'needs-confirmation', warnings, project }
    }
    if (project.repoExists === true && !project.remote && opts.useExisting !== true) {
      return { ok: false, code: 'repo-exists', project }
    }
    const foreign = warnings.find((warning) => warning.code === 'FOREIGN_REMOTE' || warning.code === 'NON_GITHUB_REMOTE')
    if (foreign && !opts.confirmForeignRemote && !this.config.allowForeignRemote) {
      return { ok: false, code: 'foreign-remote', warning: foreign, project }
    }

    let repoName = String(opts.repoName || project.suggested.repoName || '').trim()
    if (!project.remote) {
      if (!isValidRepoName(repoName)) {
        return { ok: false, code: 'INVALID_REPO_NAME', message: `仓库名不合法：${repoName || '(空)'}` }
      }
    } else {
      repoName = project.repo || repoName
    }
    const branch = String(opts.branch || project.suggested.branch || this.config.defaultBranch).trim()
    if (!BRANCH_NAME.test(branch) || branch.includes('..') || branch.startsWith('-') || branch.endsWith('.git')) {
      return { ok: false, code: 'INVALID_BRANCH', message: `分支名不合法：${branch}` }
    }
    const visibility = opts.visibility === 'private' ? 'private' : 'public'
    const description = String(opts.description || project.suggested.description || '').trim().slice(0, 350)
    const commitMessage = String(opts.commitMessage || project.suggested.commitMessage || `Update ${project.name}`).trim().slice(0, 500)
    const pagesRequested = opts.pages === undefined ? this.config.defaultPages : opts.pages === true
    if (pagesRequested && !project.pages.eligible) {
      return {
        ok: false,
        code: 'PAGES_NOT_ELIGIBLE',
        message: '项目没有根目录 index.html 或 docs/index.html，无法开启 GitHub Pages',
        project,
      }
    }

    const task = {
      id: `pub-${now().toString(36)}`,
      kind: 'publish',
      status: 'running',
      phase: 'env',
      path: project.path,
      name: project.name,
      repoName,
      visibility,
      description,
      branch,
      commitMessage,
      useExisting: opts.useExisting === true,
      pagesEnabled: pagesRequested,
      pages: null,
      owner: '',
      repo: '',
      steps: STEPS.map((step) => ({ id: step.id, status: 'pending', detail: '', startedAt: 0, finishedAt: 0 })),
      logs: [],
      auth: null,
      warnings,
      env: null,
      repoUrl: '',
      error: null,
      startedAt: now(),
      finishedAt: 0,
      cancelRequested: false,
    }
    this.task = task
    this.controller = new AbortController()
    const signal = this.controller.signal
    void this.execute(task, opts, signal)
    return { ok: true, task: this.snapshot() }
  }

  async authorizeOnly() {
    if (this.task && this.task.status === 'running') {
      return { ok: false, code: 'BUSY', message: '已有任务正在运行', task: this.snapshot() }
    }
    if (this.disposed) return { ok: false, code: 'DISPOSED', message: '插件已卸载' }
    const task = {
      id: `auth-${now().toString(36)}`,
      kind: 'authorize',
      status: 'running',
      phase: 'env',
      path: '',
      name: 'GitHub',
      repoName: '',
      visibility: 'public',
      description: '',
      branch: '',
      commitMessage: '',
      useExisting: false,
      pagesEnabled: false,
      pages: null,
      owner: '',
      repo: '',
      steps: STEPS.map((step) => ({ id: step.id, status: 'pending', detail: '', startedAt: 0, finishedAt: 0 })),
      logs: [],
      auth: null,
      warnings: [],
      env: null,
      repoUrl: '',
      error: null,
      startedAt: now(),
      finishedAt: 0,
      cancelRequested: false,
    }
    this.task = task
    this.controller = new AbortController()
    void this.executeAuthOnly(task, this.controller.signal)
    return { ok: true, task: this.snapshot() }
  }

  async executeAuthOnly(task, signal) {
    try {
      this.log(task, '开始 GitHub 授权…')
      const env = await this.step(task, 'env', async () => {
        const detected = await this.environment(true)
        if (!detected.gh.ok) {
          throw new PublishError('GH_MISSING', `未找到 gh 可执行文件${detected.gh.path ? `：${detected.gh.path}` : ''}`)
        }
        return detected
      })
      await this.step(task, 'auth', async () => {
        await this.authorize(task, env, signal, { fallbackLogin: true })
        return undefined
      })
      for (const id of ['prepare', 'commit', 'create-repo', 'push', 'pages']) {
        const step = task.steps.find((item) => item.id === id)
        if (step) step.status = 'skipped'
      }
      await this.step(task, 'done', async () => undefined)
      task.status = 'succeeded'
      task.phase = 'done'
      this.cache.env = null
      this.cache.envAt = 0
      this.log(task, 'GitHub 授权完成', 'success')
    } catch (error) {
      const cancelled = signal.aborted || (error && error.code === 'CANCELLED')
      if (cancelled) {
        task.status = 'cancelled'
        task.phase = 'cancelled'
        task.cancelRequested = true
        this.log(task, '授权已取消', 'warn')
      } else {
        task.status = 'failed'
        task.error = {
          code: (error && error.code) || 'INTERNAL',
          message: (error && error.message) || String(error),
          detail: error && error.data ? error.data : null,
        }
        this.log(task, `授权失败：${task.error.message}`, 'error')
      }
    } finally {
      task.finishedAt = now()
      this.controller = null
      this.proc = null
    }
  }

  async execute(task, opts, signal) {
    let env = null
    try {
      this.log(task, `开始发布 ${task.name} → ${task.repoName}`)
      env = await this.step(task, 'env', async () => {
        const detected = await this.environment(true)
        task.env = {
          gh: detected.gh,
          git: detected.git,
          proxy: detected.proxy,
          auth: detected.auth,
          credentialHelper: detected.credentialHelper,
        }
        if (!detected.gh.ok) throw new PublishError('GH_MISSING', `未找到 gh 可执行文件${detected.gh.path ? `：${detected.gh.path}` : ''}${detected.gh.error ? `（${detected.gh.error}）` : ''}`)
        if (!detected.git.ok) throw new PublishError('GIT_MISSING', `未找到 git 可执行文件${detected.git.path ? `：${detected.git.path}` : ''}${detected.git.error ? `（${detected.git.error}）` : ''}`)
        this.log(task, `环境就绪：${detected.gh.version || 'gh'} / ${detected.git.version || 'git'}`)
        return detected
      })
      this.throwIfAborted(signal)

      await this.step(task, 'auth', async () => {
        const auth = env.auth
        if (auth.authenticated && (auth.scopes.length === 0 || auth.scopes.includes('repo'))) {
          task.auth = { status: 'authorized', mode: 'existing', code: '', url: GITHUB_DEVICE_URL, account: auth.account, scopes: auth.scopes }
          this.log(task, `已检测到 GitHub 登录：${auth.account || '(当前账号)'}`)
          if (auth.status === 'unverified') this.log(task, '无法在线确认账号与权限，将直接尝试推送', 'warn')
          return 'skipped'
        }
        if (!auth.authenticated && auth.status !== 'missing') {
          throw new PublishError('AUTH_UNKNOWN', `无法确认 GitHub 登录状态${auth.message ? `：${auth.message}` : ''}`)
        }
        await this.authorize(task, env, signal)
        const refreshed = await this.environment(true)
        env.auth = refreshed.auth
        return undefined
      })
      this.throwIfAborted(signal)

      const prepared = await this.step(task, 'prepare', async () => {
        const top = await gitTopLevel(this.ctx, this.config, env.git.path, task.path)
        if (top && !samePath(top, task.path)) {
          throw new PublishError('NESTED_REPO', `该目录位于另一个 Git 仓库（${top}）内，请直接发布仓库根目录`)
        }
        const isRepo = Boolean(top)
        if (!isRepo) {
          const init = await this.git(env, task.path, ['init', '-b', task.branch], signal, 60000)
          if (init.code !== 0) throw new PublishError('GIT_INIT_FAILED', `git init 失败：${tailText(init)}`)
          this.log(task, `已初始化 Git 仓库（分支 ${task.branch}）`)
        }
        await this.ensureIdentity(task, env, task.path, signal)
        await this.ensureCredentialHelper(task, env)
        const remote = await gitRemoteUrl(this.ctx, this.config, env.git.path, task.path)
        const parsed = remote ? parseGitHubRemote(remote) : null
        if (parsed && env.auth.account && parsed.owner.toLowerCase() !== env.auth.account.toLowerCase() && !opts.confirmForeignRemote && !this.config.allowForeignRemote) {
          throw new PublishError('FOREIGN_REMOTE', `远端仓库属于 ${parsed.owner}，与当前账号 ${env.auth.account} 不一致`)
        }
        if (remote && !parsed) {
          throw new PublishError('NON_GITHUB_REMOTE', `远端不是 GitHub 地址：${remote}`)
        }
        const branch = await gitBranch(this.ctx, this.config, env.git.path, task.path)
        if (!branch) throw new PublishError('DETACHED_HEAD', '当前仓库处于 detached HEAD，无法确定要推送的分支')
        task.branch = branch
        return { isRepo, remote, parsed }
      })
      this.throwIfAborted(signal)

      await this.step(task, 'commit', async () => {
        const added = await this.git(env, task.path, ['add', '-A'], signal, 180000)
        if (added.code !== 0) throw new PublishError('GIT_ADD_FAILED', `git add 失败：${tailText(added)}`)
        const diff = await this.git(env, task.path, ['diff', '--cached', '--quiet'], signal, 60000)
        if (diff.code === 0) {
          this.log(task, '没有需要提交的新改动')
          return 'skipped'
        }
        if (diff.code !== 1) throw new PublishError('GIT_COMMIT_FAILED', `检查暂存区失败：${tailText(diff)}`)
        const commit = await this.git(env, task.path, ['commit', '-m', task.commitMessage], signal, 180000)
        if (commit.code !== 0) throw new PublishError('GIT_COMMIT_FAILED', `git commit 失败：${tailText(commit)}`)
        this.log(task, `已提交：${task.commitMessage}`)
        return undefined
      })
      this.throwIfAborted(signal)

      const created = await this.step(task, 'create-repo', async () => {
        if (prepared.remote) {
          this.log(task, `使用已有远端：${prepared.remote}`)
          return 'skipped'
        }
        let account = env.auth.account
        if (!account) {
          const user = await ghApiUser(this.ctx, this.config, env.gh.path, signal)
          account = user.login
          env.auth.account = account
          this.log(task, `GitHub 账号：${account}`)
        }
        if (!account) throw new PublishError('AUTH_FAILED', '无法确定当前 GitHub 账号')
        const fullName = `${account}/${task.repoName}`
        if (task.useExisting) {
          const view = await ghRepoInfo(this.ctx, this.config, env.gh.path, account, task.repoName, { timeoutMs: 20000 })
          if (view.exists !== true) throw new PublishError('REPO_NOT_FOUND', `仓库 ${fullName} 不存在`)
        } else {
          const result = await ghRepoCreate(this.ctx, this.config, env.gh.path, account, task.repoName, task.visibility, task.description, signal, env.auth.account)
          if (result.code !== 0) {
            const text = tailText(result)
            const view = await ghRepoInfo(this.ctx, this.config, env.gh.path, account, task.repoName, { timeoutMs: 20000 })
            if (view.exists === true) {
              this.log(task, '仓库创建响应异常，但远端仓库已存在，继续发布', 'warn')
            } else if (/already exists/i.test(text)) {
              throw new PublishError('REPO_EXISTS', `仓库 ${fullName} 已存在；请选择“推送到已有仓库”或改名`)
            } else {
              throw new PublishError('REPO_CREATE_FAILED', `创建仓库失败：${text}`)
            }
          } else {
            this.log(task, `已创建仓库 ${fullName}（${task.visibility === 'private' ? '私有' : '公开'}）`)
          }
        }
        const url = `https://github.com/${fullName}.git`
        const added = await this.git(env, task.path, ['remote', 'add', 'origin', url], signal, 30000)
        if (added.code !== 0) {
          if (/already exists/i.test(tailText(added))) {
            await this.git(env, task.path, ['remote', 'set-url', 'origin', url], signal, 30000)
          } else {
            throw new PublishError('REMOTE_ADD_FAILED', `添加 origin 失败：${tailText(added)}`)
          }
        }
        return { url, owner: account, repo: task.repoName }
      })
      this.throwIfAborted(signal)

      await this.step(task, 'push', async () => {
        const remote = (created && created.url) || prepared.remote || ''
        const parsed = parseGitHubRemote(remote)
        let args
        if (isSshRemote(remote) && parsed) {
          const httpsUrl = `https://github.com/${parsed.owner}/${parsed.repo}.git`
          args = ['push', httpsUrl, task.branch]
          this.log(task, '远端是 SSH 地址，本次改用 HTTPS 推送（不修改 origin）')
        } else {
          args = ['push', '-u', 'origin', task.branch]
        }
        const result = await this.git(env, task.path, args, signal, 0)
        if (result.code !== 0) {
          const text = tailText(result)
          throw new PublishError(classifyPushFailure(text), `推送失败：${text}`)
        }
        if (parsed) {
          task.owner = parsed.owner
          task.repo = parsed.repo
          task.repoUrl = `https://github.com/${parsed.owner}/${parsed.repo}`
        } else if (env.auth.account) {
          task.owner = env.auth.account
          task.repo = task.repoName
          task.repoUrl = `https://github.com/${env.auth.account}/${task.repoName}`
        }
        this.log(task, `已推送：${task.repoUrl || task.repoName}`)
      })
      this.throwIfAborted(signal)

      await this.step(task, 'pages', async () => {
        if (!task.pagesEnabled) {
          task.pages = { enabled: false }
          return 'skipped'
        }
        const step = task.steps.find((item) => item.id === 'pages')
        try {
          const owner = task.owner
          const repo = task.repo
          if (!owner || !repo) throw new PublishError('PAGES_FAILED', '无法确定仓库信息')
          const tracked = await this.git(env, task.path, ['ls-files', '--', 'index.html', 'docs/index.html'], signal, 30000)
          const listed = new Set((tracked.stdout || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean))
          let sourcePath = ''
          if (listed.has('index.html')) sourcePath = '/'
          else if (listed.has('docs/index.html')) sourcePath = '/docs'
          if (!sourcePath) throw new PublishError('PAGES_NO_INDEX', '仓库中没有已提交的 index.html 或 docs/index.html')
          const pages = await this.enablePages(task, env, owner, repo, task.branch, sourcePath, signal)
          task.pages = { enabled: true, ...pages }
          this.log(task, `GitHub Pages 已开启：${pages.url}（${pages.status}）`, 'success')
        } catch (error) {
          task.pages = {
            enabled: false,
            error: {
              code: (error && error.code) || 'PAGES_FAILED',
              message: (error && error.message) || String(error),
            },
          }
          if (step) {
            step.status = 'failed'
            step.detail = task.pages.error.message
          }
          this.log(task, `GitHub Pages 开启失败：${task.pages.error.message}`, 'warn')
        }
        return undefined
      })
      this.throwIfAborted(signal)

      await this.step(task, 'done', async () => {
        if (!task.repoUrl && env.auth.account) {
          task.repoUrl = `https://github.com/${env.auth.account}/${task.repoName}`
        }
        return undefined
      })
      task.status = 'succeeded'
      task.phase = 'done'
      this.cache.projects = null
      this.cache.projectsAt = 0
      this.log(task, `发布完成：${task.repoUrl || task.repoName}`, 'success')
    } catch (error) {
      const cancelled = signal.aborted || (error && error.code === 'CANCELLED')
      if (cancelled) {
        task.status = 'cancelled'
        task.phase = 'cancelled'
        task.cancelRequested = true
        this.log(task, '发布已取消', 'warn')
      } else {
        task.status = 'failed'
        task.error = {
          code: (error && error.code) || 'INTERNAL',
          message: (error && error.message) || String(error),
          detail: error && error.data ? error.data : null,
        }
        this.log(task, `发布失败：${task.error.message}`, 'error')
      }
    } finally {
      task.finishedAt = now()
      this.controller = null
      this.proc = null
    }
  }

  throwIfAborted(signal) {
    if (signal && signal.aborted) throw abortedError()
  }

  async step(task, id, work) {
    const step = task.steps.find((item) => item.id === id)
    task.phase = id
    step.status = 'running'
    step.startedAt = now()
    try {
      const result = await work()
      if (step.status !== 'failed') {
        step.status = result === 'skipped' ? 'skipped' : 'done'
      }
      return result === 'skipped' ? null : result
    } catch (error) {
      step.status = 'failed'
      step.detail = error && error.message ? error.message : String(error)
      throw error
    } finally {
      step.finishedAt = now()
    }
  }

  log(task, text, level = 'info') {
    const line = { t: now(), level, text: String(text) }
    task.logs.push(line)
    if (task.logs.length > this.config.logLimit) {
      task.logs.splice(0, task.logs.length - this.config.logLimit)
    }
    if (level === 'error' || level === 'warn') {
      console.warn(`[github-publish] ${text}`)
    }
  }

  async git(env, cwd, args, signal, timeoutMs) {
    return runGit(this.ctx, this.config, env, cwd, args, { signal, timeoutMs })
  }

  async gh(env, args, signal, timeoutMs, stdin) {
    return runGh(this.ctx, this.config, env, args, { signal, timeoutMs, stdin })
  }

  async enablePages(task, env, owner, repo, branch, sourcePath, signal) {
    const sourceArgs = ['-f', `source[branch]=${branch}`, '-f', `source[path]=${sourcePath}`]
    let result = await this.gh(env, ['api', '--method', 'POST', `repos/${owner}/${repo}/pages`, ...sourceArgs], signal, 30000)
    if (result.code !== 0) {
      const postError = tailText(result)
      result = await this.gh(env, ['api', '--method', 'PUT', `repos/${owner}/${repo}/pages`, ...sourceArgs], signal, 30000)
      if (result.code !== 0) {
        const verify = await this.gh(env, ['api', `repos/${owner}/${repo}/pages`], signal, 20000)
        if (verify.code !== 0) {
          throw new PublishError('PAGES_FAILED', `开启/更新 Pages 失败：POST ${postError} / PUT ${tailText(result)}`)
        }
        this.log(task, 'Pages 更新响应异常，但站点已生效，继续', 'warn')
        result = verify
      }
    }
    let data = {}
    const info = await this.gh(env, ['api', `repos/${owner}/${repo}/pages`], signal, 20000)
    if (info.code === 0) {
      try {
        data = JSON.parse(info.stdout)
      } catch {
        data = {}
      }
    }
    const url = data.html_url || pagesUrl(owner, repo)
    const status = data.status || 'building'
    let currentHomepage = ''
    const repoInfo = await this.gh(env, ['api', `repos/${owner}/${repo}`], signal, 20000)
    if (repoInfo.code === 0) {
      try {
        currentHomepage = String(JSON.parse(repoInfo.stdout).homepage || '')
      } catch {
        currentHomepage = ''
      }
    }
    if (currentHomepage === url) {
      // The Website field already points at this Pages site.
    } else if (!currentHomepage) {
      const patch = await this.gh(env, ['api', '--method', 'PATCH', `repos/${owner}/${repo}`, '-f', `homepage=${url}`], signal, 20000)
      if (patch.code !== 0) {
        let applied = false
        const check = await this.gh(env, ['api', `repos/${owner}/${repo}`], signal, 20000)
        if (check.code === 0) {
          try {
            applied = String(JSON.parse(check.stdout).homepage || '') === url
          } catch {
            applied = false
          }
        }
        if (!applied) {
          this.log(task, 'Pages 已开启，但写入仓库 Website 字段失败', 'warn')
        }
      }
    } else {
      this.log(task, `保留仓库现有 Website 字段：${currentHomepage}`)
    }
    return { url, status, sourcePath }
  }

  async gitConfigGet(env, cwd, key, signal) {
    const result = await this.git(env, cwd, ['config', '--get', key], signal, 15000)
    return result.code === 0 ? (result.stdout || '').trim() : ''
  }

  async ensureIdentity(task, env, cwd, signal) {
    let name = await this.gitConfigGet(env, cwd, 'user.name', signal)
    let email = await this.gitConfigGet(env, cwd, 'user.email', signal)
    if (!name && this.config.identityName) name = this.config.identityName
    if (!email && this.config.identityEmail) email = this.config.identityEmail
    if (name && email) return { name, email }
    let user = { login: '', id: null }
    try {
      user = await ghApiUser(this.ctx, this.config, env.gh.path, signal)
    } catch {
      // fall back to a local placeholder below
    }
    const finalName = name || user.login || 'dsh'
    const finalEmail = email || (user.id && user.login
      ? `${user.id}+${user.login}@users.noreply.github.com`
      : user.login
        ? `${user.login}@users.noreply.github.com`
        : 'dsh@users.noreply.github.com')
    if (!name) await this.git(env, cwd, ['config', 'user.name', finalName], signal, 30000)
    if (!email) await this.git(env, cwd, ['config', 'user.email', finalEmail], signal, 30000)
    this.log(task, `已设置本仓库提交身份：${finalName} <${finalEmail}>`)
    return { name: finalName, email: finalEmail }
  }

  async ensureCredentialHelper(task, env) {
    const helper = await detectCredentialHelper(this.ctx, this.config, env.git.path)
    if (helper.ok) return
    this.log(task, '未检测到 GitHub git 凭据助手，运行 gh auth setup-git…', 'warn')
    await setupCredentialHelper(this.ctx, this.config, env.gh.path)
  }

  async authorize(task, env, signal, options = {}) {
    const refresh = options.forceLogin ? false : env.auth.authenticated
    task.auth = {
      status: 'waiting',
      mode: refresh ? 'refresh' : 'login',
      code: '',
      url: GITHUB_DEVICE_URL,
      account: env.auth.account || '',
    }
    this.log(task, refresh ? '当前 GitHub 授权缺少 repo scope，开始补充授权…' : '需要 GitHub 授权，正在打开浏览器…')
    const argv = buildAuthArgv(this.config, env.gh.path, refresh ? 'refresh' : 'login')
    let result = await this.authProcess(task, argv, signal)
    if (result.code !== 0 && /clipboard/i.test(result.text)) {
      this.log(task, '剪贴板不可用，改为在面板显示验证码…', 'warn')
      result = await this.authProcess(task, withoutClipboard(argv), signal)
    }
    if (result.code !== 0 && refresh && options.fallbackLogin) {
      this.log(task, '刷新授权失败，改为重新登录…', 'warn')
      return this.authorize(task, env, signal, { forceLogin: true })
    }
    if (result.code !== 0) {
      throw new PublishError('AUTH_FAILED', `GitHub 授权未完成：${result.text || `退出码 ${result.code}`}`)
    }
    const next = await this.environment(true)
    if (!next.auth.authenticated) {
      throw new PublishError('AUTH_FAILED', '授权命令已结束，但 gh 仍未检测到有效登录')
    }
    task.auth = {
      status: 'authorized',
      mode: refresh ? 'refresh' : 'login',
      code: '',
      url: GITHUB_DEVICE_URL,
      account: next.auth.account,
      scopes: next.auth.scopes,
    }
    env.auth = next.auth
    this.log(task, `授权完成：${next.auth.account || '(当前账号)'}`)
  }

  async authProcess(task, argv, signal) {
    let handle
    try {
      handle = spawnStreaming(this.ctx, this.config, {
        argv,
        cwd: homedir(),
        signal,
        stdin: '\n',
      })
    } catch (error) {
      throw new PublishError('AUTH_FAILED', `无法启动 gh auth：${error && error.message ? error.message : error}`)
    }
    this.proc = handle
    const offsets = { stdout: 0, stderr: 0 }
    let collected = ''
    const drain = () => {
      let chunk = ''
      for (const key of ['stdout', 'stderr']) {
        const read = readStream(handle, key, offsets[key])
        if (!read) continue
        offsets[key] = read.nextOffset
        if (read.text) {
          chunk += read.text
          this.ingestAuthText(task, read.text)
        }
      }
      collected += chunk
    }
    const timer = setInterval(drain, 300)
    let outcome
    try {
      outcome = await handle.done
    } finally {
      clearInterval(timer)
      drain()
      this.proc = null
    }
    if (signal && signal.aborted) throw abortedError()
    return {
      code: outcome ? outcome.exitCode : null,
      text: collected.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(-8).join('\n'),
    }
  }

  ingestAuthText(task, text) {
    const plain = String(text || '').replace(/\x1b\[[0-9;]*m/g, '')
    for (const rawLine of plain.split(/\r?\n/)) {
      const line = rawLine.trim()
      if (!line) continue
      const match = /\b([A-Z0-9]{4}-[A-Z0-9]{4})\b/.exec(line)
      if (match) {
        if (!task.auth || task.auth.code !== match[1]) {
          if (task.auth) task.auth.code = match[1]
          this.log(task, `GitHub 验证码：${match[1]}（已复制到剪贴板，可直接粘贴）`)
        }
        continue
      }
      if (/one-time code|device|authorize|authentication|logged in|browser|press enter/i.test(line)) {
        this.log(task, line)
      }
    }
  }

  cancel() {
    if (!this.task || this.task.status !== 'running') {
      return { ok: true, task: this.snapshot() }
    }
    this.task.cancelRequested = true
    this.log(this.task, '收到取消请求…', 'warn')
    try {
      if (this.controller) this.controller.abort()
    } catch {
      // ignore
    }
    try {
      if (this.proc) this.proc.terminate()
    } catch {
      // ignore
    }
    return { ok: true, task: this.snapshot() }
  }

  dispose() {
    this.disposed = true
    try {
      if (this.controller) this.controller.abort()
    } catch {
      // ignore
    }
    try {
      if (this.proc) this.proc.terminate()
    } catch {
      // ignore
    }
  }

  snapshot() {
    const task = this.task
    if (!task) return null
    return {
      id: task.id,
      kind: task.kind,
      status: task.status,
      phase: task.phase,
      path: task.path,
      name: task.name,
      repoName: task.repoName,
      visibility: task.visibility,
      branch: task.branch,
      useExisting: task.useExisting,
      steps: task.steps.map((step) => ({
        id: step.id,
        status: step.status,
        detail: step.detail,
        startedAt: step.startedAt,
        finishedAt: step.finishedAt,
      })),
      logs: task.logs.slice(-80),
      auth: task.auth,
      warnings: task.warnings,
      pagesEnabled: task.pagesEnabled,
      pages: task.pages,
      owner: task.owner,
      repo: task.repo,
      repoUrl: task.repoUrl,
      error: task.error,
      startedAt: task.startedAt,
      finishedAt: task.finishedAt,
      cancelRequested: task.cancelRequested,
    }
  }

  async state() {
    const [env, projects] = await Promise.all([this.environment(), this.projects()])
    const roots = await this.workspaceRoots()
    return {
      ok: true,
      env,
      workspaces: roots.map((root) => ({ path: root.path, title: root.title })),
      projects,
      task: this.snapshot(),
      defaults: {
        visibility: this.config.defaultVisibility,
        branch: this.config.defaultBranch,
      },
    }
  }
}

export { STEPS }
