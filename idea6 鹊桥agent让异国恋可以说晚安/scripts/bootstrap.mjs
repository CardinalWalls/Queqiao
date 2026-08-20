#!/usr/bin/env node
/**
 * 我是鹊桥 bootstrap：核对 DSH pin、装依赖、物化 profile。
 * 第一次在这台机器准备运行时、或 pin/profile 丢了时跑我。已经在跑 `pnpm start` 时不必跑我。
 */
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { sep, join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { QUEQIAO_ROOT, DSH_PIN, DSH_VENDOR, DSH_HOME, REQUIRED_NODE } from './repo.mjs'
import { bootstrapDshProfile } from './bootstrap-dsh-profile.mjs'

function fail(message) {
  process.stderr.write(`${message}\n`)
  process.exit(1)
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', env: process.env })
  if (result.status !== 0) {
    fail(`${command} ${args.join(' ')} failed with ${result.status}`)
  }
}

function runPnpmInstall(cwd) {
  const result = spawnSync('pnpm', ['install', '--frozen-lockfile'], {
    cwd,
    stdio: 'inherit',
    env: process.env,
  })
  if (result.status === 0) return
  const tsxBin = join(cwd, 'node_modules/.bin/tsx')
  if (cwd === DSH_VENDOR && existsSync(tsxBin)) {
    process.stderr.write(
      'bootstrap: DSH pnpm install exited non-zero, but tsx is present; continuing without lefthook (submodule cannot write DSH git hooks).\n',
    )
    return
  }
  fail(`pnpm install --frozen-lockfile failed with ${result.status}`)
}

if (!process.versions.node.startsWith(REQUIRED_NODE)) {
  fail(`bootstrap: Node must be 22.20.x, got ${process.versions.node}`)
}

const pin = spawnSync('git', ['-C', DSH_VENDOR, 'rev-parse', 'HEAD'], { encoding: 'utf8' })
if (pin.status !== 0) {
  fail('bootstrap: vendor/deepseek-harness missing; git submodule update --init')
}
const head = pin.stdout.trim()
if (head !== DSH_PIN) {
  fail(`bootstrap: DSH pin mismatch\n  expected ${DSH_PIN}\n  got      ${head}`)
}

await mkdir(join(QUEQIAO_ROOT, '.runtime/queqiao'), { recursive: true })
await mkdir(join(QUEQIAO_ROOT, '.runtime/artifacts'), { recursive: true })
await mkdir(DSH_HOME, { recursive: true })

runPnpmInstall(DSH_VENDOR)

run('npm', ['run', 'build:lib'], DSH_VENDOR)

const queqiaoLock = join(QUEQIAO_ROOT, 'pnpm-lock.yaml')
if (existsSync(queqiaoLock)) {
  run('pnpm', ['install', '--frozen-lockfile'], QUEQIAO_ROOT)
} else {
  run('pnpm', ['install'], QUEQIAO_ROOT)
}

await bootstrapDshProfile()

const dshRequire = createRequire(join(DSH_VENDOR, 'apps/cli/package.json'))
const vendorMarker = `${sep}vendor${sep}deepseek-harness${sep}`
const specs = [
  '@deepseek-ai/dsh-llm/message',
  '@deepseek-ai/dsh-session',
  '@deepseek-ai/dsh-tools',
]
for (const spec of specs) {
  let resolved
  try {
    resolved = dshRequire.resolve(spec)
  } catch (error) {
    fail(`bootstrap: cannot resolve ${spec} from pinned DSH CLI: ${error}`)
  }
  if (!resolved.includes(vendorMarker)) {
    fail(`bootstrap: ${spec} resolved outside vendor tree: ${resolved}`)
  }
  process.stdout.write(`resolved ${spec} -> ${resolved}\n`)
}

process.stdout.write('bootstrap ok\n')
