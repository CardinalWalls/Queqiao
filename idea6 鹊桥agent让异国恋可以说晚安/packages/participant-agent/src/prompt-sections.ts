/**
 * 我把当前 ParticipantPackage 投影写进 agent 自己的 system prompt，不写进共享 preset 文件。
 * 要改模型看见的身份/状态文案时读我。要改工具白名单时去 tool-restrictions.ts。
 */
import type { ParticipantRuntimeSnapshot } from './setup-participant-agent.ts'

export function registerScopedPromptSections(
  agentCtx: { systemPrompt: { section: (opts: { name: string; order: number; text: string }) => unknown } },
  snapshot: ParticipantRuntimeSnapshot,
): void {
  agentCtx.systemPrompt.section({
    name: 'queqiao:relation-role',
    order: 20,
    text: [
      `participant role: ${snapshot.ordinal === 1 ? 'A' : 'B'}`,
      `relation status: ${snapshot.relationStatus}`,
      `partner slot: ${snapshot.partnerSlotState}`,
    ].join('\n'),
  })
  agentCtx.systemPrompt.section({
    name: 'queqiao:participant-runtime',
    order: 30,
    text: [
      `display name: ${snapshot.displayName}`,
      `city: ${snapshot.city}`,
      `timezone: ${snapshot.timezone}`,
      `current self-reported state: ${JSON.stringify(snapshot.currentState)}`,
      `recent shareable event: ${JSON.stringify(snapshot.recentEvent)}`,
      `current relationship intent: ${snapshot.relationshipContext.currentIntent}`,
      `partner hypothesis (hypothesis only, not a fact): ${JSON.stringify(snapshot.partnerHypothesis)}`,
      `packageVersion: ${snapshot.packageVersion}`,
    ].join('\n'),
  })
}
