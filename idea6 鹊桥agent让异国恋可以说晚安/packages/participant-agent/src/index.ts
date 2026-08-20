/**
 * 我是 Participant Agent 的对外入口：setup、prompt、可见回复投影。
 * 要改模型看见的 package/工具白名单时读我。要跑 HTTP turn 时去 dsh-participant-adapter 的 runtime。
 */
export { setupParticipantAgent, type ParticipantRuntimeSnapshot } from './setup-participant-agent.ts'
export { projectAssistantResponse, summarizeEvents, type SessionEventLike } from './response-projector.ts'
export { visibleToolNames } from './tool-restrictions.ts'
