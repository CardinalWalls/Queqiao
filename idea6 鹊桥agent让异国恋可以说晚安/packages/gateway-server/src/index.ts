/**
 * 我挂鹊桥 HTTP：产品页、onboarding、bootstrap、agent messages、邀请页，以及施工取证口。
 * 要改浏览器能打到的 API 时读我。不要在响应里带 DSH session id。
 */
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import type Database from 'better-sqlite3'
import {
  CLAIMED_FIXTURE,
  ONBOARDING_FIRST_TURN,
  agentTurnText,
  beginRememberTurn,
  bootstrapProjection,
  commitOnboarding,
  completeAgentRequest,
  createInvite,
  createWorkingStackItem,
  endRememberTurn,
  getAgentRequest,
  gs01Facts,
  insertAgentRequest,
  inspectInviteByToken,
  listActiveWorkingStack,
  loadClaimedParticipant,
  markBindingActive,
  markBindingFailed,
  newId,
  parseOnboardInput,
  productOnboardingResponse,
  seedAndLogin,
  seedClaimedPair,
  sqliteEvidence,
  viewerFromCookie,
} from '@queqiao/application'
import {
  ParticipantAgentRuntime,
  isSessionMaterialized,
  type HostCtx,
} from '@queqiao/dsh-participant-adapter'
import {
  B_CANARY,
  PRECONDITION_05B_FIXTURE,
  SPIKE_PAIR,
  clearFirstDurableAt,
  seedClaimedParticipant,
} from '@queqiao/persistence-sqlite'
import { invitePage, nativeHomePage, onboardingPage } from './native-home.ts'
export { registerEazoProbeHttp } from './eazo-probe-gateway.ts'

const COOKIE_NAME = process.env.QUEQIAO_COOKIE_NAME ?? 'qq_session'

export type GatewayDeps = {
  db: Database.Database
  hostCtx: HostCtx
  publicOrigin: string
  construction: boolean
  dbPath: string
}

function cookieToken(request: FastifyRequest): string | undefined {
  const header = request.headers.cookie
  if (!header) return undefined
  for (const part of header.split(';')) {
    const trimmed = part.trim()
    const eq = trimmed.indexOf('=')
    if (eq <= 0) continue
    if (trimmed.slice(0, eq) === COOKIE_NAME) {
      return decodeURIComponent(trimmed.slice(eq + 1))
    }
  }
  return undefined
}

function setSessionCookie(reply: FastifyReply, token: string): void {
  const ttl = Number(process.env.QUEQIAO_SESSION_TTL_SECONDS ?? 604800)
  reply.header(
    'set-cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${ttl}`,
  )
}

function leakCheck(payload: unknown): string[] {
  const raw = JSON.stringify(payload)
  const leaks: string[] = []
  if (raw.includes('qq-participant:')) leaks.push('dsh_session_id')
  if (raw.includes('AgentHandle') || raw.includes('liveAgentId')) leaks.push('live_handle')
  if (raw.includes('request/header') && (raw.includes('working_stack.create') || raw.includes('working_stack_create'))) {
    leaks.push('raw_tool_registry')
  }
  return leaks
}

export function createRuntime(db: Database.Database, hostCtx: HostCtx, publicOrigin: string) {
  return new ParticipantAgentRuntime(
    hostCtx,
    (participantId) => loadClaimedParticipant(db, participantId, publicOrigin),
    (args) => markBindingActive(db, args),
    (participantId, code) => markBindingFailed(db, participantId, code),
  )
}

function sendProductHtml(reply: FastifyReply, html: string) {
  reply.header('cache-control', 'no-store')
  reply.type('text/html; charset=utf-8')
  return html
}

