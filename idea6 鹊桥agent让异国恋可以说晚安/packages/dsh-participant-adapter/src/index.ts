/**
 * 我导出认领绑定、session 物化检查、以及一次 turn 的 runtime。
 * 要 create/resume Agent 时读我。不要从别的文件再写一份 `agents.create`。
 */
export {
  bindOnClaim,
  resumeBoundParticipant,
  type BindHostCtx,
  type AgentBinding,
} from './bind-on-claim.ts'
export { isSessionMaterialized, listMaterializedSessionIds } from './dsh-session-inspector.ts'
export {
  ParticipantAgentRuntime,
  type LastTurnEvidence,
  type HostCtx,
} from './participant-agent-runtime.ts'
