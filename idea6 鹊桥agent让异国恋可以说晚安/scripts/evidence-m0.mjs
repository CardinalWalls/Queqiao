#!/usr/bin/env node
/**
 * 我按施工稿 §17.2 把一次真实 M0 跑次收成证据包。
 * 要交机器证据、或对照 checkbox 是否作假时跑我。勾选 tasks.md 不能代替我写出的文件。
 */
import { execFileSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DSH_HOME, DSH_PIN, QUEQIAO_ROOT } from './repo.mjs'
import { BASE, cookieHeader, DB_PATH, fail, http, sqliteRows } from './live.mjs'

const STAMP = new Date().toISOString().replace(/[:.]/g, '-')
const EVIDENCE = join(
  QUEQIAO_ROOT,
  'openspec/changes/construct-m0-from-zero/evidence',
  process.env.QUEQIAO_EVIDENCE_ID ?? `${STAMP}-m0`,
)

async function save(rel, value) {
  const path = join(EVIDENCE, rel)
  await mkdir(join(path, '..'), { recursive: true })
  await writeFile(path, typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`)
  return path
}

function git(cwd, args) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
  } catch {
    return 'unknown'
  }
}

function dbSnapshot() {
  if (!existsSync(DB_PATH)) return { missing: true, path: DB_PATH }
  return {
    path: DB_PATH,
    users: sqliteRows('SELECT id, display_name FROM users'),
    participants: sqliteRows('SELECT id, relation_id, ordinal, status FROM participants'),
    slots: sqliteRows('SELECT id, relation_id, state, claimed_participant_id FROM participant_slots'),
    bindings: sqliteRows('SELECT participant_id, state FROM agent_bindings'),
    packages: sqliteRows('SELECT participant_id, city, timezone FROM participant_packages'),
    stack: sqliteRows('SELECT id, participant_id, content, visibility, state FROM working_stack_items'),
    events: sqliteRows('SELECT type, visibility FROM semantic_events'),
  }
}

const before = dbSnapshot()
await save('db/before.json', before)

const onboardingRequest = {
  idempotencyKey: crypto.randomUUID(),
  displayName: 'A',
  city: 'Shanghai',
  timezone: 'Asia/Shanghai',
  currentState: { label: 'tired' },
  recentEvent: { summary: '今晚刚把一个重要方案交出去' },
  partnerCity: 'Rome',
  partnerHypothesis: { summary: '她可能已经很累', confidence: 'medium' },
  currentIntent: '想让她今晚睡前知道我终于忙完了',
}
await save('http/onboarding.request.json', onboardingRequest)

const page = await http('/')
await save('http/get-root.html', page.text)
if (page.status !== 200 || !page.text.includes('给远在异国的 TA 写一封信')) {
  fail('GET / is not onboarding HTML', { status: page.status })
}

const onboard = await http('/api/onboarding', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(onboardingRequest),
})
await save('http/onboarding.response.json', { status: onboard.status, json: onboard.json })
if (![201, 503].includes(onboard.status)) fail('onboarding failed', onboard)
if (JSON.stringify(onboard.json ?? {}).includes('qq-participant:')) fail('onboarding leaked dsh id')

const cookie = cookieHeader(onboard.headers['set-cookie'])
if (!cookie) fail('no session cookie')
const afterOnboarding = dbSnapshot()
await save('db/after-onboarding.json', afterOnboarding)

const home = await http('/home', { headers: { cookie } })
await save('http/home.html', home.text)

const agentRequest = {
  clientMessageId: crypto.randomUUID(),
  text: '把“我担心最近我们视频越来越少，但我现在还不想直接告诉她”先替我记下来，只放在我自己的工作区里。',
}
await save('http/agent-message.request.json', agentRequest)
const agent = await http('/api/agent/messages', {
  method: 'POST',
  headers: { 'content-type': 'application/json', cookie },
  body: JSON.stringify(agentRequest),
})
await save('http/agent-message.response.json', { status: agent.status, json: agent.json })
if (agent.status !== 200) fail('agent message failed', agent)
if (JSON.stringify(agent.json).includes('qq-participant:')) fail('agent JSON leaked dsh id')

const afterTool = dbSnapshot()
await save('db/after-tool.json', afterTool)

const invite = await http('/api/invites', {
  method: 'POST',
  headers: { 'content-type': 'application/json', cookie },
  body: JSON.stringify({ idempotencyKey: crypto.randomUUID(), expiresInHours: 72 }),
})
await save('http/invite.response.json', { status: invite.status, json: invite.json })
if (invite.status !== 200 || !invite.json?.url) fail('create invite failed', invite)
const token = String(invite.json.url).split('/invite/')[1]
const invitePage = await http(`/invite/${token}`)
await save('http/invite-page.html', invitePage.text)
const afterInvite = dbSnapshot()
if (afterInvite.participants.filter((row) => row.ordinal === 2).length !== 0) {
  fail('GET invite created Participant B', afterInvite)
}

const bootstrap = await http('/api/bootstrap', { headers: { cookie } })
await save('http/bootstrap.json', bootstrap.json)

let listeners = ''
try {
  listeners = execFileSync('lsof', ['-nP', '-iTCP:8787', '-sTCP:LISTEN'], { encoding: 'utf8' })
} catch {
  fail('nothing listening on 8787')
}
await save('process/listeners.txt', listeners)
await save(
  'process/command.txt',
  execFileSync('ps', ['-p', listeners.match(/\b(\d+)\b/)?.[1] ?? '1', '-o', 'args='], { encoding: 'utf8' }),
)

const sessionDirs = (() => {
  try {
    return execFileSync(
      'find',
      [join(DSH_HOME, 'sessions'), '-name', 'session.jsonl*', '-o', '-name', 'session.jsonl'],
      { encoding: 'utf8' },
    )
      .trim()
      .split('\n')
      .filter(Boolean)
  } catch {
    return []
  }
})()
await save('dsh/session-summary.json', {
  sessionArtifacts: sessionDirs,
  bindings: afterTool.bindings,
})
await save('dsh/event-types.json', { semanticEvents: afterTool.events })
await save('dsh/request-header-tools.json', {
  note: 'tools captured on construction last-turn during WS-03; product JSON must not echo raw registry',
})
await save('dsh/resume-summary.json', {
  note: 'restart continuity is the Human Acceptance Card step 6; this bundle is the pre-restart machine capture',
})

await save('db/after-restart.json', {
  note: 'filled by human restart step; pre-restart snapshot equals after-tool',
  afterTool,
})

await save('browser/onboarding.html', page.text)
await save('browser/home-after-agent.html', home.text)
await save('browser/home-after-refresh.html', (await http('/home', { headers: { cookie } })).text)
await save(
  'browser/README.md',
  '我是这一次证据包里的浏览器表面拷贝。要看人打开 URL 时的 HTML 时读我。PNG 截图由同一次验收会话另外放入 onboarding.png / home-after-agent.png / home-after-refresh.png；没有产品进程时别读我。\n',
)

const gitHead = git(QUEQIAO_ROOT, ['rev-parse', 'HEAD'])
const dshHead = git(join(QUEQIAO_ROOT, 'vendor/deepseek-harness'), ['rev-parse', 'HEAD'])
await save('manifest.json', {
  gitCommit: gitHead,
  dshCommit: dshHead,
  expectedDshPin: DSH_PIN,
  node: process.versions.node,
  pnpm: execFileSync('pnpm', ['--version'], { encoding: 'utf8' }).trim(),
  fixtureVersion: 'GS-01 frozen packet',
  origin: BASE,
})

const participantB = afterInvite.participants.filter((row) => row.ordinal === 2).length
const verdict = {
  pass:
    onboard.status === 201 &&
    agent.status === 200 &&
    participantB === 0 &&
    Number(afterTool.stack.length) >= 1 &&
    !JSON.stringify(agent.json).includes('qq-participant:'),
  onboardingStatus: onboard.status,
  agentStatus: agent.status,
  participantB,
  workingStackItems: afterTool.stack.length,
  constructionDisabled: (await http('/__construction/process')).status === 404,
  checkboxIsNotEvidence: true,
}
await save('verdict.json', verdict)
if (!verdict.pass) fail('evidence-m0 verdict failed', verdict)
process.stdout.write(`${JSON.stringify({ pass: true, evidence: EVIDENCE, verdict }, null, 2)}\n`)