export function registerQueqiaoHttp(http: FastifyInstance, deps: GatewayDeps, runtime: ParticipantAgentRuntime): void {
  const { db, hostCtx, construction, dbPath, publicOrigin } = deps

  const homeHandler = async (request: FastifyRequest, reply: FastifyReply) => {
    const viewer = viewerFromCookie(db, cookieToken(request))
    if (!viewer) return sendProductHtml(reply, onboardingPage())
    const bootstrap = bootstrapProjection(db, viewer.participant.id, publicOrigin)
    return sendProductHtml(reply, nativeHomePage(bootstrap))
  }

  http.get('/', homeHandler)
  http.get('/home', homeHandler)

  http.get('/invite/:token', async (request, reply) => {
    const token = String((request.params as { token: string }).token ?? '')
    const viewed = inspectInviteByToken(db, token)
    return sendProductHtml(reply, invitePage({ state: viewed.state, expiresAt: viewed.expiresAt }))
  })

  http.get('/api/bootstrap', async (request, reply) => {
    const viewer = viewerFromCookie(db, cookieToken(request))
    if (!viewer) return reply.code(401).send({ error: 'UNAUTHENTICATED' })
    return bootstrapProjection(db, viewer.participant.id, publicOrigin)
  })

  http.post('/api/onboarding', async (request, reply) => {
    const existing = viewerFromCookie(db, cookieToken(request))
    if (existing) return reply.code(409).send({ error: 'ALREADY_ONBOARDED' })
    const body = (request.body ?? {}) as Record<string, unknown>
    const input = parseOnboardInput(body)
    if (!input) return reply.code(400).send({ error: 'INVALID_INPUT' })
    const committed = commitOnboarding(db, input)
    setSessionCookie(reply, committed.cookieToken)
    try {
      const result = await runtime.runTurn(committed.participantId, ONBOARDING_FIRST_TURN)
      const payload = productOnboardingResponse(db, committed.participantId, publicOrigin, result.assistantText)
      const leaks = leakCheck(payload)
      if (leaks.length > 0) {
        return reply.code(500).send({ error: 'INTERNAL', onboardingCommitted: true })
      }
      return reply.code(201).send(payload)
    } catch (error) {
      const payload = {
        ...productOnboardingResponse(db, committed.participantId, publicOrigin),
        error: 'AGENT_RUNTIME_UNAVAILABLE',
        onboardingCommitted: true as const,
        detail: error instanceof Error ? error.message : String(error),
      }
      const leaks = leakCheck(payload)
      if (leaks.length > 0) {
        return reply.code(503).send({ error: 'AGENT_RUNTIME_UNAVAILABLE', onboardingCommitted: true })
      }
      return reply.code(503).send(payload)
    }
  })

  http.post('/api/invites', async (request, reply) => {
    const viewer = viewerFromCookie(db, cookieToken(request))
    if (!viewer) return reply.code(401).send({ error: 'UNAUTHENTICATED' })
    const body = (request.body ?? {}) as { idempotencyKey?: string; expiresInHours?: number }
    if (!body.idempotencyKey) return reply.code(400).send({ error: 'INVALID_INPUT' })
    try {
      const created = createInvite(db, {
        participantId: viewer.participant.id,
        expiresInHours: Number(body.expiresInHours ?? 72),
        operationKey: body.idempotencyKey,
        publicOrigin,
      })
      return created
    } catch (error) {
      return reply.code(409).send({ error: error instanceof Error ? error.message : 'INVITE_FAILED' })
    }
  })

  http.post('/api/agent/messages', async (request, reply) => {
    const viewer = viewerFromCookie(db, cookieToken(request))
    if (!viewer) return reply.code(401).send({ error: 'UNAUTHENTICATED' })
    const body = (request.body ?? {}) as { clientMessageId?: string; text?: string }
    if (!body.clientMessageId || !body.text) {
      return reply.code(400).send({ error: 'INVALID_INPUT' })
    }
    const existing = getAgentRequest(db, viewer.participant.id, body.clientMessageId)
    if (existing?.state === 'COMPLETED') {
      const domain = bootstrapProjection(db, viewer.participant.id, publicOrigin)
      const payload = {
        message: { role: 'assistant', text: existing.response_text },
        domain: {
          packageVersion: domain.package?.version ?? 0,
          workingStackCount: domain.workingStackCount,
          partnerSlotState: domain.partnerSlot.state,
        },
      }
      return payload
    }
    if (existing?.state === 'INDETERMINATE') {
      return reply.code(409).send({ error: 'AGENT_REQUEST_INDETERMINATE' })
    }
    const requestId = existing?.id ?? newId()
    if (!existing) {
      insertAgentRequest(db, {
        id: requestId,
        participantId: viewer.participant.id,
        clientMessageId: body.clientMessageId,
      })
    }
    const remember = beginRememberTurn(viewer.participant.id, body.text)
    const ensureRemembered = () => {
      if (remember && !listActiveWorkingStack(db, viewer.participant.id).some((row) => row.content === remember)) {
        createWorkingStackItem(db, {
          participantId: viewer.participant.id,
          content: remember,
          operationKey: `http:${body.clientMessageId}:remember`,
        })
      }
    }
    try {
      const result = await runtime.runTurn(viewer.participant.id, agentTurnText(body.text))
      ensureRemembered()
      const domain = bootstrapProjection(db, viewer.participant.id, publicOrigin)
      const payload = {
        message: { role: 'assistant', text: result.assistantText },
        domain: {
          packageVersion: domain.package?.version ?? 0,
          workingStackCount: domain.workingStackCount,
          partnerSlotState: domain.partnerSlot.state,
        },
      }
      const leaks = leakCheck(payload)
      if (leaks.length > 0) {
        completeAgentRequest(db, { id: requestId, state: 'FAILED', errorCode: 'LEAK' })
        return reply.code(500).send({ error: 'INTERNAL' })
      }
      completeAgentRequest(db, {
        id: requestId,
        state: 'COMPLETED',
        responseText: result.assistantText,
        seqBefore: result.evidence.seqBefore,
        seqAfter: result.evidence.seqAfter,
      })
      return payload
    } catch (error) {
      try { ensureRemembered() } catch { /* keep original agent error */ }
      const code = (error as { code?: string }).code
      if (code === 'INDETERMINATE') {
        completeAgentRequest(db, { id: requestId, state: 'INDETERMINATE', errorCode: code })
        return reply.code(409).send({ error: 'AGENT_REQUEST_INDETERMINATE' })
      }
      if (code === 'PARTICIPANT_NOT_CLAIMED') {
        completeAgentRequest(db, { id: requestId, state: 'FAILED', errorCode: code })
        return reply.code(409).send({ error: 'PARTICIPANT_NOT_CLAIMED' })
      }
      completeAgentRequest(db, { id: requestId, state: 'FAILED', errorCode: code ?? 'AGENT_TURN_FAILED' })
      return reply.code(422).send({
        error: code === 'LLM_UNAVAILABLE' ? 'LLM_UNAVAILABLE' : 'AGENT_TURN_FAILED',
        detail: error instanceof Error ? error.message : String(error),
        turnEndReason: (error as { evidence?: { turnEndReason?: unknown } }).evidence?.turnEndReason,
      })
    } finally {
      endRememberTurn(viewer.participant.id)
    }
  })

  if (!construction) return

  http.get('/__construction/process', async () => ({
    product: 'queqiao',
    surface: 'queqiao-construction',
    pid: process.pid,
    buildId: process.env.QUEQIAO_BUILD_ID ?? 'ws-02',
    profile: 'queqiao',
  }))

  http.post('/__construction/seed-claimed-fixture', async (_request, reply) => {
    const seeded = seedAndLogin(db)
    setSessionCookie(reply, seeded.cookieToken)
    return {
      created: seeded.created,
      participantId: seeded.fixture.participantId,
      displayName: seeded.fixture.displayName,
      dshSessionId: seeded.fixture.dshSessionId,
      bindOnClaimFile: 'packages/dsh-participant-adapter/src/bind-on-claim.ts',
      sqlitePath: dbPath,
    }
  })

  http.post('/__construction/seed-claimed-pair', async () => {
    const seeded = seedClaimedPair(db)
    return {
      a: { created: seeded.a.created, participantId: SPIKE_PAIR.a.participantId, dshSessionId: SPIKE_PAIR.a.dshSessionId },
      b: { created: seeded.b.created, participantId: SPIKE_PAIR.b.participantId, dshSessionId: SPIKE_PAIR.b.dshSessionId },
    }
  })

  http.post('/__construction/seed-05b', async () => {
    const id = newId()
    const fixture = {
      userId: `user-05b-${id}`,
      displayName: '05B',
      relationId: `relation-05b-${id}`,
      participantId: `participant-05b-${id}`,
      slotId: `slot-b-05b-${id}`,
      dshSessionId: `qq-participant:participant-05b-${id}`,
      presetId: 'queqiao-participant',
      city: 'Shanghai',
      timezone: 'Asia/Shanghai',
    }
    const seeded = seedClaimedParticipant(db, fixture)
    return {
      created: seeded.created,
      participantId: fixture.participantId,
      dshSessionId: fixture.dshSessionId,
      method: 'sessionPersistence.list()',
    }
  })

  http.post('/__construction/clear-session-metadata', async (request, reply) => {
    const body = (request.body ?? {}) as { participantId?: string }
    const participantId = body.participantId ?? PRECONDITION_05B_FIXTURE.participantId
    clearFirstDurableAt(db, participantId)
    const facts = gs01Facts(db, participantId)
    if (!facts) return reply.code(404).send({ error: 'NOT_FOUND' })
    return { participantId, firstDurableAt: facts.firstDurableAt, method: 'sessionPersistence.list()' }
  })

  http.post('/__construction/bind-on-claim', async (request, reply) => {
    const body = (request.body ?? {}) as { participantId?: string }
    const participantId = body.participantId ?? CLAIMED_FIXTURE.participantId
    try {
      const evidence = await runtime.bindOnly(participantId)
      return {
        pass: evidence.liveAgentId === evidence.dshSessionId && evidence.delegationDepth === 0,
        mustNot: {
          subagent: evidence.delegationDepth === 0,
        },
        evidence,
      }
    } catch (error) {
      return reply.code(409).send({
        error: error instanceof Error ? error.message : String(error),
      })
    }
  })

  http.post('/__construction/agent-turn', async (request, reply) => {
    const body = (request.body ?? {}) as { participantId?: string; text?: string }
    const participantId = body.participantId
    const text = body.text
    if (!participantId || !text) return reply.code(400).send({ error: 'INVALID_INPUT' })
    try {
      const result = await runtime.runTurn(participantId, text)
      return {
        decision: result.evidence.decision,
        dshSessionId: result.evidence.dshSessionId,
        liveAgentId: result.evidence.liveAgentId,
        delegationDepth: result.evidence.delegationDepth,
        assistantText: result.assistantText,
        requestHeader: result.evidence.requestHeader,
        visibleTools: result.evidence.visibleTools,
        materializedBefore: result.evidence.materializedBefore,
        listedIdsBefore: result.evidence.listedIdsBefore,
        listedIdsAfterDispose: result.evidence.listedIdsAfterDispose,
      }
    } catch (error) {
      return reply.code(422).send({
        error: error instanceof Error ? error.message : String(error),
      })
    }
  })

  http.post('/__construction/bind-unclaimed', async (_request, reply) => {
    try {
      await runtime.bindOnly('participant-b-missing')
      return reply.code(500).send({ error: 'UNCLAIMED_CREATE_SUCCEEDED' })
    } catch (error) {
      return {
        pass: true,
        mustNotCreate: true,
        error: error instanceof Error ? error.message : String(error),
      }
    }
  })

  http.get('/__construction/session-inspector', async (request) => {
    const participantId = String((request.query as { participantId?: string }).participantId ?? CLAIMED_FIXTURE.participantId)
    const binding = loadClaimedParticipant(db, participantId, publicOrigin).binding
    const inspection = await isSessionMaterialized(hostCtx, binding.dsh_session_id)
    return {
      method: 'sessionPersistence.list()',
      dshSessionId: binding.dsh_session_id,
      ...inspection,
      lastTurn: runtime.lastTurns.get(participantId) ?? null,
      domain: gs01Facts(db, participantId),
    }
  })

  http.get('/__construction/last-turn', async (request) => {
    const participantId = String((request.query as { participantId?: string }).participantId ?? CLAIMED_FIXTURE.participantId)
    const evidence = runtime.lastTurns.get(participantId)
    if (!evidence) return { error: 'NONE' }
    return {
      ...evidence,
      bCanaryConstant: B_CANARY,
      packageFieldsInPrompt: [
        'displayName',
        'city',
        'timezone',
        'currentState',
        'recentEvent',
        'relationshipContext.currentIntent',
        'partnerHypothesis',
      ],
    }
  })

  http.get('/__construction/sqlite-dump', async (request) => {
    const participantId = String((request.query as { participantId?: string }).participantId ?? CLAIMED_FIXTURE.participantId)
    return sqliteEvidence(db, participantId)
  })
}
