/**
 * 我管一次 HTTP Agent turn 的锁、create/resume、followup、dispose。
 * 要改「成功前必须 dispose」时读我。路由层不要自己拿 DSH handle。
 */
import { loadPinnedDshRuntime } from '@queqiao/dsh-pinned-runtime'
import {
  projectAssistantResponse,
  summarizeEvents,
  visibleToolNames,
  type ParticipantRuntimeSnapshot,
} from '@queqiao/participant-agent'
import type { SessionEventLike } from '@queqiao/participant-agent'
import type { ScopedToolDependencies } from '@queqiao/queqiao-tools'
import { bindOnClaim, resumeBoundParticipant, type BindHostCtx } from './bind-on-claim.ts'
import { isSessionMaterialized } from './dsh-session-inspector.ts'

export type HostCtx = BindHostCtx

export type AgentHandleLike = {
  agent: {
    id: unknown
    options: { provider?: string; model?: string }
    session: {
      id: unknown
      seq: number
      header: { id: unknown; cwd?: string; delegationDepth?: number; agentPreset?: string }
      events: SessionEventLike[]
      requestHeader: () => {
        system?: string
        tools?: Array<{ name: string }>
        config?: { provider?: string; model?: string }
      } | undefined
    }
    followup: (message: unknown) => void
    whenIdle: () => Promise<void>
    ctx: { tools: { schemas: () => Array<{ name: string }> } }
  }
  dispose: () => Promise<void>
}

export type LastTurnEvidence = {
  participantId: string
  decision: 'create' | 'resume'
  dshSessionId: string
  materializedBefore: boolean
  listedIdsBefore: string[]
  listedIdsAfterDispose: string[]
  liveAgentId?: string
  delegationDepth?: number
  cwd?: string
  preset?: string
  provider?: string
  model?: string
  visibleTools?: string[]
  requestHeader?: ReturnType<AgentHandleLike['agent']['session']['requestHeader']>
  eventSummary?: ReturnType<typeof summarizeEvents>
  seqBefore?: number
  seqAfter?: number
  assistantText?: string
  turnCompleted?: boolean
  turnEndReason?: unknown
  disposedAt?: number
  httpReadyAt?: number
  bindOnClaimFile: string
}

type Binding = { participant_id: string; dsh_session_id: string; preset_id: string; state: string }

export class ParticipantAgentRuntime {
  readonly lastTurns = new Map<string, LastTurnEvidence>()
  private readonly locks = new Map<string, Promise<void>>()

  constructor(
    private readonly hostCtx: HostCtx,
    private readonly loadClaimed: (participantId: string) => {
      participant: { id: string; status: string; ordinal: number }
      binding: Binding
      snapshot: ParticipantRuntimeSnapshot
      domainTools: ScopedToolDependencies
    },
    private readonly afterDurableTurn: (args: {
      participantId: string
      dshSessionId: string
      seq: number
      resumed: boolean
    }) => void,
    private readonly onCreateFailure: (participantId: string, code: string) => void,
  ) {}

  async runTurn(
    participantId: string,
    text: string,
  ): Promise<{ assistantText: string; evidence: LastTurnEvidence }> {
    return this.withLock(participantId, () => this.executeTurn(participantId, text))
  }

  async bindOnly(participantId: string): Promise<LastTurnEvidence> {
    return this.withLock(participantId, async () => {
      const claimed = this.requireClaimed(participantId)
      const inspection = await isSessionMaterialized(this.hostCtx, claimed.binding.dsh_session_id)
      if (inspection.materialized) {
        throw new Error('SESSION_ALREADY_MATERIALIZED')
      }
      const provider = process.env.QUEQIAO_LLM_PROVIDER ?? 'deepseek-official'
      const model = process.env.QUEQIAO_LLM_MODEL ?? 'deepseek-v4-flash'
      let handle: AgentHandleLike
      try {
        handle = await bindOnClaim({
          hostCtx: this.hostCtx,
          participantId,
          binding: claimed.binding,
          runtimeSnapshot: claimed.snapshot,
          domainTools: claimed.domainTools,
          provider,
          model,
        }) as unknown as AgentHandleLike
      } catch (error) {
        this.onCreateFailure(participantId, 'DSH_CREATE_FAILED')
        throw error
      }
      const evidence = this.captureLive(participantId, claimed.binding, inspection, 'create', handle)
      await handle.dispose()
      evidence.disposedAt = Date.now()
      evidence.httpReadyAt = Date.now()
      const listedAfter = await isSessionMaterialized(this.hostCtx, claimed.binding.dsh_session_id)
      evidence.listedIdsAfterDispose = listedAfter.listedIds
      this.lastTurns.set(participantId, evidence)
      return evidence
    })
  }

