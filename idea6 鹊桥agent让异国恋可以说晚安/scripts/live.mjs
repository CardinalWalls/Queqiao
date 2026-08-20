/**
 * 我给正在跑的鹊桥进程提供共用的 HTTP / sqlite 取值。
 * 写 gs01、spike、evidence 脚本时读我。产品页或 Domain 表结构别改我。
 */
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { QUEQIAO_ROOT } from './repo.mjs'

export const BASE = process.env.QUEQIAO_ORIGIN ?? 'http://127.0.0.1:8787'
export const DB_PATH = process.env.QUEQIAO_DB_PATH ?? join(QUEQIAO_ROOT, '.runtime/queqiao/queqiao.sqlite3')

export function fail(message, extra) {
  process.stderr.write(`${message}\n`)
  if (extra) process.stderr.write(`${JSON.stringify(extra, null, 2)}\n`)
  process.exit(1)
}

export async function http(pathname, options = {}) {
  const headers = { ...(options.headers ?? {}) }
  const res = await fetch(`${BASE}${pathname}`, {
    ...options,
    headers,
    redirect: 'manual',
  })
  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  } catch {
    json = undefined
  }
  return { status: res.status, headers: Object.fromEntries(res.headers.entries()), text, json }
}

export function cookieHeader(setCookie) {
  if (!setCookie) return undefined
  const first = Array.isArray(setCookie) ? setCookie[0] : setCookie
  const token = String(first).split(';')[0]
  return token
}

export function sqlite(sql) {
  if (!existsSync(DB_PATH)) fail(`sqlite missing: ${DB_PATH}`)
  return execFileSync('sqlite3', ['-json', DB_PATH, sql], { encoding: 'utf8' })
}

export function sqliteRows(sql) {
  const raw = sqlite(sql).trim()
  if (!raw) return []
  return JSON.parse(raw)
}
