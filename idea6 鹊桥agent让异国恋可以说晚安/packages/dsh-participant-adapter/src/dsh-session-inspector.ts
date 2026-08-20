/**
 * 我用 `sessionPersistence.list()` 判断某个固定 SessionId 是否已经物化。
 * 要决定 create 还是 resume 时读我。不要靠猜 JSONL 文件路径。
 */
import { loadPinnedDshRuntime } from '@queqiao/dsh-pinned-runtime'

export async function listMaterializedSessionIds(
  hostCtx: { sessionPersistence: { list: () => Promise<Array<{ id: string }>> } },
): Promise<string[]> {
  const headers = await hostCtx.sessionPersistence.list()
  return headers.map((header) => String(header.id))
}

export async function isSessionMaterialized(
  hostCtx: { sessionPersistence: { list: () => Promise<Array<{ id: string }>> } },
  dshSessionId: string,
): Promise<{ materialized: boolean; listedIds: string[] }> {
  const { SessionId } = await loadPinnedDshRuntime()
  const listedIds = await listMaterializedSessionIds(hostCtx)
  const want = String(SessionId(dshSessionId))
  return {
    materialized: listedIds.some((id) => id === want),
    listedIds,
  }
}
