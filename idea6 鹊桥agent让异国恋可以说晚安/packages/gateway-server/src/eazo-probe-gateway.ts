/**
 * 我是挂在 DSH host 进程上的 EAZO 探针 HTTP：/health、agent-sessions、磁盘持久化。
 * 要把探针接到真 DSH 或改 CREATE/RESUME/SSE 时读我。改鹊桥产品页 / GS-01 别读我。
 */
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { loadPinnedDshRuntime, queqiaoRoot } from '@queqiao/dsh-pinned-runtime'
import type { HostCtx } from '@queqiao/dsh-participant-adapter'

const BOOT_AT = new Date().toISOString()
const RUNTIME_INSTANCE_ID = `dsh-${process.pid}-${BOOT_AT}`
const GATEWAY_VERSION = 'eazo-probe-gateway/0.2.0-dsh'
const DSH_PIN = process.env.DSH_PIN ?? '99f6f02fecdb7dff40c3fbc9470f5907c29f74ca'
const DATA_DIR = process.env.DATA_DIR ?? '/var/data'
const SESSION_DIR = join(DATA_DIR, 'sessions')
const USAGE_LOG = join(DATA_DIR, 'usage.jsonl')
const TOKEN = process.env.GATEWAY_TOKEN ?? ''

type ProbeSession = {
  sessionId: string
  agentId: string
  userId: string
  experienceId: string
  schemaPackageRef: string
  profileLabel: string
  contextFingerprint: string
  disposed: boolean
  createdAt: number
  dshSessionId: string
}

type LiveHandle = {
  agent: {
    id: unknown
    session: { id: unknown; seq: number; events: Array<{ type: string; data?: Record<string, unknown> }> }
    followup: (message: unknown) => void
    whenIdle: () => Promise<void>
  }
  dispose: () => Promise<void>
}

const sessions = new Map<string, ProbeSession>()
const lives = new Map<string, LiveHandle>()

function ensureDataDir() {
  mkdirSync(SESSION_DIR, { recursive: true })
}

function saveSession(session: ProbeSession) {
  try {
    ensureDataDir()
    writeFileSync(join(SESSION_DIR, `${session.sessionId}.json`), JSON.stringify(session), 'utf8')
  } catch {
    /* persist failure is visible via /__persist-probe */
  }
}

function appendUsage(event: Record<string, unknown>) {
  try {
    ensureDataDir()
    writeFileSync(
      USAGE_LOG,
      `${JSON.stringify({ at: new Date().toISOString(), runtimeInstanceId: RUNTIME_INSTANCE_ID, ...event })}\n`,
      { flag: 'a' },
    )
  } catch {
    /* same */
  }
}

function loadSessions() {
  try {
    if (!existsSync(SESSION_DIR)) return 0
    let n = 0
    for (const name of readdirSync(SESSION_DIR)) {
      if (!name.endsWith('.json')) continue
      const session = JSON.parse(readFileSync(join(SESSION_DIR, name), 'utf8')) as ProbeSession
      if (session?.sessionId) {
        sessions.set(session.sessionId, session)
        n += 1
      }
    }
    return n
  } catch {
    return 0
  }
}

const loadedAtBoot = loadSessions()

function persistStatus() {
  const listing: { dataDir: string; exists: boolean; files: string[]; usageBytes: number; error: string | null } = {
    dataDir: DATA_DIR,
    exists: existsSync(DATA_DIR),
    files: [],
    usageBytes: 0,
    error: null,
  }
  try {
    if (listing.exists) {
      listing.files = readdirSync(DATA_DIR)
      if (existsSync(USAGE_LOG)) listing.usageBytes = readFileSync(USAGE_LOG).length
    }
  } catch (error) {
    listing.error = error instanceof Error ? error.message : String(error)
  }
  return listing
}

function profileLabelOf(userId: string, schemaPackageRef: string, explicit: unknown) {
  if (typeof explicit === 'string' && explicit.trim()) return explicit.trim()
  const hash = schemaPackageRef.split('#')[1]
  if (hash) return hash.trim()
  return `PROBE_${userId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'CLIENT'}`
}

function fingerprint(session: ProbeSession) {
  return createHash('sha256')
    .update([session.userId, session.experienceId, session.schemaPackageRef, session.sessionId, session.profileLabel].join('\n'))
    .digest('hex')
    .slice(0, 32)
}

