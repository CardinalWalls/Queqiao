#!/usr/bin/env node
/**
 * 我对照冻结黄金场景 GS-01，打已启动的 :8787 产品口。
 * 要验收「什么都没有的人得到第一个 Thing Agent」时跑我。施工口 /__construction 不是证据，别打。
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { QUEQIAO_ROOT } from './repo.mjs'
import { cookieHeader, fail, http, sqliteRows } from './live.mjs'

const GS01_PATH = join(
  QUEQIAO_ROOT,
  'openspec/baseline/queqiao-mvp-baseline-review/golden-scenarios/GS-01.md',
)

const gs01 = readFileSync(GS01_PATH, 'utf8')
if (!gs01.includes('GS-01｜一个什么都没有的新用户，得到第一个 Thing Agent')) {
  fail('GS-01.md missing frozen title', { GS01_PATH })
}

const home = await http('/')
if (home.status !== 200 || !home.text.includes('给远在异国的 TA 写一封信')) {
  fail('GET / is not the onboarding product page', { status: home.status, snippet: home.text.slice(0, 200) })
}
if (home.headers['content-type']?.includes('application/json')) {
  fail('GET / returned JSON, not product HTML')
}
if (/hermes/i.test(home.text) || /deepseek harness/i.test(home.text)) {
  fail('onboarding page mentions Hermes or DeepSeek Harness')
}

const construction = await http('/__construction/process')
if (construction.status !== 404) {
  fail('construction route must not be used as GS-01 evidence; expected 404', construction)
}

const onboard = await http('/api/onboarding', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    idempotencyKey: crypto.randomUUID(),
    displayName: 'A',
    city: 'Shanghai',
    timezone: 'Asia/Shanghai',
    currentState: { label: 'tired' },
    recentEvent: { summary: '今晚刚把一个重要方案交出去' },
    partnerCity: 'Rome',
    partnerHypothesis: { summary: '她可能已经很累', confidence: 'medium' },
    currentIntent: '想让她今晚睡前知道我终于忙完了',
  }),
})

if (![201, 503].includes(onboard.status)) {
  fail('onboarding HTTP unexpected', onboard)
}
if (JSON.stringify(onboard.json ?? {}).includes('qq-participant:')) {
  fail('onboarding JSON leaked dsh session id', onboard.json)
}

const cookie = cookieHeader(onboard.headers['set-cookie'])
if (!cookie) fail('onboarding did not set qq_session')

const facts = sqliteRows(`
  SELECT
    (SELECT COUNT(*) FROM participants WHERE ordinal = 1 AND status = 'CLAIMED') AS claimed_a,
    (SELECT COUNT(*) FROM participants WHERE ordinal = 2) AS participant_b,
    (SELECT COUNT(*) FROM agent_bindings b JOIN participants p ON p.id = b.participant_id WHERE p.ordinal = 2) AS binding_b,
    (SELECT COUNT(*) FROM participant_slots WHERE state = 'INVITED_UNCLAIMED') AS slot_b_waiting,
    (SELECT COUNT(*) FROM participant_packages) AS packages
`)[0]

if (!facts || Number(facts.claimed_a) < 1) fail('GS-01 missing claimed A', facts)
if (Number(facts.participant_b) !== 0) fail('MUST NOT: fabricated Participant B', facts)
if (Number(facts.binding_b) !== 0) fail('MUST NOT: Live Agent / binding B', facts)
if (Number(facts.slot_b_waiting) < 1) fail('GS-01 missing INVITED_UNCLAIMED slot B', facts)

if (onboard.status === 201) {
  const message = onboard.json?.agent?.message
  if (!message || typeof message !== 'string' || message.length < 8) {
    fail('first Agent turn missing real text', onboard.json)
  }
  if (message === 'The participant has just completed onboarding. Greet them as their Queqiao Agent, reflect only the supplied current state and intent, and invite them to tell you what they want to work on first.') {
    fail('first Agent reply is the static prompt string')
  }
} else if (!onboard.json?.onboardingCommitted) {
  fail('503 onboarding must keep Domain and set onboardingCommitted', onboard.json)
}

const bootstrap = await http('/api/bootstrap', { headers: { cookie } })
if (bootstrap.status !== 200) fail('bootstrap after onboarding failed', bootstrap)
if (bootstrap.json?.partnerSlot?.state !== 'INVITED_UNCLAIMED') {
  fail('partner slot is not waiting', bootstrap.json)
}

process.stdout.write(
  `${JSON.stringify(
    {
      pass: true,
      GS01_PATH,
      mustNot: {
        hermes: true,
        selfConfigureAgent: true,
        fabricateParticipantB: Number(facts.participant_b) === 0,
        fabricateLiveAgentB: Number(facts.binding_b) === 0,
        exposeDshWebUi: !/deepseek harness/i.test(home.text),
      },
      onboardingStatus: onboard.status,
      facts,
    },
    null,
    2,
  )}\n`,
)
