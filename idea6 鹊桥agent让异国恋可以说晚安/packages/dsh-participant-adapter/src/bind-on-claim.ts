/**
 * 我是全仓库唯一的 `ctx.agents.create` 调用点：认领后第一次为这个人创建顶层 DSH Session。
 * 要改 create/resume 参数时读我。业务路由和其他包不得直接碰 `ctx.agents`。
 */
import { loadPinnedDshRuntime, queqiaoRoot } from '@queqiao/dsh-pinned-runtime'
import {
  setupParticipantAgent,
  type ParticipantRuntimeSnapshot,
} from '@queqiao/participant-agent'
import type { ScopedToolDependencies } from '@queqiao/queqiao-tools'

export type BindHostCtx = {
  agents: {
    create: (options: unknown) => Promise<unknown>
    resume: (options: unknown) => Promise<unknown>
    get: (id: unknown) => unknown
  }
  agentPresets: { mount: (agentCtx: unknown, id: string) => Promise<{ id?: string }> }
  sessionPersistence: { list: () => Promise<Array<{ id: string }>> }
}

export type AgentBinding = {
  participant_id: string
  dsh_session_id: string
  preset_id: string
}

export async function bindOnClaim(args: {
  hostCtx: BindHostCtx
  participantId: string
  binding: AgentBinding
  runtimeSnapshot: ParticipantRuntimeSnapshot
  domainTools: ScopedToolDependencies
  provider: string
  model: string
}): Promise<unknown> {
  const { SessionId } = await loadPinnedDshRuntime()
  const sessionId = SessionId(args.binding.dsh_session_id)
  return args.hostCtx.agents.create({
    sessionId,
    meta: {
      cwd: queqiaoRoot(),
      delegationDepth: 0,
      agentPreset: args.binding.preset_id,
    },
    agentOptions: {
      provider: args.provider,
      model: args.model,
    },
    setup: async (agentCtx: Parameters<typeof setupParticipantAgent>[0]['agentCtx']) => {
      await setupParticipantAgent({
        hostCtx: args.hostCtx,
        agentCtx,
        participantId: args.participantId,
        runtimeSnapshot: args.runtimeSnapshot,
        domainTools: args.domainTools,
        presetId: args.binding.preset_id,
      })
    },
  })
}

export async function resumeBoundParticipant(args: {
  hostCtx: BindHostCtx
  participantId: string
  binding: AgentBinding
  runtimeSnapshot: ParticipantRuntimeSnapshot
  domainTools: ScopedToolDependencies
  provider: string
  model: string
}): Promise<unknown> {
  const { SessionId } = await loadPinnedDshRuntime()
  return args.hostCtx.agents.resume({
    resumeSessionId: SessionId(args.binding.dsh_session_id),
    agentOptions: {
      provider: args.provider,
      model: args.model,
    },
    setup: async (agentCtx: Parameters<typeof setupParticipantAgent>[0]['agentCtx']) => {
      await setupParticipantAgent({
        hostCtx: args.hostCtx,
        agentCtx,
        participantId: args.participantId,
        runtimeSnapshot: args.runtimeSnapshot,
        domainTools: args.domainTools,
        presetId: args.binding.preset_id,
      })
    },
  })
}
