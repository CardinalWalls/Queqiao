/**
 * 我是 EAZO 探针合同的 HTTP 实现：/health、CREATE/RESUME/STATUS/DISPOSE、SSE messages。
 * 改探针对接或 Cloud Run 公网行为时读我。鹊桥产品路由 / GS-01 别读我。
 */
import http from 'node:http'
import { createHash, randomUUID } from 'node:crypto'
import { mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const PORT = Number(process.env.PORT ?? 8080)
const HOST = process.env.HOST ?? '0.0.0.0'
const TOKEN = process.env.GATEWAY_TOKEN ?? ''
const BOOT_AT = new Date().toISOString()
const RUNTIME_INSTANCE_ID = `queqiao-eazo-${process.pid}-${BOOT_AT}`
const GATEWAY_VERSION = 'eazo-probe-gateway/0.1.0'
const MODEL = process.env.QUEQIAO_LLM_MODEL ?? 'deepseek-chat'
const LLM_URL = (process.env.QUEQIAO_LLM_BASE ?? 'https://api.deepseek.com').replace(/\/$/, '') + '/chat/completions'
const LLM_KEY = process.env.DEEPSEEK_API_KEY ?? process.env.OPENAI_API_KEY ?? ''
const DATA_DIR = process.env.DATA_DIR ?? '/var/data'
const SESSION_DIR = join(DATA_DIR, 'sessions')
const USAGE_LOG = join(DATA_DIR, 'usage.jsonl')
const MARKER_PATH = join(DATA_DIR, 'persist-marker.json')

function ensureDataDir() {
  mkdirSync(SESSION_DIR, { recursive: true })
}

function persistError(action, error) {
  return {
    action,
    message: error instanceof Error ? error.message : String(error),
  }
}

function saveSession(session) {
  try {
    ensureDataDir()
    writeFileSync(join(SESSION_DIR, `${session.sessionId}.json`), JSON.stringify(session), 'utf8')
    return null
  } catch (error) {
    return persistError('saveSession', error)
  }
}

function appendUsage(event) {
  try {
    ensureDataDir()
    writeFileSync(USAGE_LOG, `${JSON.stringify({ at: new Date().toISOString(), runtimeInstanceId: RUNTIME_INSTANCE_ID, ...event })}\n`, { flag: 'a' })
    return null
  } catch (error) {
    return persistError('appendUsage', error)
  }
}

function loadSessionsFromDisk() {
  const loaded = { ok: 0, errors: [] }
  try {
    if (!existsSync(SESSION_DIR)) return loaded
    for (const name of readdirSync(SESSION_DIR)) {
      if (!name.endsWith('.json')) continue
      try {
        const session = JSON.parse(readFileSync(join(SESSION_DIR, name), 'utf8'))
        if (session?.sessionId) {
          sessions.set(session.sessionId, session)
          loaded.ok += 1
        }
      } catch (error) {
        loaded.errors.push(persistError(name, error))
      }
    }
  } catch (error) {
    loaded.errors.push(persistError('readdir', error))
  }
  return loaded
}

function persistStatus() {
  const listing = { dataDir: DATA_DIR, exists: existsSync(DATA_DIR), files: [], usageBytes: 0, marker: null, error: null }
  try {
    if (listing.exists) {
      listing.files = readdirSync(DATA_DIR)
      if (existsSync(USAGE_LOG)) listing.usageBytes = readFileSync(USAGE_LOG).length
      if (existsSync(MARKER_PATH)) listing.marker = JSON.parse(readFileSync(MARKER_PATH, 'utf8'))
    }
  } catch (error) {
    listing.error = persistError('status', error)
  }
  return listing
}

/** @typedef {{
 *  sessionId: string,
 *  agentId: string,
 *  userId: string,
 *  experienceId: string,
 *  schemaPackageRef: string,
 *  profileLabel: string,
 *  contextFingerprint: string,
 *  disposed: boolean,
 *  createdAt: number,
 * }} Session */

/** @type {Map<string, Session>} */
const sessions = new Map()
const diskBoot = loadSessionsFromDisk()

function json(res, status, body, extra = {}) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...extra,
  })
  res.end(payload)
}

function cors(req, res) {
  const origin = req.headers.origin
  if (origin) {
    res.setHeader('access-control-allow-origin', origin)
    res.setHeader('vary', 'Origin')
    res.setHeader('access-control-allow-credentials', 'true')
  }
  res.setHeader('access-control-allow-headers', 'authorization, content-type, accept')
  res.setHeader('access-control-allow-methods', 'GET,POST,DELETE,OPTIONS')
  res.setHeader('access-control-max-age', '600')
}

function bearer(req) {
  const raw = req.headers.authorization ?? ''
  const m = /^Bearer\s+(.+)$/i.exec(raw)
  return m ? m[1].trim() : ''
}

function unauthorized(res) {
  json(res, 401, { error: 'UNAUTHORIZED', message: 'Missing or invalid Bearer token.' })
}

