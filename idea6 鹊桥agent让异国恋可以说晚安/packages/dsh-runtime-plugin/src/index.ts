/**
 * 我是鹊桥 runtime 的 DSH/Cordis 入口：在 pinned DSH host 进程里启动 Fastify，并接上 Participant Agent。
 * 要改「一个进程听 8787」时读我。要改 Domain 表结构时去 persistence-sqlite / migrations。
 */
import Fastify from 'fastify'
import { assertToolNameMap } from '@queqiao/queqiao-tools'
import { migrate, openDatabase } from '@queqiao/persistence-sqlite'
import { createRuntime, registerEazoProbeHttp, registerQueqiaoHttp, type GatewayDeps } from '@queqiao/gateway-server'
import type { HostCtx } from '@queqiao/dsh-participant-adapter'

export const name = '@queqiao/dsh-runtime-plugin'
export const inject = ['agents', 'sessionPersistence', 'agentPresets']

export interface Config {
  host?: string
  port?: number
  dbPath?: string
  webDist?: string
}

export async function apply(hostCtx: HostCtx & { effect: (fn: () => unknown) => void }, config: Config = {}) {
  assertToolNameMap()
  const host = process.env.PORT ? '0.0.0.0' : (process.env.QUEQIAO_HOST ?? config.host ?? '127.0.0.1')
  const port = Number(process.env.PORT ?? process.env.QUEQIAO_PORT ?? config.port ?? 8787)
  const dbPath =
    process.env.QUEQIAO_DB_PATH ??
    config.dbPath ??
    '.runtime/queqiao/queqiao.sqlite3'
  const construction = process.env.QUEQIAO_CONSTRUCTION === '1'
  const db = openDatabase(dbPath)
  migrate(db)
  const publicOrigin = `http://${host}:${port}`
  const runtime = createRuntime(db, hostCtx, publicOrigin)

  const http = Fastify({ logger: false })
  const deps: GatewayDeps = { db, hostCtx, publicOrigin, construction, dbPath }
  registerQueqiaoHttp(http, deps, runtime)
  registerEazoProbeHttp(http, hostCtx)

  await http.listen({ host, port })
  process.stderr.write(
    `queqiao-runtime listening on http://${host}:${port} pid=${process.pid} native=gateway-html construction=${construction ? 'on' : 'off'}\n`,
  )

  hostCtx.effect(() => async () => {
    await http.close()
    db.close()
  })
}
