/**
 * 我从本 turn 新增的 DSH 事件里取出给人看的最后一句助手文本。
 * 要改 Gateway 返回什么话时读我。不要把 reasoning / raw tool args 送进浏览器。
 */
export type SessionEventLike = {
  type: string
  seq: number
  data?: Record<string, unknown>
}

export function projectAssistantResponse(events: SessionEventLike[]): {
  text: string
  turnCompleted: boolean
  turnEndReason?: unknown
} {
  const turnEnd = [...events].reverse().find((event) => event.type === 'turn/end')
  const reason = turnEnd?.data?.reason as { kind?: string } | undefined
  const turnCompleted = reason?.kind === 'completed'
  let text = ''
  for (const event of events) {
    if (event.type !== 'assistant/message') continue
    const message = event.data?.message as { content?: Array<{ type?: string; text?: string }> } | undefined
    const pieces = (message?.content ?? [])
      .filter((block) => block.type === 'text' && typeof block.text === 'string')
      .map((block) => block.text as string)
    if (pieces.length > 0) text = pieces.join('')
  }
  return { text, turnCompleted, turnEndReason: reason }
}

export function summarizeEvents(events: SessionEventLike[]): {
  types: string[]
  toolCalls: Array<{ name?: string; callId?: unknown; arguments?: unknown }>
  toolResults: Array<{ callId?: unknown; isError?: unknown }>
  requestHeaders: Array<{
    reason?: unknown
    provider?: unknown
    model?: unknown
    tools?: string[]
    systemIncludesA?: boolean
    systemIncludesB?: boolean
    systemExcerpt?: string
  }>
} {
  const types = events.map((event) => event.type)
  const toolCalls = events
    .filter((event) => event.type === 'tool/call')
    .map((event) => ({
      name: event.data?.name as string | undefined,
      callId: event.data?.callId,
      arguments: event.data?.arguments,
    }))
  const toolResults = events
    .filter((event) => event.type === 'tool/result')
    .map((event) => {
      const message = event.data?.message as { source?: { callId?: unknown }; content?: unknown[] } | undefined
      return {
        callId: message?.source?.callId ?? event.data?.callId,
        isError: event.data?.error ?? false,
        message,
      }
    })
  const requestHeaders = events
    .filter((event) => event.type === 'request/header')
    .map((event) => {
      const header = event.data?.header as {
        config?: { provider?: string; model?: string }
        system?: string
        tools?: Array<{ name: string }>
      } | undefined
      const system = header?.system ?? ''
      return {
        reason: event.data?.reason,
        provider: header?.config?.provider,
        model: header?.config?.model,
        tools: header?.tools?.map((tool) => tool.name),
        systemIncludesA: system.includes('A_ONLY_CANARY_7F31'),
        systemIncludesB: system.includes('B_ONLY_CANARY_91C4'),
        systemExcerpt: system.slice(0, 1200),
      }
    })
  const turnEnds = events
    .filter((event) => event.type === 'turn/end')
    .map((event) => event.data)
  return { types, toolCalls, toolResults, requestHeaders, turnEnds }
}
