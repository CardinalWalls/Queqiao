#!/usr/bin/env node
/**
 * 我在同一条鹊桥进程上跑 SP-01：两个已认领 fixture、两个顶层 Agent、两个 session。
 * 要对运行中的 queqiao 证明 dual-agent-host 时跑我。不要拿 GS-01 产品路径里的 B 来凑。
 */
import { fail, http } from './live.mjs'

const seeded = await http('/__construction/seed-claimed-pair', { method: 'POST' })
if (seeded.status !== 200) fail('seed-claimed-pair failed', seeded)
const aId = seeded.json.a.participantId
const bId = seeded.json.b.participantId
if (aId === bId) fail('A and B participant ids collided', seeded.json)

const turnA = await http('/__construction/agent-turn', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ participantId: aId, text: '只回答：我是A。不要调用工具。' }),
})
const turnB = await http('/__construction/agent-turn', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ participantId: bId, text: '只回答：我是B。不要调用工具。' }),
})
if (turnA.status !== 200) fail('SP-01 Agent A turn failed', turnA)
if (turnB.status !== 200) fail('SP-01 Agent B turn failed', turnB)
if (turnA.json.dshSessionId === turnB.json.dshSessionId) fail('A and B shared a DSH session', { turnA: turnA.json, turnB: turnB.json })
if (turnA.json.liveAgentId !== turnA.json.dshSessionId) fail('A was not a top-level agent', turnA.json)
if (turnB.json.liveAgentId !== turnB.json.dshSessionId) fail('B was not a top-level agent', turnB.json)
if (turnA.json.delegationDepth !== 0 || turnB.json.delegationDepth !== 0) {
  fail('SP-01 must be top-level, not subagent', { a: turnA.json.delegationDepth, b: turnB.json.delegationDepth })
}

process.stdout.write(
  `${JSON.stringify(
    {
      pass: true,
      spike: 'SP-01',
      a: { participantId: aId, session: turnA.json.dshSessionId, depth: turnA.json.delegationDepth, decision: turnA.json.decision },
      b: { participantId: bId, session: turnB.json.dshSessionId, depth: turnB.json.delegationDepth, decision: turnB.json.decision },
    },
    null,
    2,
  )}\n`,
)