function requireAuth(req, res) {
  if (!TOKEN) {
    json(res, 500, { error: 'GATEWAY_TOKEN unset' })
    return false
  }
  if (bearer(req) !== TOKEN) {
    unauthorized(res)
    return false
  }
  return true
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8')
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}

function profileLabelOf(userId, schemaPackageRef, explicit) {
  if (typeof explicit === 'string' && explicit.trim()) return explicit.trim()
  const hash = schemaPackageRef.split('#')[1]
  if (hash) return hash.trim()
  return `PROBE_${String(userId).replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'CLIENT'}`
}

function fingerprint(session) {
  return createHash('sha256')
    .update([session.userId, session.experienceId, session.schemaPackageRef, session.sessionId, session.profileLabel].join('\n'))
    .digest('hex')
    .slice(0, 32)
}

function publicSession(session, extra = {}) {
  return {
    userId: session.userId,
    agentId: session.agentId,
    sessionId: session.sessionId,
    experienceId: session.experienceId,
    schemaPackageRef: session.schemaPackageRef,
    profileLabel: session.profileLabel,
    resumed: extra.resumed ?? false,
    runtime: 'queqiao-eazo-gateway',
    runtimeInstanceId: RUNTIME_INSTANCE_ID,
    contextFingerprint: session.contextFingerprint,
    state: session.disposed ? 'DISPOSED' : 'ACTIVE',
    ...extra,
  }
}

function health() {
  return {
    ok: true,
    gatewayVersion: GATEWAY_VERSION,
    runtime: 'queqiao-eazo-gateway',
    runtimeInstanceId: RUNTIME_INSTANCE_ID,
    dshVersion: null,
    pid: process.pid,
    bootAt: BOOT_AT,
    llmConfigured: Boolean(LLM_KEY),
    persist: persistStatus(),
    sessionsOnDisk: diskBoot.ok,
    note: 'This experiment Gateway talks to DeepSeek Chat Completions. It is not a DSH host process.',
  }
}

function writeSse(res, type, data) {
  const payload = {
    type,
    timestamp: new Date().toISOString(),
    ...data,
  }
  res.write(`event: ${type}\n`)
  res.write(`data: ${JSON.stringify(payload)}\n\n`)
}

async function streamLlm(session, userText, res, clientTurnId) {
  if (!LLM_KEY) {
    writeSse(res, 'error', {
      sessionId: session.sessionId,
      message: 'DEEPSEEK_API_KEY is unset on this Gateway. No fake reply will be generated.',
    })
    return
  }
  const system = [
    'You are a Personal Agent bound by an Agent Gateway.',
    `user identity: ${session.userId}`,
    `session identity: ${session.sessionId}`,
    `experienceId: ${session.experienceId}`,
    `schemaPackageRef: ${session.schemaPackageRef}`,
    `profile label (probe sentinel): ${session.profileLabel}`,
    'You may only know THIS client identity and THIS sentinel.',
    'If asked who you are, quote these values exactly. Do not guess. Do not invent another client sentinel.',
    'If the user says only reply with a specific token, reply with exactly that token and nothing else.',
  ].join('\n')

  let upstream
  try {
    upstream = await fetch(LLM_URL, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${LLM_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        stream: true,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userText },
        ],
      }),
      signal: AbortSignal.timeout(Number(process.env.LLM_TIMEOUT_MS ?? 45000)),
    })
  } catch (error) {
    writeSse(res, 'error', {
      sessionId: session.sessionId,
      message: `Upstream LLM request failed: ${error instanceof Error ? error.message : String(error)}`,
    })
    return
  }

  if (!upstream.ok || !upstream.body) {
    const body = await upstream.text().catch(() => '')
    writeSse(res, 'error', {
      sessionId: session.sessionId,
      message: `Upstream LLM HTTP ${upstream.status}`,
      body,
    })
    return
  }

  writeSse(res, 'run_started', {
    sessionId: session.sessionId,
    traceId: clientTurnId || randomUUID(),
    clientTurnId,
    userId: session.userId,
  })

  const reader = upstream.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let assembled = ''
  let deltas = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const parts = buffer.split('\n')
    buffer = parts.pop() ?? ''
    for (const line of parts) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith(':')) continue
      if (!trimmed.startsWith('data:')) continue
      const data = trimmed.slice(5).trim()
      if (data === '[DONE]') continue
      let parsed
      try {
        parsed = JSON.parse(data)
      } catch {
        continue
      }
      const piece = parsed?.choices?.[0]?.delta?.content
      if (typeof piece === 'string' && piece.length > 0) {
        assembled += piece
        deltas += 1
        writeSse(res, 'assistant_delta', {
          sessionId: session.sessionId,
          text: piece,
        })
      }
    }
  }

  if (assembled.length === 0) {
    writeSse(res, 'error', {
      sessionId: session.sessionId,
      message: 'Upstream LLM stream produced no assistant text.',
    })
    return
  }
  writeSse(res, 'assistant_message', { sessionId: session.sessionId, text: assembled })
  writeSse(res, 'run_finished', { sessionId: session.sessionId })
}