  private requireClaimed(participantId: string) {
    const claimed = this.loadClaimed(participantId)
    if (claimed.participant.status !== 'CLAIMED') {
      throw Object.assign(new Error('PARTICIPANT_NOT_CLAIMED'), { code: 'PARTICIPANT_NOT_CLAIMED' })
    }
    if (claimed.participant.ordinal === 2 && claimed.snapshot.partnerSlotState !== 'CLAIMED') {
      throw Object.assign(new Error('PARTICIPANT_NOT_CLAIMED'), { code: 'PARTICIPANT_NOT_CLAIMED' })
    }
    return claimed
  }

  private async executeTurn(participantId: string, text: string) {
    const claimed = this.requireClaimed(participantId)
    const inspection = await isSessionMaterialized(this.hostCtx, claimed.binding.dsh_session_id)
    const provider = process.env.QUEQIAO_LLM_PROVIDER ?? 'deepseek-official'
    const model = process.env.QUEQIAO_LLM_MODEL ?? 'deepseek-v4-flash'
    const decision: 'create' | 'resume' = inspection.materialized ? 'resume' : 'create'
    let handle: AgentHandleLike
    try {
      handle = (decision === 'create'
        ? await bindOnClaim({
            hostCtx: this.hostCtx,
            participantId,
            binding: claimed.binding,
            runtimeSnapshot: claimed.snapshot,
            domainTools: claimed.domainTools,
            provider,
            model,
          })
        : await resumeBoundParticipant({
            hostCtx: this.hostCtx,
            participantId,
            binding: claimed.binding,
            runtimeSnapshot: claimed.snapshot,
            domainTools: claimed.domainTools,
            provider,
            model,
          })) as unknown as AgentHandleLike
    } catch (error) {
      if (decision === 'create') this.onCreateFailure(participantId, 'DSH_CREATE_FAILED')
      throw error
    }

    const { createUserMessage } = await loadPinnedDshRuntime()
    const seqBefore = handle.agent.session.seq
    handle.agent.followup(createUserMessage({
      content: [{ type: 'text', text }],
      source: { kind: 'user' },
    }))
    await handle.agent.whenIdle()
    const seqAfter = handle.agent.session.seq
    const newEvents = handle.agent.session.events.slice(seqBefore, seqAfter)
    const projected = projectAssistantResponse(newEvents)
    const evidence = this.captureLive(participantId, claimed.binding, inspection, decision, handle)
    evidence.seqBefore = seqBefore
    evidence.seqAfter = seqAfter
    evidence.eventSummary = summarizeEvents(handle.agent.session.events as SessionEventLike[])
    evidence.assistantText = projected.text
    evidence.turnCompleted = projected.turnCompleted
    evidence.turnEndReason = projected.turnEndReason
    evidence.requestHeader = handle.agent.session.requestHeader()
    evidence.visibleTools = await visibleToolNames(handle.agent.ctx)

    try {
      await handle.dispose()
      evidence.disposedAt = Date.now()
      evidence.httpReadyAt = Date.now()
    } catch (error) {
      evidence.httpReadyAt = Date.now()
      this.lastTurns.set(participantId, evidence)
      throw Object.assign(error instanceof Error ? error : new Error(String(error)), {
        code: 'INDETERMINATE',
        evidence,
      })
    }

    if (!projected.turnCompleted) {
      this.lastTurns.set(participantId, evidence)
      throw Object.assign(new Error('AGENT_TURN_FAILED'), {
        code: 'AGENT_TURN_FAILED',
        evidence,
      })
    }

    this.afterDurableTurn({
      participantId,
      dshSessionId: claimed.binding.dsh_session_id,
      seq: seqAfter,
      resumed: decision === 'resume',
    })
    const listedAfter = await isSessionMaterialized(this.hostCtx, claimed.binding.dsh_session_id)
    evidence.listedIdsAfterDispose = listedAfter.listedIds
    this.lastTurns.set(participantId, evidence)
    return { assistantText: projected.text, evidence }
  }

  private captureLive(
    participantId: string,
    binding: Binding,
    inspection: { materialized: boolean; listedIds: string[] },
    decision: 'create' | 'resume',
    handle: AgentHandleLike,
  ): LastTurnEvidence {
    return {
      participantId,
      decision,
      dshSessionId: binding.dsh_session_id,
      materializedBefore: inspection.materialized,
      listedIdsBefore: inspection.listedIds,
      listedIdsAfterDispose: [],
      liveAgentId: String(handle.agent.id),
      delegationDepth: handle.agent.session.header.delegationDepth ?? 0,
      cwd: handle.agent.session.header.cwd,
      preset: handle.agent.session.header.agentPreset,
      provider: handle.agent.options.provider,
      model: handle.agent.options.model,
      visibleTools: [],
      bindOnClaimFile: 'packages/dsh-participant-adapter/src/bind-on-claim.ts',
    }
  }

  private async withLock<T>(participantId: string, fn: () => Promise<T>): Promise<T> {
    const previous = this.locks.get(participantId) ?? Promise.resolve()
    let release: () => void = () => {}
    const current = new Promise<void>((resolve) => {
      release = resolve
    })
    this.locks.set(participantId, previous.then(() => current))
    await previous
    try {
      return await fn()
    } finally {
      release()
    }
  }
}
