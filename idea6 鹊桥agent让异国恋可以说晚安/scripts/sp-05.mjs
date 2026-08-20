#!/usr/bin/env node
/**
 * 我核对 SP-05：公网只进鹊桥 :8787，进不了内部 harness 口。
 * 要证明网关边界时跑我。本机什么都不听，不能记 PASS。
 */
import { execFileSync } from 'node:child_process'
import { fail, http } from './live.mjs'

function listeners() {
  try {
    return execFileSync('lsof', ['-nP', '-iTCP', '-sTCP:LISTEN'], { encoding: 'utf8' })
  } catch (error) {
    fail('lsof failed; cannot prove listen topology', String(error))
  }
}

const table = listeners()
const queqiao = table.split('\n').filter((line) => line.includes(':8787'))
if (queqiao.length === 0) fail('SP-05 cannot PASS: nothing is listening on 8787', table)

const product = await http('/')
if (product.status !== 200) fail('public request did not enter Queqiao', product)
if (!product.headers['content-type']?.includes('text/html')) {
  fail('public :8787 is not the Queqiao HTML product', product.headers)
}
if (/DeepSeek Harness|dsh-web-app/i.test(product.text) && product.text.includes('trustedHosts')) {
  fail('public page looks like stock DSH web UI')
}

const listenLines = table.split('\n').filter((line) => line.includes('LISTEN'))
const publicHarness = listenLines.filter((line) => {
  if (line.includes(':8787')) return false
  return /dsh|deepseek/i.test(line) && !/127\.0\.0\.1/.test(line)
})
if (publicHarness.length > 0) {
  fail('internal harness appears on a non-loopback listen', publicHarness)
}

process.stdout.write(
  `${JSON.stringify(
    {
      pass: true,
      spike: 'SP-05',
      queqiaoListen: queqiao,
      publicEnteredQueqiao: true,
      stockHarnessPublicListen: publicHarness,
      topology: 'public HTTP terminates on Queqiao :8787; DSH runs in-process without a public harness port',
    },
    null,
    2,
  )}\n`,
)
