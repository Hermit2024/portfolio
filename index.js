/**
 * Host half of the GitHub publish bundle.
 *
 * Transport: authenticated exact Fetch routes contributed to Connection, so the
 * Web page can call them same-origin without a second web server. The same
 * engine backs the `github_publish` agent tool.
 */
import { Publisher, STEPS } from './lib/publisher.js'

export const inject = ['subprocess']

const ROUTES = [
  { path: '/api/github-publish/state', methods: ['GET'], action: 'state' },
  { path: '/api/github-publish/inspect', methods: ['POST'], action: 'inspect' },
  { path: '/api/github-publish/start', methods: ['POST'], action: 'start' },
  { path: '/api/github-publish/authorize', methods: ['POST'], action: 'authorize' },
  { path: '/api/github-publish/cancel', methods: ['POST'], action: 'cancel' },
]

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

async function readJsonBody(request) {
  try {
    const value = await request.json()
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

function statusForError(error) {
  if (!error) return 500
  if (error.code === 'PATH_NOT_ALLOWED') return 403
  if (error.code === 'PATH_REQUIRED' || error.code === 'PATH_NOT_FOUND' || error.code === 'NOT_A_DIRECTORY' || error.code === 'INVALID_REPO_NAME' || error.code === 'INVALID_BRANCH') return 400
  if (error.code === 'BUSY') return 409
  return 400
}

function buildRoute(publisher, descriptor) {
  return {
    path: descriptor.path,
    methods: descriptor.methods,
    requestBody: 'buffered',
    fetch: async (request) => {
      try {
        if (descriptor.action === 'state') {
          return jsonResponse(200, await publisher.state())
        }
        if (descriptor.action === 'inspect') {
          const body = await readJsonBody(request)
          return jsonResponse(200, await publisher.inspect(body.path))
        }
        if (descriptor.action === 'start') {
          const body = await readJsonBody(request)
          return jsonResponse(200, await publisher.start(body))
        }
        if (descriptor.action === 'authorize') {
          return jsonResponse(200, await publisher.authorizeOnly())
        }
        if (descriptor.action === 'cancel') {
          return jsonResponse(200, publisher.cancel())
        }
        return jsonResponse(404, { ok: false, code: 'NOT_FOUND', message: '未知操作' })
      } catch (error) {
        return jsonResponse(statusForError(error), {
          ok: false,
          code: (error && error.code) || 'INTERNAL',
          message: (error && error.message) || String(error),
        })
      }
    },
  }
}

const TOOL_PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  properties: {
    action: {
      type: 'string',
      enum: ['status', 'inspect', 'publish', 'cancel'],
      description: 'status: current environment and task; inspect: analyze one project directory; publish: start a publish task; cancel: stop the running task.',
    },
    path: { type: 'string', description: 'Absolute project directory for inspect/publish.' },
    repoName: { type: 'string', description: 'GitHub repository name for a new repository.' },
    visibility: { type: 'string', enum: ['public', 'private'], description: 'New repository visibility.' },
    description: { type: 'string', description: 'GitHub repository description.' },
    commitMessage: { type: 'string', description: 'Commit message used when local changes exist.' },
    branch: { type: 'string', description: 'Branch to commit and push.' },
    useExisting: { type: 'boolean', description: 'Push to an already existing repository instead of creating one.' },
    pages: { type: 'boolean', description: 'Enable GitHub Pages after a successful publish using an auto-detected index.html at the repository root or under docs/.' },
    confirmWarnings: { type: 'boolean', description: 'Accept the warnings returned by inspect (large or sensitive files, missing .gitignore, and similar).' },
    confirmForeignRemote: { type: 'boolean', description: 'Allow pushing to a remote owned by a different GitHub account.' },
  },
  required: ['action'],
}

const TOOL_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: true,
  properties: {
    ok: { type: 'boolean' },
    code: { type: 'string' },
    message: { type: 'string' },
  },
}

function buildTool(ctx, publisher) {
  return {
    name: 'github_publish',
    description: 'Publish a local project directory to GitHub: verify gh/git, authorize through the GitHub device flow when needed, commit all changes, create the repository, push, and optionally enable GitHub Pages. Use action=status to read the current environment and task, inspect to preview a directory and its warnings, publish to start a task in the background, and cancel to stop it. The publish action asks for user approval.',
    parameters: TOOL_PARAMETERS,
    output: {
      schema: TOOL_OUTPUT_SCHEMA,
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
    },
    execute: async (args, exec) => {
      const action = args && typeof args.action === 'string' ? args.action : ''
      try {
        if (action === 'status') {
          const state = await publisher.state()
          return {
            ok: true,
            env: {
              gh: state.env.gh,
              git: state.env.git,
              auth: state.env.auth,
              proxy: state.env.proxy,
            },
            task: state.task,
            projectCount: state.projects.length,
          }
        }
        if (action === 'inspect') {
          return await publisher.inspect(args.path)
        }
        if (action === 'cancel') {
          return publisher.cancel()
        }
        if (action === 'publish') {
          if (!exec || !exec.agent) {
            return { ok: false, code: 'NO_AGENT', message: 'Publishing from the tool requires an agent turn.' }
          }
          const approval = ctx.get('approval')
          if (!approval) {
            return { ok: false, code: 'APPROVAL_UNAVAILABLE', message: 'Approval service is unavailable, so the tool will not push without user confirmation.' }
          }
          const outcome = await approval.request({
            agent: exec.agent,
            toolName: 'github_publish',
            callId: exec.callId,
            reason: `Publish ${args.path || 'the selected project'} to GitHub (commit all changes, create the repository when needed, and push).`,
            signal: exec.signal,
          })
          if (outcome !== 'allowed-once') {
            return { ok: false, code: 'NOT_APPROVED', message: `Publish was not approved (${outcome}).` }
          }
          return await publisher.start(args)
        }
        return { ok: false, code: 'BAD_ACTION', message: `Unknown action: ${action || '(empty)'}` }
      } catch (error) {
        return {
          ok: false,
          code: (error && error.code) || 'INTERNAL',
          message: (error && error.message) || String(error),
        }
      }
    },
  }
}

export function apply(ctx, config) {
  const publisher = new Publisher(ctx, config)
  ctx.effect(() => () => publisher.dispose())

  ctx.inject(['connection'], (connectionCtx) => {
    connectionCtx.effect(() => {
      const disposers = ROUTES.map((descriptor) => connectionCtx.connection.fetch.register(buildRoute(publisher, descriptor)))
      return () => {
        for (const dispose of disposers) {
          try {
            void dispose()
          } catch {
            // best effort
          }
        }
      }
    })
  })

  ctx.inject(['tools'], (toolsCtx) => {
    toolsCtx.effect(() => toolsCtx.tools.register(buildTool(ctx, publisher)))
  })
}

export { Publisher, STEPS }
