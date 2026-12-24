/**
 * Local smoke test for the publish engine, runnable without the Harness.
 * It stubs the Cordis subprocess service with node:child_process and
 * file-backed stdio (this sandbox rejects piped stdio), so the real gh/git
 * detection and project inspection can be exercised read-only.
 *
 *   node tools/selftest.mjs [project-dir] [workspace-root]
 */
import { spawn } from 'node:child_process'
import { closeSync, mkdirSync, openSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'

import { Publisher } from '../lib/publisher.js'
import { normalizeConfig } from '../lib/commands.js'

const TMP = join(process.cwd(), '.selftest-tmp')

function makeReader(path) {
  return {
    readFrom(offset) {
      let buffer = Buffer.alloc(0)
      try {
        buffer = readFileSync(path)
      } catch {
        buffer = Buffer.alloc(0)
      }
      return {
        text: buffer.subarray(offset).toString('utf8'),
        nextOffset: buffer.length,
        lossy: false,
      }
    },
  }
}

function makeCtx() {
  let sequence = 0
  return {
    get() {
      return undefined
    },
    subprocess: {
      async resolveExecutable() {
        throw new Error('not found')
      },
      spawn(spec) {
        mkdirSync(TMP, { recursive: true })
        const id = `${process.pid}-${sequence += 1}`
        const outPath = join(TMP, `${id}.out`)
        const errPath = join(TMP, `${id}.err`)
        const outFd = openSync(outPath, 'w')
        const errFd = openSync(errPath, 'w')
        const child = spawn(spec.argv[0], spec.argv.slice(1), {
          cwd: spec.cwd,
          env: spec.env,
          stdio: ['ignore', outFd, errFd],
        })
        closeSync(outFd)
        closeSync(errFd)
        const done = new Promise((resolve, reject) => {
          child.on('error', reject)
          child.on('close', (code, signal) => resolve({ exitCode: code, signal }))
        })
        return {
          stdin: undefined,
          stdout: undefined,
          stderr: undefined,
          collected: { stdout: makeReader(outPath), stderr: makeReader(errPath) },
          control: undefined,
          done,
          terminate() {
            child.kill()
          },
          async waitForExit() {
            await done
            return true
          },
        }
      },
    },
  }
}

const args = process.argv.slice(2)
const project = args[0] || process.cwd()
const workspaceRoot = args[1] || 'C:/Users/tianq/Documents/deepseek-harness/default-workspace'

const config = normalizeConfig({
  ghPath: 'C:/Users/tianq/AppData/Local/fsg-tools/bin/gh.exe',
  gitPath: 'C:/Users/tianq/AppData/Local/fsg-tools/git/cmd/git.exe',
  proxy: 'http://127.0.0.1:7897',
  allowedRoots: [workspaceRoot],
  defaultVisibility: 'public',
})

const ctx = makeCtx()
const publisher = new Publisher(ctx, config)

try {
  const state = await publisher.state()
  console.log('=== environment ===')
  console.log(JSON.stringify(state.env, null, 2))
  console.log('=== workspaces ===')
  console.log(JSON.stringify(state.workspaces, null, 2))
  console.log('=== projects (top 6) ===')
  console.log(JSON.stringify(state.projects.slice(0, 6), null, 2))

  console.log(`=== inspect ${project} ===`)
  const inspection = await publisher.inspect(project)
  console.log(JSON.stringify(inspection, null, 2))
} finally {
  publisher.dispose()
  try {
    rmSync(TMP, { recursive: true, force: true })
  } catch {
    // ignore
  }
}