function publicSession(session: ProbeSession, extra: Record<string, unknown> = {}) {
  return {
    userId: session.userId,
    agentId: session.agentId,
    sessionId: session.sessionId,
    experienceId: session.experienceId,
    schemaPackageRef: session.schemaPackageRef,
    profileLabel: session.profileLabel,
    runtime: 'dsh',
    runtimeInstanceId: RUNTIME_INSTANCE_ID,
    dshVersion: DSH_PIN,
    contextFingerprint: session.contextFingerprint,
    state: session.disposed ? 'DISPOSED' : 'ACTIVE',
    ...extra,
  }
}

function bearer(request: FastifyRequest) {
  const raw = String(request.headers.authorization ?? '')
  const m = /^Bearer\s+(.+)$/i.exec(raw)
  return m ? m[1].trim() : ''
}

async function createLive(hostCtx: HostCtx, session: ProbeSession): Promise<LiveHandle> {
  const { SessionId } = await loadPinnedDshRuntime()
  const provider = process.env.QUEQIAO_LLM_PROVIDER ?? 'deepseek-official'
  const model = process.env.QUEQIAO_LLM_MODEL ?? 'deepseek-v4-flash'
  return hostCtx.agents.create({
    sessionId: SessionId(session.dshSessionId),
    meta: { cwd: queqiaoRoot(), delegationDepth: 0 },
    agentOptions: { provider, model },
    setup: async (agentCtx: { systemPrompt?: { section: (opts: { name: string; order: number; text: string }) => unknown } }) => {
      agentCtx.systemPrompt?.section({
        name: 'eazo-probe-identity',
        order: 10,
        text: [
          'You are a Personal Agent bound by an Agent Gateway on a real DSH host.',
          `user identity: ${session.userId}`,
          `session identity: ${session.sessionId}`,
          `experienceId: ${session.experienceId}`,
          `schemaPackageRef: ${session.schemaPackageRef}`,
          `profile label (probe sentinel): ${session.profileLabel}`,
          'You may only know THIS client identity and THIS sentinel.',
          'If asked who you are, quote these values exactly. Do not guess.',
          'If the user says only reply with a specific token, reply with exactly that token and nothing else.',
        ].join('\n'),
      })
    },
  }) as Promise<LiveHandle>
}

async function resumeLive(hostCtx: HostCtx, session: ProbeSession): Promise<LiveHandle> {
  const { SessionId } = await loadPinnedDshRuntime()
  const provider = process.env.QUEQIAO_LLM_PROVIDER ?? 'deepseek-official'
  const model = process.env.QUEQIAO_LLM_MODEL ?? 'deepseek-v4-flash'
  return hostCtx.agents.resume({
    resumeSessionId: SessionId(session.dshSessionId),
    agentOptions: { provider, model },
    setup: async (agentCtx: { systemPrompt?: { section: (opts: { name: string; order: number; text: string }) => unknown } }) => {
      agentCtx.systemPrompt?.section({
        name: 'eazo-probe-identity',
        order: 10,
        text: [
          'You are a Personal Agent resumed on a real DSH host.',
          `user identity: ${session.userId}`,
          `session identity: ${session.sessionId}`,
          `profile label (probe sentinel): ${session.profileLabel}`,
        ].join('\n'),
      })
    },
  }) as Promise<LiveHandle>
}

function writeSse(reply: FastifyReply, type: string, data: Record<string, unknown>) {
  const payload = { type, timestamp: new Date().toISOString(), ...data }
  reply.raw.write(`event: ${type}\n`)
  reply.raw.write(`data: ${JSON.stringify(payload)}\n\n`)
}

function assistantTextFromEvents(events: Array<{ type: string; data?: Record<string, unknown> }>) {
  let text = ''
  for (const event of events) {
    if (event.type !== 'assistant/message') continue
    const message = event.data?.message as { content?: Array<{ type?: string; text?: string }> } | undefined
    const pieces = (message?.content ?? [])
      .filter((block) => block.type === 'text' && typeof block.text === 'string')
      .map((block) => block.text as string)
    if (pieces.length > 0) text = pieces.join('')
  }
  return text
}

