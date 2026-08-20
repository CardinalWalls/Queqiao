#!/usr/bin/env node
/**
 * 我是「产品面不得出现评测金句」的机械门。
 * 改完 onboarding / home / preset / 产品默认文案后跑我。
 * 写测试脚本、施工 seed、GS-01 runner 时别跑我来挡那些金句——那些路径不在扫描里。
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { QUEQIAO_ROOT } from './repo.mjs'

const ORACLES = [
  { id: 'ws-remember', needle: '今晚方案交出去了' },
  { id: 'gs01-recent-event', needle: '今晚刚把一个重要方案交出去' },
  { id: 'gs01-intent', needle: '想让她今晚睡前知道我终于忙完了' },
  { id: 'ha-private-worry', needle: '我担心最近我们视频越来越少' },
  { id: 'ha-private-withhold', needle: '还不想直接告诉她' },
  { id: 'ha-partner-hypothesis', needle: '她可能已经很累' },
  { id: 'sp-canary-a', needle: 'A_ONLY_CANARY_7F31' },
  { id: 'sp-canary-b', needle: 'B_ONLY_CANARY_91C4' },
]

const NATIVE_HOME_FORM_DEFAULTS = [
  { id: 'onboard-name-A', needle: 'name="displayName" value="A"' },
  { id: 'onboard-city-Shanghai', needle: 'name="city" value="Shanghai"' },
  { id: 'onboard-tz-Shanghai', needle: 'name="timezone" value="Asia/Shanghai"' },
  { id: 'onboard-state-tired', needle: 'name="currentStateLabel" value="tired"' },
  { id: 'onboard-partner-Rome', needle: 'name="partnerCity" value="Rome"' },
]

const PRODUCT_PATHS = [
  'packages/gateway-server/src/native-home.ts',
  'packages/participant-agent-preset',
  'packages/participant-agent/src/prompt-sections.ts',
  'packages/participant-agent/src/setup-participant-agent.ts',
  'config/dsh/agent-presets',
  'apps/queqiao-web',
]

function walk(absPath, files = []) {
  const st = statSync(absPath)
  if (st.isDirectory()) {
    for (const name of readdirSync(absPath)) {
      if (name === 'node_modules' || name === '.git') continue
      walk(join(absPath, name), files)
    }
    return files
  }
  files.push(absPath)
  return files
}

const hits = []
for (const rel of PRODUCT_PATHS) {
  const abs = join(QUEQIAO_ROOT, rel)
  let files
  try {
    files = walk(abs)
  } catch (err) {
    process.stderr.write(`demo-oracle-gate: missing product surface ${rel}\n`)
    process.exit(1)
  }
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    const shown = relative(QUEQIAO_ROOT, file)
    for (const oracle of ORACLES) {
      if (text.includes(oracle.needle)) {
        hits.push({ file: shown, oracle: oracle.id, needle: oracle.needle })
      }
    }
    if (shown.endsWith('native-home.ts')) {
      for (const def of NATIVE_HOME_FORM_DEFAULTS) {
        if (text.includes(def.needle)) {
          hits.push({ file: shown, oracle: def.id, needle: def.needle })
        }
      }
    }
  }
}

if (hits.length) {
  process.stderr.write('FAIL demo-oracle-gate: product surface embeds eval-oracle / GS-01 defaults\n')
  for (const hit of hits) {
    process.stderr.write(`  ${hit.file}  [${hit.oracle}]  ${hit.needle}\n`)
  }
  process.stderr.write('Tests may send these strings. Product HTML/presets must not ship them.\n')
  process.exit(1)
}

process.stdout.write(`PASS demo-oracle-gate: ${PRODUCT_PATHS.length} product surfaces, no eval oracles\n`)
