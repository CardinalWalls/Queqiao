/**
 * 我从这一轮用户原文里抽出要放进工作区的句子。
 * 网关在用户明确说「记到工作区」时读我，工具落库时也用我盖掉模型改写。
 * 闲聊、或不是记住请求时别读我。
 */
const rememberByParticipant = new Map<string, string>()

const REMEMBER_INTENT =
  /记在.{0,20}工作区|替我记|记下来|不要给对方看|只放在我自己的工作区/

export function extractRememberPayload(text: string): string | null {
  const trimmed = text.trim()
  if (!trimmed || !REMEMBER_INTENT.test(trimmed)) return null

  const quoted = trimmed.match(/[“「『"]([^”」』"]+)[”」』"]/)
  if (quoted?.[1]?.trim()) return quoted[1].trim()

  const colonIdx = Math.max(trimmed.lastIndexOf('：'), trimmed.lastIndexOf(':'))
  if (colonIdx >= 0) {
    const after = trimmed.slice(colonIdx + 1).trim()
    if (after) return after
  }

  const stripped = trimmed
    .replace(/^把这句话先替我记在我自己的工作区里[，,。]*/, '')
    .replace(/^不要给对方看[：:]?/, '')
    .trim()
  if (stripped && stripped !== trimmed) return stripped

  return trimmed
}

export function beginRememberTurn(participantId: string, userText: string): string | null {
  const payload = extractRememberPayload(userText)
  if (payload) rememberByParticipant.set(participantId, payload)
  else rememberByParticipant.delete(participantId)
  return payload
}

export function rememberPayloadFor(participantId: string): string | undefined {
  return rememberByParticipant.get(participantId)
}

export function endRememberTurn(participantId: string): void {
  rememberByParticipant.delete(participantId)
}

export function agentTurnText(userText: string): string {
  const payload = extractRememberPayload(userText)
  const lines = [
    'Participant message this turn, verbatim:',
    '<<<',
    userText,
    '>>>',
  ]
  if (payload) {
    lines.push(
      `If they asked to remember something in their workspace, call working_stack_create with content exactly: ${JSON.stringify(payload)}`,
      'Do not substitute a previous note, onboarding event, or package recent_event.',
    )
  }
  return lines.join('\n')
}
