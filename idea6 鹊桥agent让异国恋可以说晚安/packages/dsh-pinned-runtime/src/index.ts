/**
 * 我是 pinned DSH 的唯一运行时入口：用 vendor CLI 的 createRequire 加载 SessionId / createUserMessage / defineTool。
 * 要在鹊桥代码里调用 DSH helper 时读我。不要从仓库根 `import '@deepseek-ai/dsh-*'`，那会变成第二份 DSH。
 */
import { createRequire } from 'node:module'
import { dirname, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const QUEQIAO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const DSH_VENDOR = resolve(QUEQIAO_ROOT, 'vendor/deepseek-harness')
const dshRequire = createRequire(resolve(DSH_VENDOR, 'apps/cli/package.json'))
const VENDOR_MARKER = `${sep}vendor${sep}deepseek-harness${sep}`

function assertPinned(spec: string, resolved: string): void {
  if (!resolved.includes(VENDOR_MARKER)) {
    throw new Error(`pinned DSH resolve escaped vendor tree: ${spec} -> ${resolved}`)
  }
}

export type PinnedDshRuntime = {
  createUserMessage: (input: {
    content: Array<{ type: 'text'; text: string }>
    source: { kind: 'user' }
  }) => unknown
  SessionId: (id: string) => string
  defineTool: (options: Record<string, unknown>) => unknown
  scopeOf: (ctx: unknown) => object | undefined
}

let cached: Promise<PinnedDshRuntime> | undefined

export function queqiaoRoot(): string {
  return QUEQIAO_ROOT
}

export async function loadPinnedDshRuntime(): Promise<PinnedDshRuntime> {
  cached ??= (async () => {
    const llmMessage = dshRequire.resolve('@deepseek-ai/dsh-llm/message')
    const session = dshRequire.resolve('@deepseek-ai/dsh-session')
    const tools = dshRequire.resolve('@deepseek-ai/dsh-tools')
    const scope = resolve(DSH_VENDOR, 'packages/core/scope/src/index.ts')
    assertPinned('@deepseek-ai/dsh-llm/message', llmMessage)
    assertPinned('@deepseek-ai/dsh-session', session)
    assertPinned('@deepseek-ai/dsh-tools', tools)
    assertPinned('@deepseek-ai/dsh-scope', scope)
    const [llmMod, sessionMod, toolsMod, scopeMod] = await Promise.all([
      import(pathToFileURL(llmMessage).href),
      import(pathToFileURL(session).href),
      import(pathToFileURL(tools).href),
      import(pathToFileURL(scope).href),
    ])
    return {
      createUserMessage: llmMod.createUserMessage,
      SessionId: sessionMod.SessionId,
      defineTool: toolsMod.defineTool,
      scopeOf: scopeMod.scopeOf,
    }
  })()
  return cached
}