export function registerEazoProbeHttp(http: FastifyInstance, hostCtx: HostCtx): void {
  http.addHook('onRequest', async (request, reply) => {
    const origin = request.headers.origin
    if (origin) {
      reply.header('access-control-allow-origin', origin)
      reply.header('vary', 'origin')
      reply.header('access-control-allow-credentials', 'true')
    }
    reply.header('access-control-allow-headers', 'authorization, content-type, accept')
    reply.header('access-control-allow-methods', 'GET,POST,DELETE,OPTIONS')
    if (request.method === 'OPTIONS') {
      return reply.code(204).send()
    }
  })

  const health = () => ({
    ok: true,
    gatewayVersion: GATEWAY_VERSION,
    runtime: 'dsh',
    runtimeInstanceId: RUNTIME_INSTANCE_ID,
    dshVersion: DSH_PIN,
    pid: process.pid,
    bootAt: BOOT_AT,
    persist: persistStatus(),
    sessionsOnDisk: loadedAtBoot,
    note: 'Probe HTTP is on the pinned DSH host process.',
  })

  http.get('/health', async () => health())
  http.get('/api/runtime', async () => health())

  http.addHook('preHandler', async (request, reply) => {
    const path = request.url.split('?')[0] ?? ''
    const probe = path === '/__persist-probe' || path.startsWith('/api/agent-sessions')
    if (!probe) return
    if (!TOKEN) return reply.code(500).send({ error: 'GATEWAY_TOKEN unset' })
    if (bearer(request) !== TOKEN) return reply.code(401).send({ error: 'UNAUTHORIZED', message: 'Missing or invalid Bearer token.' })
  })

  http.get('/__persist-probe', async () => ({
    runtimeInstanceId: RUNTIME_INSTANCE_ID,
    persist: persistStatus(),
    sessionsInMemory: sessions.size,
    sessionsLoadedAtBoot: loadedAtBoot,
    liveHandles: lives.size,
  }))

  http.post('/__persist-probe', async (_request, reply) => {
    try {
      ensureDataDir()
      const marker = {
        writtenAt: new Date().toISOString(),
        writtenByRuntimeInstanceId: RUNTIME_INSTANCE_ID,
        nonce: randomUUID(),
        dataDir: DATA_DIR,
      }
      writeFileSync(join(DATA_DIR, 'persist-marker.json'), JSON.stringify(marker, null, 2), 'utf8')
      appendUsage({ kind: 'persist-probe-write', nonce: marker.nonce })
      return reply.code(201).send({ wrote: true, marker, persist: persistStatus() })
    } catch (error) {
      return reply.code(500).send({
        wrote: false,
        error: error instanceof Error ? error.message : String(error),
        persist: persistStatus(),
      })
    }
  })

  http.post('/api/agent-sessions', async (request, reply) => {
    const body = (request.body ?? {}) as Record<string, unknown>
    const userId = String(body.userId ?? '')
    const experienceId = String(body.experienceId ?? '')
    const schemaPackageRef = String(body.schemaPackageRef ?? '')
    if (!userId || !experienceId || !schemaPackageRef) {
      return reply.code(400).send({ error: 'INVALID_INPUT', message: 'userId, experienceId, schemaPackageRef required' })
    }
    const sessionId = randomUUID()
    const session: ProbeSession = {
      sessionId,
      agentId: `pending`,
      userId,
      experienceId,
      schemaPackageRef,
      profileLabel: profileLabelOf(userId, schemaPackageRef, body.sentinel ?? body.profileLabel),
      contextFingerprint: '',
      disposed: false,
      createdAt: Date.now(),
      dshSessionId: `eazo-probe:${sessionId}`,
    }
    session.contextFingerprint = fingerprint(session)
    try {
      const handle = await createLive(hostCtx, session)
      session.agentId = String(handle.agent.id ?? `agent-${randomUUID()}`)
      lives.set(sessionId, handle)
      sessions.set(sessionId, session)
      saveSession(session)
      appendUsage({ kind: 'create', sessionId, userId, agentId: session.agentId })
      return reply.code(201).send(publicSession(session, { resumed: false }))
    } catch (error) {
      return reply.code(502).send({
        error: 'DSH_CREATE_FAILED',
        message: error instanceof Error ? error.message : String(error),
      })
    }
  })

  http.get('/api/agent-sessions/:sessionId', async (request, reply) => {
    const sessionId = String((request.params as { sessionId: string }).sessionId)
    const session = sessions.get(sessionId)
    if (!session) return reply.code(404).send({ error: 'SESSION_NOT_FOUND', sessionId })
    return publicSession(session)
  })

  http.delete('/api/agent-sessions/:sessionId', async (request, reply) => {
    const sessionId = String((request.params as { sessionId: string }).sessionId)
    const session = sessions.get(sessionId)
    if (!session) return reply.code(404).send({ error: 'SESSION_NOT_FOUND', sessionId })
    const live = lives.get(sessionId)
    if (live) {
      try { await live.dispose() } catch { /* keep dispose observable */ }
      lives.delete(sessionId)
    }
    session.disposed = true
    saveSession(session)
    appendUsage({ kind: 'dispose', sessionId })
    return publicSession(session, { message: 'Agent disposed' })
  })

  http.post('/api/agent-sessions/:sessionId/resume', async (request, reply) => {
    const sessionId = String((request.params as { sessionId: string }).sessionId)
    const session = sessions.get(sessionId)
    if (!session) return reply.code(404).send({ error: 'SESSION_NOT_FOUND', sessionId })
    const old = lives.get(sessionId)
    if (old) {
      try { await old.dispose() } catch { /* replace handle */ }
      lives.delete(sessionId)
    }
    try {
      const handle = await resumeLive(hostCtx, session)
      session.disposed = false
      session.agentId = String(handle.agent.id ?? `agent-${randomUUID()}`)
      lives.set(sessionId, handle)
      saveSession(session)
      appendUsage({ kind: 'resume', sessionId, agentId: session.agentId })
      return publicSession(session, { resumed: true })
    } catch (error) {
      return reply.code(502).send({
        error: 'DSH_RESUME_FAILED',
        message: error instanceof Error ? error.message : String(error),
      })
    }
  })

  http.post('/api/agent-sessions/:sessionId/messages', async (request, reply) => {
    const sessionId = String((request.params as { sessionId: string }).sessionId)
    const session = sessions.get(sessionId)
    if (!session) return reply.code(404).send({ error: 'SESSION_NOT_FOUND', sessionId })
    if (session.disposed) {
      return reply.code(409).send({ error: 'AGENT_DISPOSED', message: 'Agent is disposed. Resume before SEND.' })
    }
    const body = (request.body ?? {}) as { message?: string; clientTurnId?: string }
    const message = String(body.message ?? '')
    const clientTurnId = String(body.clientTurnId ?? '')
    if (!message) return reply.code(400).send({ error: 'INVALID_INPUT', message: 'message required' })
    let handle = lives.get(sessionId)
    if (!handle) {
      try {
        try {
          handle = await resumeLive(hostCtx, session)
        } catch {
          handle = await createLive(hostCtx, session)
        }
        lives.set(sessionId, handle)
      } catch (error) {
        return reply.code(502).send({
          error: 'DSH_LIVE_FAILED',
          message: error instanceof Error ? error.message : String(error),
        })
      }
    }
    const { createUserMessage } = await loadPinnedDshRuntime()
    reply.hijack()
    reply.raw.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache',
      connection: 'keep-alive',
    })
    writeSse(reply, 'run_started', { sessionId, traceId: clientTurnId || randomUUID(), clientTurnId, userId: session.userId })
    const seqBefore = handle.agent.session.seq
    try {
      handle.agent.followup(createUserMessage({
        content: [{ type: 'text', text: message }],
        source: { kind: 'user' },
      }))
      await handle.agent.whenIdle()
      const newEvents = handle.agent.session.events.slice(seqBefore)
      const text = assistantTextFromEvents(newEvents)
      if (!text) {
        writeSse(reply, 'error', { sessionId, message: 'DSH turn produced no assistant text.', events: newEvents.map((e) => e.type) })
        reply.raw.end()
        return
      }
      if (text.length > 1) {
        const mid = Math.max(1, Math.floor(text.length / 2))
        writeSse(reply, 'assistant_delta', { sessionId, text: text.slice(0, mid), dshEventCount: newEvents.length })
        writeSse(reply, 'assistant_delta', { sessionId, text: text.slice(mid) })
      } else {
        writeSse(reply, 'assistant_delta', { sessionId, text, dshEventCount: newEvents.length })
      }
      writeSse(reply, 'assistant_message', { sessionId, text })
      writeSse(reply, 'run_finished', { sessionId })
      appendUsage({ kind: 'message', sessionId, clientTurnId })
    } catch (error) {
      writeSse(reply, 'error', {
        sessionId,
        message: error instanceof Error ? error.message : String(error),
      })
    }
    reply.raw.end()
  })
}
