#!/usr/bin/env node
/**
 * 我用 `sessionPersistence.list()` 验证 create/resume：absent、已有事件、崩溃未更新 Domain metadata。
 * 要勾 WS-02 的 4.1 时对我跑。猜 JSONL 路径不能当证据。
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { QUEQIAO_ROOT } from './repo.mjs'
import { fail, http } from './live.mjs'

const EVIDENCE = join(
  QUEQIAO_ROOT,
  'openspec/changes/construct-m0-from-zero/evidence',
  process.env.QUEQIAO_EVIDENCE_ID ?? `05b-${new Date().toISOString().replace(/[:.]/g, '-')}`,
)

async function save(name, value) {
  await mkdir(EVIDENCE, { recursive: true })
  const path = join(EVIDENCE, name)
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`)
  return path
}

const seed = await http('/__construction/seed-05b', { method: 'POST' })
if (seed.status !== 200) fail('seed-05b failed', seed)
const participantId = seed.json.participantId
const method = seed.json.method
if (method !== 'sessionPersistence.list()') fail('05B must use list(), not path guessing', seed.json)

const absent = await http(`/__construction/session-inspector?participantId=${encodeURIComponent(participantId)}`)
if (absent.status !== 200) fail('inspector absent failed', absent)
if (absent.json.method !== 'sessionPersistence.list()') fail('inspector must call list()', absent.json)
if (absent.json.materialized !== false) fail('absent case expected materialized=false', absent.json)

const created = await http('/__construction/agent-turn', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    participantId,
    text: '只说一个字：好。不要调用工具。',
  }),
})
if (created.status !== 200) fail('first 05B turn failed', created)
if (created.json.decision !== 'create') fail('absent case must choose create', created.json)

const afterCreate = await http(`/__construction/session-inspector?participantId=${encodeURIComponent(participantId)}`)
if (afterCreate.json?.materialized !== true) fail('completed log was not discovered by list()', afterCreate.json)
if (afterCreate.json?.domain?.firstDurableAt == null) {
  fail('completed turn should set Domain first_durable_at', afterCreate.json)
}

const clear = await http('/__construction/clear-session-metadata', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ participantId }),
})
if (clear.status !== 200) fail('clear-session-metadata failed', clear)
if (clear.json.firstDurableAt != null) fail('metadata was not cleared', clear.json)

const listedAfterClear = await http(`/__construction/session-inspector?participantId=${encodeURIComponent(participantId)}`)
if (listedAfterClear.json?.materialized !== true) {
  fail('interrupted/completed log vanished from list() after Domain metadata clear', listedAfterClear.json)
}
if (listedAfterClear.json?.domain?.firstDurableAt != null) {
  fail('Queqiao metadata still present after simulated crash', listedAfterClear.json)
}

const resumedWithoutMeta = await http('/__construction/agent-turn', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    participantId,
    text: '再说一个字：行。不要调用工具。',
  }),
})
if (resumedWithoutMeta.status !== 200) fail('resume after missing Domain metadata failed', resumedWithoutMeta)
if (resumedWithoutMeta.json.decision !== 'resume') {
  fail('crash-without-metadata must resume, not create', resumedWithoutMeta.json)
}

const verdict = {
  pass: true,
  method: 'sessionPersistence.list()',
  cases: {
    absent: { materialized: false, decision: 'create' },
    completedLog: { materialized: true, discoveredByList: true },
    crashWithoutQueqiaoMetadata: {
      firstDurableAtAfterClear: listedAfterClear.json.domain?.firstDurableAt ?? null,
      listedAfterClear: listedAfterClear.json.materialized,
      decision: resumedWithoutMeta.json.decision,
    },
  },
  evidenceDir: EVIDENCE,
}
await save('verdict.json', verdict)
await save('absent.json', absent.json)
await save('after-create.json', afterCreate.json)
await save('resume-without-metadata.json', resumedWithoutMeta.json)
process.stdout.write(`${JSON.stringify(verdict, null, 2)}\n`)
