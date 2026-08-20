/**
 * 我把 DSH 全局工具从当前 Agent 视野里拿掉，只留鹊桥四件套。
 * 要改模型可见工具集合时读我。不要在这里注册工具本体。
 */
import { loadPinnedDshRuntime } from '@queqiao/dsh-pinned-runtime'
import { QUEQIAO_M0_WIRE_NAMES } from '@queqiao/queqiao-tools'

const ALLOW = new Set<string>(QUEQIAO_M0_WIRE_NAMES)
const RESERVED = new Set(['run_code'])

export type ToolAgentCtx = {
  tools: {
    schemas: (scope?: object) => Array<{ name: string }>
    restrict: (filter: { deny?: string[]; allow?: string[] }) => unknown
    guard: (fn: (exec: { name: string }) => string | undefined) => unknown
  }
}

export async function visibleToolNames(agentCtx: ToolAgentCtx): Promise<string[]> {
  const { scopeOf } = await loadPinnedDshRuntime()
  const key = scopeOf(agentCtx)
  if (key === undefined) {
    throw new Error('DSH-PRECONDITION-04B FAIL: agent context has no scope key')
  }
  return agentCtx.tools.schemas(key).map((tool) => tool.name)
}

export async function denyAllGlobalToolsThenGuard(agentCtx: ToolAgentCtx): Promise<string[]> {
  const before = agentCtx.tools.schemas().map((tool) => tool.name)
  try {
    agentCtx.tools.restrict({ allow: [] })
  } catch {
    const restrictable = before.filter((name) => !RESERVED.has(name))
    if (restrictable.length > 0) {
      agentCtx.tools.restrict({ deny: restrictable })
    }
  }
  agentCtx.tools.guard((exec) => {
    if (!ALLOW.has(exec.name)) return `tool "${exec.name}" is outside the Queqiao M0 allowlist`
    return undefined
  })
  return before
}

export async function assertExactQueqiaoTools(agentCtx: ToolAgentCtx): Promise<string[]> {
  const names = (await visibleToolNames(agentCtx)).sort()
  const expected = [...QUEQIAO_M0_WIRE_NAMES].sort()
  if (JSON.stringify(names) !== JSON.stringify(expected)) {
    throw new Error(
      `DSH-PRECONDITION-04B FAIL: visible tools [${names.join(', ')}] expected [${expected.join(', ')}]`,
    )
  }
  return names
}
