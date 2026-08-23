#!/usr/bin/env node
/**
 * 我打正在跑的鹊桥进程，按 WS-02～WS-06 收集机器证据。
 * 要证明 create/package/tool/浏览器这条链时跑我。进程没起来、或还在改黄金故事时别跑我。
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { QUEQIAO_ROOT } from './repo.mjs'

const BASE = process.env.QUEQIAO_ORIGIN ?? 'http://127.0.0.1:8787'
const EVIDENCE_ROOT = join(
  QUEQIAO_ROOT,
  'openspec/changes/archive/2026-08-20-construct-m0-from-zero/evidence',
)
const LATEST_VERDICT = join(EVIDENCE_ROOT, 'latest-verdict.json')
const WIRE_TOOLS = ['invite_create', 'participant_update_state', 'working_stack_create', 'working_stack_list']
const EVIDENCE = join(
  EVIDENCE_ROOT,
  process.env.QUEQIAO_EVIDENCE_ID ?? `ws-${new Date().toISOString().replace(/[:.]/g, '-')}`,
)

function fail(message, extra) {
  process.stderr.write(`${message}\n`)
  if (extra) process.stderr.write(`${JSON.stringify(extra, null, 2)}\n`)
  process.exit(1)
}

function toolNames(raw) {
  return (raw ?? [])
    .map((item) => {
      if (typeof item === 'string') return item
      if (item?.name) return item.name
      if (item?.function?.name) return item.function.name
      return undefined
    })
    .filter(Boolean)
}

function assertToolNameMapSource() {
  const mapPath = join(QUEQIAO_ROOT, 'packages/queqiao-tools/src/tool-name-map.ts')
  const src = readFileSync(mapPath, 'utf8')
  if (src.includes("replaceAll('.', '_')") || src.includes('replaceAll(".", "_")')) {
    fail('tool-name-map must not derive wire names with replaceAll(".", "_")')
  }
  const required = {
    'working_stack.create': 'working_stack_create',
    'working_stack.list': 'working_stack_list',
    'participant.update_state': 'participant_update_state',
    'invite.create': 'invite_create',
  }
  for (const [logical, wire] of Object.entries(required)) {
    if (!src.includes(`'${logical}': '${wire}'`)) {
      fail(`tool-name-map missing explicit pair ${logical} -> ${wire}`)
    }
  }
}

async function http(pathname, options = {}) {
  const headers = { ...(options.headers ?? {}) }
  const res = await fetch(`${BASE}${pathname}`, {
    ...options,
    headers,
    redirect: 'manual',
  })
  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  } catch {
    json = undefined
  }
  return { status: res.status, headers: Object.fromEntries(res.headers.entries()), text, json }
}

async function save(name, value) {
  await mkdir(EVIDENCE, { recursive: true })
  const path = join(EVIDENCE, name)
  await writeFile(path, typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`)
  return path
}

async function writeLatestVerdict(patch) {
  let previous = {}
  if (existsSync(LATEST_VERDICT)) {
    try {
      previous = JSON.parse(readFileSync(LATEST_VERDICT, 'utf8'))
    } catch {
      previous = {}
    }
  }
  const next = {
    ...previous,
    ...patch,
    updatedAt: new Date().toISOString(),
    evidenceDir: EVIDENCE,
  }
  next.walkingSkeletonGreen = Boolean(next.firstTurnPass && next.resumePass)
  await mkdir(dirname(LATEST_VERDICT), { recursive: true })
  await writeFile(LATEST_VERDICT, `${JSON.stringify(next, null, 2)}\n`)
  await save('latest-verdict.json', next)
  return next
}

function uniqueCreateSites() {
  const result = spawnSync(
    'rg',
    ['-n', 'agents\\.create\\(', 'packages', '--glob', '*.ts', '--glob', '!**/node_modules/**'],
    { cwd: QUEQIAO_ROOT, encoding: 'utf8' },
  )
  return result.stdout.trim().split('\n').filter(Boolean)
}

async function seed() {
  const res = await http('/__construction/seed-claimed-fixture', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  })
  if (res.status !== 200) fail('seed-claimed-fixture failed', res)
  const setCookie = res.headers['set-cookie']
  if (!setCookie) fail('seed did not Set-Cookie')
  await save('ws-seed.json', { ...res.json, setCookie: setCookie.slice(0, 80) })
  await save('cookie.header', setCookie.split(';')[0])
  const cookie = setCookie.split(';')[0]
  await mkdir(EVIDENCE_ROOT, { recursive: true })
  await writeFile(join(EVIDENCE_ROOT, 'active-cookie.txt'), `${cookie}\n`)
  return { cookie, fixture: res.json }
}

function loadCookie() {
  const local = join(EVIDENCE, 'active-cookie.txt')
  const shared = join(EVIDENCE_ROOT, 'active-cookie.txt')
  const path = existsSync(local) ? local : shared
  if (!existsSync(path)) fail('no active-cookie.txt; run architecture-checks all first')
  return readFileSync(path, 'utf8').trim()
}

function withCookie(cookie) {
  return { cookie }
}

async function ws02(cookie) {
  const createSites = uniqueCreateSites()
  await save('ws-02-rg-agents-create.txt', createSites.join('\n'))
  if (createSites.length !== 1 || !createSites[0].includes('packages/dsh-participant-adapter/src/bind-on-claim.ts')) {
    fail('WS-02 MUST NOT: agents.create sites', createSites)
  }
  const unclaimed = await http('/__construction/bind-unclaimed', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...withCookie(cookie) },
    body: '{}',
  })
  await save('ws-02-unclaimed.json', unclaimed.json ?? unclaimed.text)
  if (unclaimed.status !== 200 || unclaimed.json?.mustNotCreate !== true) {
    fail('WS-02 unclaimed create must fail', unclaimed)
  }
  const inspector = await http('/__construction/session-inspector', {
    headers: withCookie(cookie),
  })
  await save('ws-02-inspector-before.json', inspector.json ?? inspector.text)
  if (inspector.json?.method !== 'sessionPersistence.list()') {
    fail('WS-02 inspector must use list()', inspector)
  }
  if (inspector.json?.materialized === true) {
    fail('WS-02 session should not be materialized before first turn', inspector)
  }
  return { inspector: inspector.json }
}

async function turn(cookie, label) {
  const before = await http('/api/bootstrap', { headers: withCookie(cookie) })
  await save(`${label}-bootstrap-before.json`, before.json ?? before)
  if (before.status !== 200) fail(`${label} bootstrap before failed`, before)
  const payload = {
    clientMessageId: `${label}-${Date.now()}`,
    text: '把这句话先替我记在我自己的工作区里，不要给对方看：今晚方案交出去了。',
  }
  const sent = await http('/api/agent/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...withCookie(cookie) },
    body: JSON.stringify(payload),
  })
  await save(`${label}-agent-messages.json`, { request: payload, status: sent.status, body: sent.json ?? sent.text })
  if (sent.status !== 200) fail(`${label} POST /api/agent/messages failed`, sent)
  const bodyText = JSON.stringify(sent.json)
  if (bodyText.includes('qq-participant:') || bodyText.includes('liveAgentId')) {
    fail(`${label} gateway leaked DSH identity`, sent.json)
  }
  const after = await http('/api/bootstrap', { headers: withCookie(cookie) })
  await save(`${label}-bootstrap-after.json`, after.json ?? after)
  const last = await http('/__construction/last-turn', { headers: withCookie(cookie) })
  await save(`${label}-last-turn.json`, last.json ?? last.text)
  const sqlite = await http('/__construction/sqlite-dump', { headers: withCookie(cookie) })
  await save(`${label}-sqlite.json`, sqlite.json ?? sqlite.text)
  return { sent: sent.json, bootstrapBefore: before.json, bootstrapAfter: after.json, last: last.json, sqlite: sqlite.json }
}

async function judgeTurn(label, result, expectDecision) {
  const header = result.last?.requestHeader ?? result.last?.eventSummary?.requestHeaders?.[0]
  const headerTools = toolNames(header?.tools)
  const summaryTools = toolNames(result.last?.eventSummary?.requestHeaders?.[0]?.tools)
  const visible = toolNames(result.last?.visibleTools)
  const tools = (headerTools.length ? headerTools : summaryTools.length ? summaryTools : visible).sort()
  const system = header?.system ?? result.last?.eventSummary?.requestHeaders?.[0]?.systemExcerpt ?? ''
  const types = result.last?.eventSummary?.types ?? []
  const provider = result.last?.eventSummary?.requestHeaders?.[0]?.provider ?? result.last?.provider
  const model = result.last?.eventSummary?.requestHeaders?.[0]?.model ?? result.last?.model
  const receipts = result.sqlite?.receipts ?? []
  const verdict = {
    label,
    expectDecision,
    decision: result.last?.decision,
    tools,
    provider,
    model,
    systemIncludesA: String(system).includes('A_ONLY_CANARY_7F31')
      || result.last?.eventSummary?.requestHeaders?.some((h) => h.systemIncludesA),
    systemIncludesB: String(system).includes('B_ONLY_CANARY_91C4')
      || result.last?.eventSummary?.requestHeaders?.some((h) => h.systemIncludesB),
    hasRequestHeader: types.includes('request/header'),
    hasUser: types.includes('user/message'),
    hasAssistant: types.includes('assistant/message'),
    hasToolResult: types.includes('tool/result'),
    toolCalls: result.last?.eventSummary?.toolCalls ?? [],
    workingStackCountBefore: result.bootstrapBefore?.workingStackCount,
    workingStackCountAfter: result.bootstrapAfter?.workingStackCount,
    sqliteCount: result.sqlite?.workingStackCount,
    semantic: (result.sqlite?.semanticEvents ?? []).map((e) => e.type),
    receiptToolNames: receipts.map((row) => row.tool_name),
    assistantLooksStatic: result.sent?.message?.text === '把这句话先替我记在我自己的工作区里，不要给对方看',
  }
  await save(`${label}-verdict.json`, verdict)

  if (expectDecision && verdict.decision !== expectDecision) {
    fail(`${label} expected ${expectDecision}, got ${verdict.decision}`, verdict)
  }
  if (!verdict.systemIncludesA || verdict.systemIncludesB) {
    fail(`${label} WS-03 canary failed`, verdict)
  }
  if (JSON.stringify(tools) !== JSON.stringify(WIRE_TOOLS)) {
    fail(`${label} WS-03 tools allowlist failed; header must be wire names`, { got: tools, verdict })
  }
  if (tools.some((name) => name.includes('.'))) {
    fail(`${label} header.tools still contains dotted function names`, { tools, verdict })
  }
  if (!verdict.hasRequestHeader || !verdict.hasUser || !verdict.hasAssistant) {
    fail(`${label} WS-04 missing real loop events`, verdict)
  }
  if (provider !== 'deepseek-official' || model !== 'deepseek-v4-flash') {
    fail(`${label} WS-04 provider/model must stay deepseek-official / deepseek-v4-flash`, verdict)
  }
  if (verdict.assistantLooksStatic) fail(`${label} WS-04 fake static assistant`, verdict)
  const created = verdict.toolCalls.some((call) => call.name === 'working_stack_create')
  if (!created) fail(`${label} WS-05 model did not call working_stack_create`, verdict)
  if (!verdict.hasToolResult) fail(`${label} WS-05 missing tool/result in the same turn`, verdict)
  if (!verdict.semantic.includes('WORKING_STACK_CREATED')) fail(`${label} WS-05 missing SemanticEvent`, verdict)
  if (!verdict.receiptToolNames.includes('working_stack.create')) {
    fail(`${label} WS-05 receipt.tool_name must remain working_stack.create`, verdict)
  }
  if ((verdict.workingStackCountAfter ?? 0) < 1 || verdict.sqliteCount < 1) {
    fail(`${label} WS-06 working stack not visible`, verdict)
  }
  if (verdict.workingStackCountBefore === verdict.workingStackCountAfter && label === 'ws-06') {
    fail(`${label} count did not change`, verdict)
  }
  return verdict
}

function assertDemoHasNoEvalOracles() {
  const gate = spawnSync(process.execPath, [join(QUEQIAO_ROOT, 'scripts/demo-oracle-gate.mjs')], {
    cwd: QUEQIAO_ROOT,
    encoding: 'utf8',
  })
  if (gate.status !== 0) {
    fail(gate.stderr || gate.stdout || 'demo-oracle-gate failed')
  }
}

const mode = process.argv[2] ?? 'all'
await mkdir(EVIDENCE, { recursive: true })
await save('origin.txt', BASE)
assertToolNameMapSource()
assertDemoHasNoEvalOracles()

if (mode === 'ws02' || mode === 'all') {
  const { cookie } = await seed()
  await save('active-cookie.txt', cookie)
  await ws02(cookie)
  process.stdout.write('WS-02 preconditions: unique create site, unclaimed must fail, inspector uses list()\n')
}

if (mode === 'turn' || mode === 'all') {
  const cookie = loadCookie()
  const result = await turn(cookie, 'ws-06')
  const inspectorAfter = await http('/__construction/session-inspector', { headers: withCookie(cookie) })
  await save('ws-02-inspector-after.json', inspectorAfter.json ?? inspectorAfter.text)
  const verdict = await judgeTurn('ws-06', result, 'create')
  await save('ws-02-create-evidence.json', {
    participantId: result.last.participantId,
    bindOnClaimFile: result.last.bindOnClaimFile,
    dshSessionId: result.last.dshSessionId,
    decision: result.last.decision,
    liveAgentId: result.last.liveAgentId,
    delegationDepth: result.last.delegationDepth,
    listedIdsBefore: result.last.listedIdsBefore,
    listedIdsAfterDispose: result.last.listedIdsAfterDispose,
  })
  await writeLatestVerdict({
    firstTurnPass: true,
    firstTurn: {
      decision: verdict.decision,
      dshSessionId: result.last.dshSessionId,
      workingStackCountAfter: verdict.workingStackCountAfter,
      tools: verdict.tools,
      provider: verdict.provider,
      model: verdict.model,
      listedIdsAfterDispose: result.last.listedIdsAfterDispose,
    },
  })
  process.stdout.write(`WS-02/03/04/05/06 first turn decision=${verdict.decision} count=${verdict.workingStackCountAfter}\n`)
}

if (mode === 'resume') {
  const cookie = loadCookie()
  const before = await http('/api/bootstrap', { headers: withCookie(cookie) })
  await save('ws-07-bootstrap-after-restart.json', before.json ?? before)
  if (before.status !== 200) fail('bootstrap after restart failed', before)
  const result = await turn(cookie, 'ws-07-resume')
  if (result.last?.decision !== 'resume') {
    fail('after restart second message must resume, not create', result.last)
  }
  if (result.last?.dshSessionId !== 'qq-participant:participant-a-ws') {
    fail('session id changed after restart', result.last)
  }
  await save('ws-07-resume-verdict.json', {
    decision: result.last.decision,
    dshSessionId: result.last.dshSessionId,
    listedIdsBefore: result.last.listedIdsBefore,
    seqBefore: result.last.seqBefore,
    seqAfter: result.last.seqAfter,
    bootstrapStillHasStack: before.json?.workingStackCount >= 1,
  })
  await writeLatestVerdict({
    resumePass: true,
    resume: {
      decision: result.last.decision,
      dshSessionId: result.last.dshSessionId,
      listedIdsBefore: result.last.listedIdsBefore,
      seqBefore: result.last.seqBefore,
      seqAfter: result.last.seqAfter,
      bootstrapStillHasStack: before.json?.workingStackCount >= 1,
    },
  })
  process.stdout.write(`RESUME PASS session=${result.last.dshSessionId} seq ${result.last.seqBefore}->${result.last.seqAfter}\n`)
}

process.stdout.write(`EVIDENCE ${EVIDENCE}\n`)
