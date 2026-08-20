/**
 * 我按冻结顺序组装一次 Participant Agent：mount preset → deny 全局工具 → 注册四件套 → prompt → 断言。
 * 要改 create/resume 的 setup 顺序时读我。Participant 数据不要写进 preset 文件。
 */
import { registerScopedQueqiaoTools, type ScopedToolDependencies } from '@queqiao/queqiao-tools'
import { registerScopedPromptSections } from './prompt-sections.ts'
import { assertExactQueqiaoTools, denyAllGlobalToolsThenGuard, type ToolAgentCtx } from './tool-restrictions.ts'

export type ParticipantRuntimeSnapshot = {
  participantId: string
  relationId: string
  ordinal: 1 | 2
  relationStatus: 'INVITING' | 'ACTIVE'
  displayName: string
  city: string
  timezone: string
  currentState: { label: string; note?: string; selfReportedAt: number }
  recentEvent: {
    summary: string
    happenedAt?: number
    place?: string
    whyItMatters?: string
    desiredResponse?: string
  }
  partnerHypothesis: { summary: string; confidence: 'low' | 'medium' | 'high'; source: 'USER_HYPOTHESIS' }
  relationshipContext: { partnerCity?: string; currentIntent: string }
  partnerSlotState: 'INVITED_UNCLAIMED' | 'CLAIMED'
  packageVersion: number
}

export type SetupArgs = {
  hostCtx: {
    agentPresets: { mount: (agentCtx: unknown, id: string) => Promise<{ id?: string }> }
  }
  agentCtx: ToolAgentCtx & {
    systemPrompt: { section: (opts: { name: string; order: number; text: string }) => unknown }
    tools: ToolAgentCtx['tools'] & { register: (definition: unknown) => unknown }
  }
  participantId: string
  runtimeSnapshot: ParticipantRuntimeSnapshot
  domainTools: ScopedToolDependencies
  presetId: string
}

export async function setupParticipantAgent(args: SetupArgs): Promise<{
  presetId: string
  globalToolsBeforeRestrict: string[]
  visibleTools: string[]
}> {
  const mounted = await args.hostCtx.agentPresets.mount(args.agentCtx, args.presetId)
  const globalToolsBeforeRestrict = await denyAllGlobalToolsThenGuard(args.agentCtx)
  await registerScopedQueqiaoTools(args.agentCtx, args.domainTools)
  registerScopedPromptSections(args.agentCtx, args.runtimeSnapshot)
  const visibleTools = await assertExactQueqiaoTools(args.agentCtx)
  return {
    presetId: mounted.id ?? args.presetId,
    globalToolsBeforeRestrict,
    visibleTools,
  }
}
