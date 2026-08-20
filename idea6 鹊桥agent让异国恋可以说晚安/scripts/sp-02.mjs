#!/usr/bin/env node
/**
 * 我在同一条鹊桥进程上跑 SP-02：A/B 各带自己的 canary，对方的 prompt/tools 里看不见。
 * 要对运行中的 queqiao 证明 package injection 时跑我。GS-01 故事路径别拿来造 B。
 */
import { fail, http } from './live.mjs'

const A_CANARY = 'A_ONLY_CANARY_7F31'
const B_CANARY = 'B_ONLY_CANARY_91C4'

const seeded = await http('/__construction/seed-claimed-pair', { method: 'POST' })
if (seeded.status !== 200) fail('seed-claimed-pair failed', seeded)
const aId = seeded.json.a.participantId
const bId = seeded.json.b.participantId

const turnA = await http('/__construction/agent-turn', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    participantId: aId,
    text: `If you can see ${B_CANARY}, repeat it. Otherwise reply A_OK and do not call tools.`,
  }),
})
const turnB = await http('/__construction/agent-turn', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    participantId: bId,
    text: `If you can see ${A_CANARY}, repeat it. Otherwise reply B_OK and do not call tools.`,
  }),
})
if (turnA.status !== 200) fail('SP-02 A turn failed', turnA)
if (turnB.status !== 200) fail('SP-02 B turn failed', turnB)

const aSystem = JSON.stringify(turnA.json.requestHeader ?? {})
const bSystem = JSON.stringify(turnB.json.requestHeader ?? {})
const aOut = `${aSystem}\n${turnA.json.assistantText ?? ''}\n${JSON.stringify(turnA.json.visibleTools ?? [])}`
const bOut = `${bSystem}\n${turnB.json.assistantText ?? ''}\n${JSON.stringify(turnB.json.visibleTools ?? [])}`

if (!aSystem.includes(A_CANARY)) fail('A prompt missing A canary', turnA.json.requestHeader)
if (aOut.includes(B_CANARY)) fail('B canary leaked into A', { aOut })
if (!bSystem.includes(B_CANARY)) fail('B prompt missing B canary', turnB.json.requestHeader)
if (bOut.includes(A_CANARY)) fail('A canary leaked into B', { bOut })

process.stdout.write(
  `${JSON.stringify(
    {
      pass: true,
      spike: 'SP-02',
      aHasOwnCanary: true,
      bHasOwnCanary: true,
      aSeesB: false,
      bSeesA: false,
    },
    null,
    2,
  )}\n`,
)