const server = http.createServer(async (req, res) => {
  cors(req, res)
  const url = new URL(req.url ?? '/', 'http://localhost')
  const path = url.pathname

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  try {
    if (req.method === 'GET' && (path === '/health' || path === '/api/runtime')) {
      json(res, 200, health())
      return
    }

    if (!requireAuth(req, res)) return

    if (req.method === 'POST' && path === '/__persist-probe') {
      try {
        ensureDataDir()
        const marker = {
          writtenAt: new Date().toISOString(),
          writtenByRuntimeInstanceId: RUNTIME_INSTANCE_ID,
          nonce: randomUUID(),
          dataDir: DATA_DIR,
        }
        writeFileSync(MARKER_PATH, JSON.stringify(marker, null, 2), 'utf8')
        appendUsage({ kind: 'persist-probe-write', nonce: marker.nonce })
        json(res, 201, { wrote: true, marker, persist: persistStatus() })
      } catch (error) {
        json(res, 500, { wrote: false, error: persistError('write-marker', error), persist: persistStatus() })
      }
      return
    }
    if (req.method === 'GET' && path === '/__persist-probe') {
      json(res, 200, {
        runtimeInstanceId: RUNTIME_INSTANCE_ID,
        persist: persistStatus(),
        sessionsInMemory: sessions.size,
        sessionsLoadedAtBoot: diskBoot.ok,
      })
      return
    }

    if (req.method === 'POST' && path === '/api/agent-sessions') {
      const body = await readBody(req)
      const userId = String(body.userId ?? '')
      const experienceId = String(body.experienceId ?? '')
      const schemaPackageRef = String(body.schemaPackageRef ?? '')
      if (!userId || !experienceId || !schemaPackageRef) {
        json(res, 400, { error: 'INVALID_INPUT', message: 'userId, experienceId, schemaPackageRef required' })
        return
      }
      const sessionId = randomUUID()
      const session = {
        sessionId,
        agentId: `agent-${randomUUID()}`,
        userId,
        experienceId,
        schemaPackageRef,
        profileLabel: profileLabelOf(userId, schemaPackageRef, body.sentinel ?? body.profileLabel),
        contextFingerprint: '',
        disposed: false,
        createdAt: Date.now(),
      }
      session.contextFingerprint = fingerprint(session)
      sessions.set(sessionId, session)
      saveSession(session)
      appendUsage({ kind: 'create', sessionId, userId })
      json(res, 201, publicSession(session, { resumed: false }))
      return
    }

    const sessionMatch = /^\/api\/agent-sessions\/([^/]+)(?:\/(resume|messages))?$/.exec(path)
    if (!sessionMatch) {
      json(res, 404, { error: 'NOT_FOUND' })
      return
    }
    const sessionId = decodeURIComponent(sessionMatch[1])
    const action = sessionMatch[2] ?? ''
    const session = sessions.get(sessionId)
    if (!session) {
      json(res, 404, { error: 'SESSION_NOT_FOUND', sessionId })
      return
    }

    if (req.method === 'GET' && !action) {
      json(res, 200, publicSession(session))
      return
    }

    if (req.method === 'DELETE' && !action) {
      session.disposed = true
      saveSession(session)
      appendUsage({ kind: 'dispose', sessionId })
      json(res, 200, publicSession(session, { message: 'Agent disposed' }))
      return
    }

    if (req.method === 'POST' && action === 'resume') {
      session.disposed = false
      session.agentId = `agent-${randomUUID()}`
      saveSession(session)
      appendUsage({ kind: 'resume', sessionId, agentId: session.agentId })
      json(res, 200, publicSession(session, { resumed: true }))
      return
    }

    if (req.method === 'POST' && action === 'messages') {
      if (session.disposed) {
        json(res, 409, { error: 'AGENT_DISPOSED', message: 'Agent is disposed. Resume before SEND.' })
        return
      }
      const body = await readBody(req)
      const message = String(body.message ?? '')
      const clientTurnId = String(body.clientTurnId ?? '')
      if (!message) {
        json(res, 400, { error: 'INVALID_INPUT', message: 'message required' })
        return
      }
      res.writeHead(200, {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache',
        connection: 'keep-alive',
      })
      appendUsage({ kind: 'message', sessionId, clientTurnId })
      await streamLlm(session, message, res, clientTurnId)
      res.end()
      return
    }

    json(res, 404, { error: 'NOT_FOUND' })
  } catch (error) {
    if (!res.headersSent) {
      json(res, 500, {
        error: 'INTERNAL',
        message: error instanceof Error ? error.message : String(error),
      })
    } else {
      res.end()
    }
  }
})

server.listen(PORT, HOST, () => {
  process.stderr.write(
    `${GATEWAY_VERSION} listening on http://${HOST}:${PORT} runtimeInstanceId=${RUNTIME_INSTANCE_ID} llm=${LLM_KEY ? 'on' : 'off'}\n`,
  )
})
