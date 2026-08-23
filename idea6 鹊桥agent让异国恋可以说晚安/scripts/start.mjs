#!/usr/bin/env node
/**
 * 我是鹊桥 M0 启动器：核对 pin 后 exec pinned DSH CLI `--profile queqiao`。
 * 要把这一条产品进程拉起来时跑我。只想物化 profile、不听端口时，跑 `pnpm bootstrap`。
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync, spawn } from 'node:child_process'
import { QUEQIAO_ROOT, DSH_PIN, DSH_VENDOR, DSH_HOME, REQUIRED_NODE } from './repo.mjs'

function fail(message) {
  process.stderr.write(`${message}\n`)
  process.exit(1)
}

if (!process.versions.node.startsWith(REQUIRED_NODE)) {
  fail(`start: Node must be 22.20.x, got ${process.versions.node}`)
}

const envPath = join(QUEQIAO_ROOT, '.env')
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq <= 0) continue
    const key = trimmed.slice(0, eq)
    const value = trimmed.slice(eq + 1)
    if (process.env[key] === undefined) process.env[key] = value
  }
}

const pinFile = join(DSH_VENDOR, '.dsh-pin')
const pin = existsSync(pinFile)
  ? { status: 0, stdout: readFileSync(pinFile, 'utf8') }
  : spawnSync('git', ['-C', DSH_VENDOR, 'rev-parse', 'HEAD'], { encoding: 'utf8' })
if (pin.status !== 0) fail('start: vendor/deepseek-harness missing')
const head = pin.stdout.trim()
if (head !== DSH_PIN) {
  fail(`start: DSH pin mismatch\n  expected ${DSH_PIN}\n  got      ${head}`)
}

const profileManifest = join(DSH_HOME, 'profiles/queqiao/package.json')
if (!existsSync(profileManifest)) {
  fail('start: profile not materialized; run pnpm bootstrap')
}

const profile = JSON.parse(readFileSync(profileManifest, 'utf8'))
const bundles = profile?.dsh?.profile?.bundles ?? []
if (!bundles.includes('@deepseek-ai/dsh-base') || bundles.includes('@deepseek-ai/dsh-web-app')) {
  fail(`start: queqiao profile bundles must be dsh-base only, got ${JSON.stringify(bundles)}`)
}

process.env.DSH_HOME = DSH_HOME
process.env.DSH_TELEMETRY_DISABLED = process.env.DSH_TELEMETRY_DISABLED ?? '1'

const child = spawn(
  process.execPath,
  ['--import', 'tsx/esm', 'apps/cli/src/bin.ts', '--profile', 'queqiao'],
  {
    cwd: DSH_VENDOR,
    env: process.env,
    stdio: 'inherit',
  },
)

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal)
  process.exit(code ?? 1)
})
