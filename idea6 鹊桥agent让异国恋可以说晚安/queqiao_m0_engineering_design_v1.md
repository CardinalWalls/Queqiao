# 鹊桥 M0 Engineering Design / Walking Skeleton Construction Spec

**Document ID:** QQ-M0-ENG-001  
**Version:** v1.0  
**Date:** 2026-08-19  
**Status:** CONSTRUCTION BASELINE  
**DSH Pin:** `99f6f02fecdb7dff40c3fbc9470f5907c29f74ca` (`dsh@0.1.0-rc.7`)  
**Primary audience:** M0 implementation engineer  
**Product acceptance authority:** 产品负责人仅审核第 19 节 Human Acceptance Card 的可体验结果。

---

## 0. Document Contract

这份文档从 **ZERO STATE** 开始。下列任何已有物都不被计入完成度：`/health`、probe、空 plugin、空目录、测试脚手架、旧 Python harness、旧 OpenSpec Proposal、旧 walking-skeleton 声明。开发者不得以它们证明 M0 已经开工或已经存在。

本设计的唯一用途是：让一个不了解此前讨论的开发者，从接近空仓库开始，按照固定目录、固定进程、固定数据模型、固定 DSH 接口、固定 API、固定施工顺序，最终交付一个浏览器可亲自体验的 M0。

本文使用四种状态：

- **FROZEN**：已经冻结，实施者不得重新选型。
- **VERIFIED**：已由当前固定 DSH 源码/官方文档确认。
- **UNKNOWN / BLOCKING**：不允许猜；对应 spike 未通过前，不得越过该施工 Gate。
- **UNKNOWN / NON-BLOCKING**：不阻塞 M0，但必须独立记录，不得暗中假设成立。

如果代码现实与本文冲突，实施者不得自行改架构；必须把冲突记录成 `DSH-PRECONDITION-*` 或 `DESIGN-CONFLICT-*`，提交证据后再更新本基线。

### 0.1 九个必须有确定答案的问题

| 问题 | 本设计固定答案 |
|---|---|
| A. 现在是不是 Zero State？ | **是。** 所有已有空壳、probe、健康检查不计为产品 skeleton。 |
| B. 第一行产品代码写在哪里？ | `packages/dsh-runtime-plugin/src/index.ts`：定义由 DSH profile 加载的 Queqiao runtime plugin；随后第一份业务代码是 `packages/relation-domain/src/model.ts` 与 DB migration。 |
| C. 第一个真正进程是什么？ | 唯一进程 `queqiao-runtime`：Pinned DSH CLI + `--profile queqiao`，同进程持有 HTTP、Domain Services、SQLite、`ctx.agents`。 |
| D. 第一个真实数据落在哪里？ | `.runtime/queqiao/queqiao.sqlite3`，由 `001_initial.sql` 创建；不是 JSON fixture，不是 DSH Session。 |
| E. 第一条 DSH Agent 怎样产生？ | `ParticipantAgentRuntime.runTurn()` 判断该固定 SessionId 尚未物化后，唯一通过 `bindOnClaim()` 调 `ctx.agents.create({sessionId,...,setup})`；`sessionId` 已先写入 `agent_bindings`。 |
| F. 第一个 Agent action 怎样改变产品状态？ | 真 DSH loop 调用 scoped `working_stack.create` 或 `participant.update_state` tool；tool 调 Domain Service；同一 SQLite transaction 写业务表 + `semantic_events`。 |
| G. 刷新/重启怎样恢复？ | 浏览器刷新从 `/api/bootstrap` 读 Domain DB；下一轮 Agent 由 `agent_bindings.dsh_session_id` 调 `ctx.agents.resume()`，DSH 从自己的 session persistence 恢复执行历史。 |
| H. EAZO 将来从哪里接？ | 只接第 9 节定义的 Queqiao Gateway HTTP contract；不接 DSH、不读 SQLite、不携带 Participant Package。 |
| I. 最终打开哪个 URL？ | `http://127.0.0.1:8787/`。 |

---

# 1. Scope & Frozen Baseline

## 1.1 M0 In Scope

M0 必须完成以下工程事实：

1. 一个共享 DSH Host 可以作为鹊桥产品服务器的一部分启动。
2. 浏览器只访问 Queqiao-owned HTTP surface。
3. A 从零完成 onboarding 后，存在真实 `User + Relation + Participant A + ParticipantPackage A + ParticipantSlot B`。
4. B 在 claim 前只存在 `INVITED_UNCLAIMED` slot，没有 Participant B、没有 Agent B、没有 DSH Session B。
5. A 可以触发真实 DSH Agent turn；LLM 输出不是静态字符串或 fake response。
6. A 的 DSH Agent 能调用至少一个真实 Queqiao scoped tool，并让 SQLite 中的 Domain 状态发生可验证变化。
7. 每个 Agent turn 结束后必须 dispose；浏览器刷新与 server restart 后 Domain state 保留，后续 Agent 通过同一 DSH Session resume。
8. WorkingStack 属于 Queqiao Domain，默认只对 owner runtime 可见。
9. Native Renderer 只消费 Gateway contract；该 contract 同时被定义为未来 EAZO Renderer 的唯一接入点。
10. Golden Scenario GS-01 的每个 GIVEN/WHEN/THEN/MUST NOT 都有可追溯实现与证据。

## 1.2 Explicitly Out of Scope for M0

- Hermes / external Personal Agent 实际接入。
- Personal Secret 存储与 private A2A mediation。
- B 真正 claim 后的完整双人体验（在 M0 只需证明 slot 不产生 B Agent；完整 B claim 属于后续 milestone）。
- Heartbeat scheduler / queue / push notification。
- EAZO renderer 实现。
- Relationship Replay UI。
- Artifact 上传/播放的完整产品体验；表和 contract 预留，但 M0 不以 Artifact 为验收前提。
- Production-grade OAuth、email verification、多设备 account recovery。
- 多机部署、容器编排、分布式锁。

## 1.3 Frozen Baseline IDs

| ID | 冻结结论 |
|---|---|
| FB-01 | 一个共享 DSH Host。 |
| FB-02 | Participant 长期存在；Live DSH Agent 按需 create/resume/dispose。 |
| FB-03 | Participant Package 是鹊桥自己的长期状态。 |
| FB-04 | DSH Session 是 Agent execution/conversation history，不是 Queqiao Domain DB。 |
| FB-05 | A/B 是两个独立顶层 Participant Agent，不是 subagent。 |
| FB-06 | B 未 claim 前只有 `INVITED_UNCLAIMED` slot，不创建 B Agent。 |
| FB-07 | Artifact / Relation / SemanticEvent / HeartbeatTask / WorkingStack 属于 Queqiao Domain。 |
| FB-08 | WorkingStack 可交给 Queqiao Runtime 工作，但默认不向 partner 公开。 |
| FB-09 | Personal Secret 未来留在外部 Personal Agent；M0 不实现 Hermes。 |
| FB-10 | Web/Renderer 只能通过 Queqiao-owned API/Gateway 接 Agent，不直接依赖 DSH UI/API。 |
| FB-11 | EAZO 是未来/可替换 Renderer；Domain 或 Agent architecture 不建在 EAZO 内部。 |
| FB-12 | M0 最终必须是真 DSH Agent loop；不能用 fake agent response 冒充。 |
| FB-13 | 产品审核只审核可体验结果，但工程设计必须完整。 |

## 1.4 Hard Engineering Decisions Added by This Spec

这些是为了消除实施分叉而固定的施工决定，不改变 FB-01~FB-13：

| ID | 决定 |
|---|---|
| ED-01 | M0 **只有一个 Node/OS process**：`queqiao-runtime`。Relation Runtime 与 DSH Host 同进程。 |
| ED-02 | HTTP server 使用 Fastify，监听 `127.0.0.1:8787`；不启动 stock DSH Web bundle。 |
| ED-03 | Domain DB 使用 SQLite + WAL，路径 `.runtime/queqiao/queqiao.sqlite3`。 |
| ED-04 | DSH Session persistence 使用 DSH 自己的 JSONL backend，根目录 `.runtime/dsh-home/sessions/`。 |
| ED-05 | DSH 固定到 commit `99f6f02...f74ca`；升级必须单独改 baseline。 |
| ED-06 | Node 固定 22.20.x（满足 DSH `^22.19.0`）；pnpm 固定 11.7.0。 |
| ED-07 | DSH source 作为 git submodule 位于 `vendor/deepseek-harness/`；不修改 vendor 源码。 |
| ED-08 | Queqiao 通过 DSH out-of-tree profile/plugin 接入；不得 fork DSH 来塞业务代码。 |
| ED-09 | 一个 Participant 只绑定一个顶层 DSH Session；`dsh_session_id` 在首次 create 前写入 Domain DB。 |
| ED-10 | Agent live handle 只保存在内存；Domain DB 永远不存“live=true”作为事实。 |
| ED-11 | M0 固定为 **one HTTP agent turn = one live AgentHandle**：create/resume -> turn -> `whenIdle()` -> project -> `dispose()` -> 才返回 HTTP success。请求之间没有 idle live Agent。 |
| ED-12 | M0 Agent 对模型可见的工具仅为 Queqiao allowlist；bash/fs/web/subagent 等 DSH 通用工具全部对该 Agent 隐藏。 |
| ED-13 | M0 acceptance 使用真实 DeepSeek provider；architecture spike 允许 mock LLM。 |
| ED-14 | Browser auth 使用 Queqiao HttpOnly cookie session；Browser 永远不知道 DSH Session ID。 |
| ED-15 | Native frontend 与未来 EAZO 共用同一 `/api/*` contract。 |

---

# 2. Deployment Architecture

## 2.1 Physical Deployment: Exactly One Owned Process

```text
OS / developer machine

Browser
  |  HTTP 127.0.0.1:8787
  v
+------------------------------------------------------------------+
| process: queqiao-runtime (ONE Node process)                       |
| command: pinned DSH CLI --profile queqiao                         |
|                                                                  |
| Cordis / DSH Host Context                                        |
|   |                                                              |
|   +-- @queqiao/runtime-plugin                                    |
|   |     +-- Fastify HTTP Server :8787                            |
|   |     +-- Auth / Gateway routes                                |
|   |     +-- Queqiao Application Services                         |
|   |     +-- Queqiao Domain Repositories                          |
|   |     +-- SQLite connection                                    |
|   |     +-- ParticipantAgentRuntime                              |
|   |                                                              |
|   +-- ctx.agents                                                 |
|   |     +-- Live Agent A (on demand)                             |
|   |     +-- Live Agent B (only after B claim, not in M0 GS-01)   |
|   |                                                              |
|   +-- DSH Agent Loop / Tools / System Prompt / LLM runtime       |
|   +-- DSH JSONL Session Persistence                              |
+-----------------------------+------------------------------------+
                              |
                              | HTTPS provider call
                              v
                     DeepSeek LLM Provider

Durable filesystem owned by the same deployment:
  .runtime/queqiao/queqiao.sqlite3        <- Queqiao Domain truth
  .runtime/dsh-home/sessions/...          <- DSH execution history
  .runtime/artifacts/...                  <- Artifact bytes (reserved M0)
```

## 2.2 Process Inventory

| Process | Lifecycle | Listen | Started by | Owns | Persists after shutdown? |
|---|---|---|---|---|---|
| `queqiao-runtime` | long-lived while product runs | `127.0.0.1:8787` | `scripts/dev.mjs` or `scripts/start.mjs` | HTTP, domain services, SQLite handle, DSH host, live agent handles | No process state survives; DB and DSH files survive |
| Browser | user lifecycle | n/a | user | UI state only | Only cookie/local navigation state |
| DeepSeek provider | external service | external HTTPS | not started by project | model inference | provider concern |

No second Queqiao API process exists in M0. No DSH Web process exists. No worker process exists. No scheduler process exists.

## 2.3 Ownership and Import Rules

```text
apps/queqiao-web
    imports -> packages/gateway-contract only
    MUST NOT import -> DSH, DB, relation-domain repository implementations

packages/dsh-runtime-plugin
    imports -> application, persistence-sqlite, participant-agent, gateway-server
    DSH types -> type-only relative import from pinned vendor source
    MUST NOT runtime-import -> @deepseek-ai/* from Queqiao root resolution
    owns -> hostCtx access and HTTP server boot

packages/application
    imports -> relation-domain + ports
    MUST NOT import -> DSH concrete adapter

packages/relation-domain
    imports -> nothing from DSH / Fastify / SQLite / EAZO

packages/persistence-sqlite
    implements -> relation-domain/application repository ports
    may import -> SQLite library

packages/participant-agent
    defines -> ParticipantAgentPort and runtime policies
    MUST NOT expose DSH types to application layer

packages/dsh-pinned-runtime
    runtime-resolves -> exact DSH helper modules from pinned vendor CLI installation only
    MUST NOT expose -> DSH types through Domain/Application ports

packages/dsh-participant-adapter
    implements -> ParticipantAgentPort using ctx.agents
    imports -> @queqiao/dsh-pinned-runtime
    DSH types -> type-only relative import from pinned vendor source
    MUST NOT runtime-import -> @deepseek-ai/* through Queqiao root node_modules

packages/participant-agent-preset + packages/queqiao-tools
    may depend -> @queqiao/dsh-pinned-runtime
    DSH types -> type-only relative import from pinned vendor source

packages/gateway-contract
    contains -> renderer-safe request/response schemas only
    MUST NOT contain -> DSH SessionId, AgentHandle, tool registry types
```

## 2.4 First Process Entrypoint — Exact Plugin Shape

第一行真正的产品 runtime code 写在 `packages/dsh-runtime-plugin/src/index.ts`。该文件不自己创建第二个 Node server process；它由 pinned DSH profile 在 host process 内加载。实现骨架固定为：

```ts
import type { Context } from '../../../vendor/deepseek-harness/vendor/cordis/src/index.ts'
import { openDatabase, migrate } from '@queqiao/persistence-sqlite'
import { buildDomainContainer } from '@queqiao/application'
import { buildGatewayServer } from '@queqiao/gateway-server'
import { DshParticipantAgentAdapter } from '@queqiao/dsh-participant-adapter'

export const name = '@queqiao/dsh-runtime-plugin'
export const inject = [
  'agents',
  'sessionPersistence',
  'agentPresets',
  'tools',
  'systemPrompt',
]

export interface Config {
  host: string
  port: number
  dbPath: string
  webDist: string
}

export async function apply(hostCtx: Context, config: Config) {
  const db = openDatabase(config.dbPath)
  migrate(db)

  const participantAgent = new DshParticipantAgentAdapter(hostCtx, db)
  const app = buildDomainContainer({ db, participantAgent })
  const http = await buildGatewayServer({ app, webDist: config.webDist })

  await http.listen({ host: config.host, port: config.port })

  hostCtx.effect(() => async () => {
    await http.close()
    db.close()
  })
}
```

如果 Cordis 当前 pinned runtime 对 async disposer 的精确形态不同，实施者只能做一个 **compile-time DSH-PRECONDITION** 来调整 disposer 语法；不得改变“一进程、DSH host owns Queqiao plugin、Fastify in same process”这一 deployment decision。

## 2.5 Cross-Process vs In-Process Interfaces

**Cross process:**

- Browser -> `127.0.0.1:8787` via HTTP JSON and static assets.
- Queqiao Runtime -> DeepSeek provider via DSH LLM adapter HTTPS.
- Future EAZO -> Queqiao public Gateway via HTTPS.

**In process only:**

- HTTP route -> application service.
- application service -> repository.
- application service -> `ParticipantAgentPort`.
- `DshParticipantAgentAdapter` -> `ctx.agents`.
- scoped tool -> Domain Service -> SQLite.

`ctx.agents`, DSH Session IDs, AgentHandle, DSH tools registry and systemPrompt registry never cross the HTTP boundary.

## 2.6 Restart Semantics

After process shutdown/restart:

**survives:**
- users, relation, participant, slot, packages, WorkingStack, invite, SemanticEvent, AgentBinding, DSHSessionReference in SQLite;
- DSH Session event logs under `.runtime/dsh-home/sessions`;
- Artifact bytes under `.runtime/artifacts`.

**does not survive:**
- Fastify sockets;
- in-memory AgentHandle map;
- DB connection object;
- current HTTP request;
- live LLM stream.

Restart does not recreate agents eagerly. First later Agent request calls `resume()` from stored binding.

---

# 3. Repository Structure

M0 完成时仓库必须至少具有以下结构。`vendor/deepseek-harness` 是固定 commit 的只读 submodule。

```text
queqiao/
├── package.json                  # root scripts + workspace dev deps
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── vitest.config.ts
├── .gitmodules
├── .env.example
├── .gitignore
├── README.md
│
├── apps/
│   └── queqiao-web/
│       ├── package.json
│       ├── tsconfig.json
│       ├── index.html
│       ├── vite.config.ts
│       └── src/
│           ├── main.tsx
│           ├── app.tsx
│           ├── api/client.ts             # NativeRendererClient implements RendererPort
│           ├── routes/OnboardingPage.tsx
│           ├── routes/HomePage.tsx
│           ├── routes/InvitePage.tsx
│           └── components/AgentConversation.tsx
│
├── packages/
│   ├── gateway-contract/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── renderer-port.ts
│   │       ├── onboarding.ts
│   │       ├── bootstrap.ts
│   │       ├── agent-message.ts
│   │       └── invite.ts
│   │
│   ├── relation-domain/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── model.ts
│   │       ├── enums.ts
│   │       ├── events.ts
│   │       ├── errors.ts
│   │       └── ports.ts
│   │
│   ├── application/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── onboarding-service.ts
│   │       ├── bootstrap-service.ts
│   │       ├── agent-message-service.ts
│   │       ├── invite-service.ts
│   │       └── domain-container.ts
│   │
│   ├── persistence-sqlite/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── database.ts
│   │       ├── migrate.ts
│   │       ├── transaction.ts
│   │       └── repositories/
│   │           ├── user-repository.ts
│   │           ├── relation-repository.ts
│   │           ├── participant-repository.ts
│   │           ├── package-repository.ts
│   │           ├── working-stack-repository.ts
│   │           ├── event-repository.ts
│   │           ├── agent-binding-repository.ts
│   │           ├── agent-request-repository.ts
│   │           ├── idempotency-repository.ts
│   │           └── invite-repository.ts
│   │
│   ├── participant-agent/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── participant-agent-port.ts
│   │       ├── participant-runtime-snapshot.ts
│   │       └── policies.ts
│   │
│   ├── dsh-pinned-runtime/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       └── index.ts                    # createRequire from pinned DSH CLI; runtime helper resolver
│   │
│   ├── dsh-participant-adapter/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── dsh-participant-agent-adapter.ts
│   │       ├── participant-agent-runtime.ts
│   │       ├── bind-on-claim.ts
│   │       ├── setup-participant-agent.ts
│   │       ├── response-projector.ts
│   │       └── dsh-session-inspector.ts
│   │
│   ├── participant-agent-preset/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── prompt-sections.ts
│   │       ├── tool-restrictions.ts
│   │       └── index.ts
│   │
│   ├── queqiao-tools/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── working-stack-create.ts
│   │       ├── working-stack-list.ts
│   │       ├── participant-update-state.ts
│   │       ├── invite-create.ts
│   │       └── register-scoped-tools.ts
│   │
│   ├── gateway-server/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── server.ts
│   │       ├── auth.ts
│   │       ├── errors.ts
│   │       ├── static-web.ts
│   │       └── routes/
│   │           ├── onboarding.ts
│   │           ├── bootstrap.ts
│   │           ├── agent-messages.ts
│   │           ├── invites.ts
│   │           └── invite-entry.ts
│   │
│   └── dsh-runtime-plugin/
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           └── index.ts
│
├── config/
│   └── dsh/
│       ├── profile.package.template.json
│       ├── profile.patch.template.yml
│       └── agent-presets/
│           └── queqiao-participant/
│               ├── agent.cordis.template.yml
│               └── preset.yml
│
├── db/
│   └── migrations/
│       └── 001_initial.sql
│
├── scripts/
│   ├── bootstrap.mjs
│   ├── bootstrap-dsh-profile.mjs
│   ├── dev.mjs
│   ├── start.mjs
│   ├── restart.mjs
│   ├── reset.mjs
│   ├── inspect-state.mjs
│   ├── inspect-dsh-session.mjs
│   └── evidence-m0.mjs
│
├── tests/
│   ├── architecture/
│   │   ├── package-boundaries.spec.ts
│   │   ├── dsh-profile-load.spec.ts
│   │   ├── dsh-create-resume.spec.ts
│   │   ├── dsh-session-materialization.spec.ts
│   │   ├── scoped-package-canary.spec.ts
│   │   ├── dsh-tool-loop.spec.ts
│   │   └── restart-resume.spec.ts
│   ├── contract/
│   │   ├── gateway-contract.spec.ts
│   │   └── eazo-renderer-contract.spec.ts
│   └── golden/
│       └── gs01.spec.ts
│
├── fixtures/
│   └── golden/
│       ├── gs01.json
│       ├── canary-a.json
│       └── canary-b.json
│
├── evidence/
│   └── .gitkeep
│
├── .runtime/                    # gitignored; never source-controlled
│   ├── queqiao/
│   │   └── queqiao.sqlite3
│   ├── dsh-home/
│   │   ├── profiles/queqiao/...
│   │   ├── queqiao-agent-presets/queqiao-participant/agent.cordis.yml
│   │   └── sessions/...
│   └── artifacts/
│
└── vendor/
    └── deepseek-harness/        # git submodule, exact pinned commit
```

Every `apps/*` and `packages/*` directory shown above **must** contain its listed `package.json` and `tsconfig.json`; they are not optional scaffolding. Internal package dependencies use the root pnpm workspace, all packages are `private: true`, ESM (`"type":"module"`), and export only their `src/index.ts`/built equivalent public surface. `relation-domain` and `gateway-contract` may not declare any DSH package dependency. In M0, **no Queqiao workspace package may declare a normal/runtime `@deepseek-ai/dsh-*` dependency at all**; DSH-facing packages may only use pinned-source type-only imports plus the internal `dsh-pinned-runtime` resolver package. This is enforced by `tests/architecture/package-boundaries.spec.ts` and root dependency-graph lint.

The root `package.json` is the only command surface used by the developer: it defines `bootstrap`, `dev`, `start`, `restart`, `reset`, `inspect:state`, `inspect:dsh`, `evidence:m0`, `test`, and `typecheck`. No package-local command is required to operate M0.

## 3.1 Key File Responsibilities

| File | Single responsibility |
|---|---|
| `packages/dsh-runtime-plugin/src/index.ts` | DSH/Cordis entrypoint；取得 host `ctx`，构建 DomainContainer，启动/关闭 Queqiao HTTP server。 |
| `config/dsh/profile.patch.template.yml` | 只描述 DSH host composition：加载 agent-presets + Queqiao runtime plugin；不放用户数据。 |
| `config/dsh/agent-presets/.../agent.cordis.template.yml` | 稳定 Participant Agent composition 模板；bootstrap 只替换绝对路径占位符，生成 runtime `agent.cordis.yml`。 |
| `db/migrations/001_initial.sql` | M0 authoritative Domain schema。 |
| `participant-agent-runtime.ts` | per-participant single-flight/mutex；每个 Agent turn 的 create-or-resume / dispose 生命周期。 |
| `packages/dsh-pinned-runtime/src/index.ts` | 从 pinned `vendor/deepseek-harness/apps/cli/package.json` 建立 `createRequire()`，只解析该 submodule 安装出的 `@deepseek-ai/dsh-llm/message`、`@deepseek-ai/dsh-session`、`@deepseek-ai/dsh-tools` runtime helper；禁止从 Queqiao 根 `node_modules` 解析 DSH runtime。 |
| `bind-on-claim.ts` | claim 后第一次需要 Agent 时唯一允许走的 binding creation path。 |
| `setup-participant-agent.ts` | mount preset，注入 participant scoped prompt/tools/runtime snapshot。 |
| `register-scoped-tools.ts` | 只向该 Agent 注册 Queqiao tools；不全局注册 participant-bound executor。 |
| `server.ts` | Fastify server construction；routes 只调 application services。 |
| `gateway-contract/*` | Native/EAZO 共用 renderer contract。 |
| `scripts/evidence-m0.mjs` | 自动执行 GS-01 并保存 DB/DSH/API 证据。 |


## 3.2 Exact M0 Dependency Pins

除 DSH 外，M0 根 workspace 的直接第三方依赖固定如下；`package.json` 必须使用**精确版本**，不得使用 `^` / `~`，`pnpm-lock.yaml` 必须提交。开发者不得自行替换框架或 SQLite driver。

| Package | Exact version | Used by |
|---|---:|---|
| `fastify` | `5.11.3` | Queqiao HTTP server |
| `@fastify/static` | `10.1.3` | acceptance topology static frontend |
| `@fastify/cookie` | `11.1.2` | native M0 session cookie |
| `better-sqlite3` | `13.0.3` | authoritative Queqiao SQLite |
| `zod` | `4.4.3` | gateway/domain boundary validation |
| `react` | `19.2.8` | native renderer |
| `react-dom` | `19.2.8` | native renderer |
| `vite` | `8.2.1` | frontend build/dev helper only |
| `@vitejs/plugin-react` | `6.0.5` | frontend build |
| `typescript` | `6.0.3` | workspace typecheck; stays below DSH `<7` peer ceiling |
| `tsx` | `4.22.4` | Queqiao development/build scripts |
| `vitest` | `4.1.10` | architecture/contract/golden tests |
| `@types/react` | `19.2.18` | typecheck |
| `@types/react-dom` | `19.2.4` | typecheck |
| `@types/node` | `22.13.14` | Node 22 typecheck |

**DSH dependency rule:** the Queqiao root workspace declares **zero** normal/runtime dependency on `@deepseek-ai/dsh-*` or `@deepseek-ai/cordis`. The only DSH implementation is `vendor/deepseek-harness` at the pinned git commit. Queqiao code that needs DSH types uses type-only imports to that pinned source tree; code that needs runtime helpers depends on the internal `@queqiao/dsh-pinned-runtime` package, which resolves them from the pinned DSH CLI installation. This prevents a second semver-resolved DSH graph from entering the process.

`BUILD-PRECONDITION-01`: `better-sqlite3@13.0.3` must install and execute on the target M0 machine. **UNKNOWN → BLOCKING WS-01** until first clean install evidence exists. PASS = `SELECT sqlite_version()` succeeds from the exact pinned package. Failure does **not** authorize the developer to choose another driver; it requires a baseline revision.

---

# 4. Runtime Boot

## 4.1 Prerequisites

固定环境：

```text
Node.js: 22.20.x
pnpm: 11.7.0
Git: supports submodules
OS: macOS/Linux for M0
```

DSH 固定源码要求 Node `^22.19.0 || >=24.0.0`，其根项目固定 `pnpm@11.7.0`。本项目选择 Node 22.20.x 以减少变量。

## 4.2 Clone and Install

从项目根目录：

```bash
git clone <QUEQIAO_REPO_URL> queqiao
cd queqiao
git submodule update --init --recursive
corepack enable
corepack prepare pnpm@11.7.0 --activate

# Build the one pinned DSH dependency tree first.
pnpm --dir vendor/deepseek-harness install --frozen-lockfile
pnpm --dir vendor/deepseek-harness build:lib

# Then install Queqiao's own non-DSH workspace dependencies.
pnpm install --frozen-lockfile
```

`vendor/deepseek-harness` 必须验证：

```bash
git -C vendor/deepseek-harness rev-parse HEAD
# 必须等于：
# 99f6f02fecdb7dff40c3fbc9470f5907c29f74ca
```

不相等则启动脚本直接退出，不允许“先跑起来再说”。

随后 `scripts/bootstrap.mjs` 还必须执行 module-resolution invariant：从 `vendor/deepseek-harness/apps/cli/package.json` 创建 `createRequire()`，并断言 `@deepseek-ai/dsh-llm/message`、`@deepseek-ai/dsh-session`、`@deepseek-ai/dsh-tools` 都解析到 `<ABS_REPO>/vendor/deepseek-harness/` 内。任一解析到 Queqiao 根 `node_modules` 或外部全局目录，bootstrap 直接失败。

## 4.3 Environment Variables

`.env.example` 固定：

```dotenv
QUEQIAO_HOST=127.0.0.1
QUEQIAO_PORT=8787
QUEQIAO_DB_PATH=.runtime/queqiao/queqiao.sqlite3
QUEQIAO_ARTIFACT_ROOT=.runtime/artifacts
QUEQIAO_COOKIE_NAME=qq_session
QUEQIAO_SESSION_TTL_SECONDS=604800
QUEQIAO_SESSION_SIGNING_KEY=<32+ random bytes>

DSH_HOME=.runtime/dsh-home
DEEPSEEK_API_KEY=
DSH_TELEMETRY_DISABLED=1

QUEQIAO_LLM_PROVIDER=deepseek-official
QUEQIAO_LLM_MODEL=deepseek-v4-flash
```

M0 acceptance 中 `DEEPSEEK_API_KEY` 必须是真实可用 credential。日志不得打印它。

## 4.4 Database Initialization

`scripts/bootstrap.mjs` 执行：

1. 验证 DSH commit。
2. 创建 `.runtime/queqiao`、`.runtime/dsh-home`、`.runtime/artifacts`。
3. 打开 SQLite。
4. `PRAGMA foreign_keys=ON;`
5. `PRAGMA journal_mode=WAL;`
6. 执行 `db/migrations/001_initial.sql`。
7. 执行 `bootstrap-dsh-profile.mjs`。
8. 构建 `apps/queqiao-web` 到 `apps/queqiao-web/dist`。
9. 构建 project packages。

## 4.5 DSH Profile Materialization

`bootstrap-dsh-profile.mjs` **不是启动脚本**；它生成 DSH profile 运行材料。

目标：

```text
.runtime/dsh-home/
  profiles/queqiao/
    package.json
    cordis.patch.yml
  queqiao-agent-presets/
    queqiao-participant/
      agent.cordis.yml
      preset.yml
  sessions/...
```

生成的 `package.json` 必须：

```json
{
  "name": "dsh-profile-queqiao",
  "private": true,
  "dependencies": {},
  "dsh": {
    "profile": {
      "bundles": ["@deepseek-ai/dsh-base"]
    }
  }
}
```

关键规则：只叠 `dsh-base`，**不得**加入 `dsh-web-app`。

`cordis.patch.yml` 插入：

```yaml
- insert:
    - id: agent-presets
      name: '<ABS_REPO>/vendor/deepseek-harness/packages/preset/agent-presets/src/index.ts'
      config:
        default: queqiao-participant
        roots:
          - path: '<ABS_REPO>/.runtime/dsh-home/queqiao-agent-presets'
            trust: system
        includeUserRoot: false

    - id: queqiao-runtime
      name: '<ABS_REPO>/packages/dsh-runtime-plugin/src/index.ts'
      config:
        host: '127.0.0.1'
        port: 8787
        dbPath: '<ABS_REPO>/.runtime/queqiao/queqiao.sqlite3'
        webDist: '<ABS_REPO>/apps/queqiao-web/dist'
```

`bootstrap-dsh-profile.mjs` 必须把 `<ABS_REPO>` 物化成真实绝对路径。M0 从源码运行：agent-presets plugin 直接加载 **pinned DSH submodule 内的源码**；Queqiao runtime plugin 也通过绝对 `.ts` path 加载。脚本同时复制 `config/dsh/agent-presets/queqiao-participant/` 到 `.runtime/dsh-home/queqiao-agent-presets/queqiao-participant/`，并把 `agent.cordis.template.yml` 物化成 `agent.cordis.yml`。生成文件中的 policy plugin 必须是绝对路径 `<ABS_REPO>/packages/participant-agent-preset/src/index.ts`。Profile 本身不从 npm 安装任何 DSH 包，因此不存在第二份 DSH dependency graph。

生成的 `.runtime/dsh-home/queqiao-agent-presets/queqiao-participant/agent.cordis.yml` 固定为：

```yaml
- id: queqiao-participant-policy
  name: '<ABS_REPO>/packages/participant-agent-preset/src/index.ts'
```

`preset.yml` 只保存显示 metadata，不参与用户数据或权限决策。


Profile `dependencies` 为空，**不执行 profile-level `pnpm add/install` 来获取 DSH package**。`dsh-base` 由 pinned DSH CLI 的 profile/bundle resolution 提供；agent-presets 通过上面的绝对 pinned source path 提供。`DSH-PRECONDITION-03` 必须用真实启动证明这条 resolution path 成立。

## 4.6 Server Start

`scripts/start.mjs` 做且只做：

1. 读取 `.env`。
2. 检查 DSH pin。
3. 检查 SQLite migration version。
4. 检查 profile 已物化。
5. `cwd` 切到 `vendor/deepseek-harness`。
6. 设置绝对 `DSH_HOME=<repo>/.runtime/dsh-home`。
7. exec：

```bash
node --import tsx/esm apps/cli/src/bin.ts --profile queqiao
```

DSH CLI 载入 `dsh-base`，再载入 profile patch；`@queqiao/dsh-runtime-plugin` 的 `apply(hostCtx)` 在同一 Node process 中获得真实 `hostCtx`。

## 4.7 Frontend Start

**M0 最终运行时不启动第二个 frontend process。**

- `pnpm dev`：Vite 可以作为开发辅助进程，仅用于 HMR；其 `/api` proxy 到 `8787`。这不是 M0 acceptance topology。
- `pnpm start` / acceptance：Fastify 从 `apps/queqiao-web/dist` 直接提供静态文件，仍只有一个 Node process。

## 4.8 Final URL

```text
http://127.0.0.1:8787/
```

不得要求用户访问 DSH 3080、DSH UI、SQLite viewer 或第二个端口来完成 M0。

## 4.9 Operational Commands

```bash
pnpm bootstrap       # install-independent runtime materialization + migrations + builds
pnpm dev             # dev HMR; DSH/Queqiao host on :8787 + optional Vite helper
pnpm start           # acceptance topology: one queqiao-runtime process
pnpm reset           # stop, delete .runtime, rerun migrations/profile materialization
pnpm restart         # graceful SIGTERM -> start; MUST preserve .runtime
pnpm inspect:state   # read Queqiao DB into human-readable JSON
pnpm inspect:dsh -- <participant-id>  # locate/read corresponding DSH session via its persistence API/script
pnpm evidence:m0     # run machine evidence capture
```

`reset` 删除 Domain DB 与 DSH sessions；`restart` 绝不能删除它们。

---

# 5. Domain / Data Model

## 5.1 Persistence Authority Rule

```text
Queqiao SQLite
= authoritative product/domain state

DSH Session Log
= authoritative Agent execution/conversation history

Browser state
= cache/view only

LLM prompt
= derived projection only
```

任何业务读取都不得从 DSH transcript 推断“Participant 当前时区/slot 是否已 claim/WorkingStack 是否共享”。这些字段必须从 Queqiao DB 读。

## 5.2 Common Storage Conventions

- IDs：UUID v4 text，应用层用 `crypto.randomUUID()`；DSH session id 例外见 5.11。
- 时间：INTEGER Unix epoch milliseconds UTC。
- JSON：TEXT，写前通过 application schema validation；DB 不接收任意 unserialized object。
- optimistic concurrency：可变 aggregate 使用 `version INTEGER NOT NULL DEFAULT 1`。
- 所有外键启用。
- 删除策略 M0：无硬删除 endpoint；测试 `reset` 直接删除整个 runtime DB。

### 5.2.1 `schema_migrations`

```sql
CREATE TABLE schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  applied_at INTEGER NOT NULL
);
```

`migrate.ts` 在同一 SQLite connection 上先创建该表，再按文件名前缀顺序执行 migration。`001_initial.sql` 的成功提交与 `schema_migrations(version=1,name='001_initial')` 插入必须处于同一 transaction；任一 SQL 失败则整份 migration rollback，server 不 listen。`scripts/start.mjs` 只接受 migration version = source tree 当前最大版本；不允许运行一个落后 schema 的进程。

## 5.3 `users`

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

- Owner：Queqiao Domain。
- Visibility：self；partner 只能通过授权 projection 看到 display name。
- Created by：`TX-ONBOARD-A`。
- Modified by：M0 不提供修改 display_name route。

## 5.4 `web_sessions`

```sql
CREATE TABLE web_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL
);
```

- Native M0 cookie 的 raw value 是 `web_session_id + HMAC` 的可重建签名值（见 5.17）；DB 只存 SHA-256 hash。
- HttpOnly；SameSite=Lax；Path=/。未来跨 origin Renderer 不复用该 cookie carrier，改走 9.1 冻结的 `ViewerCredential` bearer carrier。
- 本地 HTTP M0 `Secure=false`；部署 HTTPS 时必须 `Secure=true`。

## 5.5 `relations`

```sql
CREATE TABLE relations (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK(status IN ('INVITING','ACTIVE','ARCHIVED')),
  created_by_user_id TEXT NOT NULL REFERENCES users(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);
```

M0 创建为 `INVITING`。只有 B claim 后才可转 `ACTIVE`；M0 GS-01 不执行此 transition。

## 5.6 `participants`

```sql
CREATE TABLE participants (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  ordinal INTEGER NOT NULL CHECK(ordinal IN (1,2)),
  status TEXT NOT NULL CHECK(status IN ('CLAIMED','DISABLED')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE(relation_id, ordinal),
  UNIQUE(relation_id, user_id)
);
```

A onboarding 创建 `ordinal=1, status=CLAIMED`。不存在 `UNCLAIMED participant`；未认领者属于 slot 表。

## 5.7 `participant_slots`

```sql
CREATE TABLE participant_slots (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  ordinal INTEGER NOT NULL CHECK(ordinal IN (2)),
  state TEXT NOT NULL CHECK(state IN ('INVITED_UNCLAIMED','CLAIMED','REVOKED')),
  invited_by_participant_id TEXT NOT NULL REFERENCES participants(id),
  claimed_participant_id TEXT REFERENCES participants(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  UNIQUE(relation_id, ordinal)
);
```

Invariants：

- `INVITED_UNCLAIMED => claimed_participant_id IS NULL`
- `CLAIMED => claimed_participant_id IS NOT NULL`
- B Agent creation requires slot state `CLAIMED` and real Participant B。

## 5.8 `participant_packages`

```sql
CREATE TABLE participant_packages (
  participant_id TEXT PRIMARY KEY REFERENCES participants(id),
  schema_version INTEGER NOT NULL,
  city TEXT NOT NULL,
  timezone TEXT NOT NULL,
  current_state_json TEXT NOT NULL,
  recent_event_json TEXT NOT NULL,
  partner_hypothesis_json TEXT NOT NULL,
  relationship_context_json TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

M0 exact JSON schema：

```ts
current_state = {
  label: string,                 // e.g. "tired"
  note?: string,
  selfReportedAt: number
}

recent_event = {
  summary: string,
  happenedAt?: number,
  place?: string,
  whyItMatters?: string,
  desiredResponse?: string
}

partner_hypothesis = {
  summary: string,
  confidence: 'low'|'medium'|'high',
  source: 'USER_HYPOTHESIS'
}

relationship_context = {
  partnerCity?: string,
  currentIntent: string
}
```

Authority：Participant owner via Queqiao Domain。Partner 不自动可读。`ParticipantRuntimeSnapshot` 是每次 agent setup 时从该表派生的 immutable projection，不是另一份持久化。

## 5.9 `working_stack_items`

```sql
CREATE TABLE working_stack_items (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id),
  content TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('ACTIVE','ARCHIVED','SHARED')),
  visibility TEXT NOT NULL CHECK(visibility IN ('OWNER_RUNTIME_ONLY','PARTNER_SHARED')),
  share_approved_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_stack_owner ON working_stack_items(participant_id, state);
```

Default：`ACTIVE + OWNER_RUNTIME_ONLY + share_approved_at NULL`。

授权规则：
- owner HTTP session / owner Agent scoped tool：read/write。
- partner：zero read access unless `visibility=PARTNER_SHARED` **and** `share_approved_at IS NOT NULL`。
- M0 没有“自动 share”工具。

## 5.10 `artifacts`

```sql
CREATE TABLE artifacts (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  owner_participant_id TEXT NOT NULL REFERENCES participants(id),
  kind TEXT NOT NULL CHECK(kind IN ('TEXT','AUDIO','IMAGE','LINK')),
  storage_ref TEXT NOT NULL,
  mime_type TEXT,
  visibility TEXT NOT NULL CHECK(visibility IN ('OWNER_ONLY','RELATION_APPROVED')),
  approved_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

M0 预留 schema；不要求 UI 上传。

## 5.11 `agent_bindings`

```sql
CREATE TABLE agent_bindings (
  participant_id TEXT PRIMARY KEY REFERENCES participants(id),
  dsh_session_id TEXT NOT NULL UNIQUE,
  preset_id TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('ALLOCATED','ACTIVE','FAILED')),
  failure_code TEXT,
  last_started_at INTEGER,
  last_disposed_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);
```

**ID rule is fixed:**

```text
dsh_session_id = "qq-participant:" + participant_id
preset_id      = "queqiao-participant"
```

DSH 当前 `SessionId` 是 caller-supplied branded string；因此 mapping 在 create 前确定，而不是等待 DSH 生成。

`state=ALLOCATED` 表示 domain 已为该 participant 分配 session identity，但还没有证明 session 已产生 durable turn。

## 5.12 `dsh_session_references`

```sql
CREATE TABLE dsh_session_references (
  dsh_session_id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL UNIQUE REFERENCES participants(id),
  persistence_kind TEXT NOT NULL CHECK(persistence_kind IN ('DSH_JSONL')),
  preset_id TEXT NOT NULL,
  first_durable_at INTEGER,
  last_resumed_at INTEGER,
  last_known_seq INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

Purpose：保存 Queqiao 对 DSH durable session 的外部引用和观察元数据；不复制 session events。

## 5.13 `semantic_events`

```sql
CREATE TABLE semantic_events (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  actor_participant_id TEXT REFERENCES participants(id),
  type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  visibility TEXT NOT NULL CHECK(visibility IN ('RELATION','ACTOR_ONLY','SYSTEM')),
  causation_id TEXT,
  correlation_id TEXT,
  occurred_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_events_relation_time ON semantic_events(relation_id, occurred_at, id);
```

M0 event vocabulary：

```text
PARTICIPANT_ONBOARDED
PARTICIPANT_STATE_UPDATED
WORKING_STACK_CREATED
INVITE_CREATED
AGENT_SESSION_CREATED
AGENT_SESSION_RESUMED
AGENT_SESSION_DISPOSED
```

`assistant/message` 不复制为 SemanticEvent。只有有 Domain 意义的事实进入该表。

## 5.14 `invites`

```sql
CREATE TABLE invites (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  slot_id TEXT NOT NULL REFERENCES participant_slots(id),
  created_by_participant_id TEXT NOT NULL REFERENCES participants(id),
  token_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','CLAIMED','REVOKED','EXPIRED')),
  expires_at INTEGER NOT NULL,
  claimed_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

Raw invite token 只返回一次给 owner/browser；DB 只存 hash。

## 5.15 `heartbeat_tasks`

```sql
CREATE TABLE heartbeat_tasks (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  owner_participant_id TEXT NOT NULL REFERENCES participants(id),
  recipient_participant_id TEXT REFERENCES participants(id),
  recipient_slot_id TEXT REFERENCES participant_slots(id),
  artifact_id TEXT REFERENCES artifacts(id),
  state TEXT NOT NULL CHECK(state IN ('DRAFT','ARMED','PENDING','COMPLETED','CANCELLED')),
  condition_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);
```

M0 不运行 Heartbeat engine；表存在是为了固定 authority boundary：它从第一天就是 Queqiao Domain，不会以后塞进 DSH Session。

## 5.16 `agent_requests`

```sql
CREATE TABLE agent_requests (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id),
  client_message_id TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('PENDING','COMPLETED','FAILED','INDETERMINATE')),
  response_text TEXT,
  error_code TEXT,
  dsh_seq_before INTEGER,
  dsh_seq_after INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE(participant_id, client_message_id)
);
```

该表只服务 HTTP idempotency/recovery；不是聊天历史权威。

## 5.17 `http_idempotency`

```sql
CREATE TABLE http_idempotency (
  route TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('PENDING','COMPLETED','FAILED')),
  response_status INTEGER,
  response_json TEXT,
  web_session_id TEXT REFERENCES web_sessions(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(route, idempotency_key)
);
```

用于匿名 onboarding 等非 Agent HTTP command。Same key + different request hash => `409 IDEMPOTENCY_KEY_REUSED`。Onboarding 成功后保存 renderer-safe response，重复请求重新签发同一 `web_session_id` 对应 cookie，不再次创建 User/Relation/Agent turn。

Web cookie token 固定为：

```text
raw_cookie = base64url(web_session_id) + "." +
             base64url(HMAC-SHA256(QUEQIAO_SESSION_SIGNING_KEY, web_session_id))
```

DB 仍保存 token hash；server 可由 session id + signing key 重建同一 cookie，不在 DB 保存 raw bearer token。

Invite token 同理固定为 `HMAC(signing_key, "invite:" + invite_id)` 的 base64url 值；DB 只存 hash，因此重试可重建 URL 而不持久化 raw invite token。

## 5.18 Transaction Definitions


### TX-ONBOARD-A

One SQLite transaction：

1. insert `users`
2. insert `web_sessions`
3. insert `relations(INVITING)`
4. insert `participants(A, CLAIMED)`
5. insert `participant_packages(A)`
6. insert `participant_slots(B, INVITED_UNCLAIMED)`
7. insert `agent_bindings(A, deterministic session id, ALLOCATED)`
8. insert `dsh_session_references(A)` with `first_durable_at=NULL`
9. insert `semantic_events(PARTICIPANT_ONBOARDED)`
10. COMMIT

**DSH create 不在 SQLite transaction 内。** SQLite commit 后立即调用 `bindOnClaim`。如果 DSH 失败，Domain identity 保留，binding 标 `FAILED/ALLOCATED`，页面可重试；不得回滚成人不存在。

### TX-TOOL-WORKING-STACK-CREATE

1. authorize participant == scoped agent owner
2. insert `working_stack_items`
3. insert `semantic_events(WORKING_STACK_CREATED, ACTOR_ONLY)`
4. COMMIT

### TX-TOOL-STATE-UPDATE

1. read package version
2. optimistic update `participant_packages`
3. insert `semantic_events(PARTICIPANT_STATE_UPDATED)`
4. COMMIT

### TX-INVITE-CREATE

1. validate slot `INVITED_UNCLAIMED`
2. return existing ACTIVE invite for same slot when idempotent operation repeats; otherwise insert invite
3. insert `semantic_events(INVITE_CREATED)`
4. COMMIT

---

# 6. DSH Integration Design

## 6.1 Verified DSH Surfaces Used by M0

At pinned commit, M0 only relies on these public seams:

```text
ctx.agents.create(...)
ctx.agents.resume(...)
AgentHandle.agent
AgentHandle.dispose()
Agent.followup(UserMessage)
Agent.whenIdle()
Agent.session.events / requestHeader()
setup(agentCtx)
ctx.agentPresets.mount(agentCtx, presetId)
agentCtx.tools.register(...)
agentCtx.tools.restrict(...)
agentCtx.systemPrompt.section(...)
```

`setup(agentCtx)` is a pre-publication hook: the scoped world exists before the Session/Agent is published and before first prompt. This is where M0 mounts preset and injects participant-specific capability.

## 6.2 Application Port

`packages/participant-agent/src/participant-agent-port.ts`

```ts
export interface ParticipantAgentPort {
  sendMessage(input: {
    participantId: string
    clientMessageId: string
    text: string
  }): Promise<{
    text: string
    domainVersion: number
  }>

}
```

No DSH type appears here.

## 6.3 Concrete Adapter

`DshParticipantAgentAdapter` owns a `ParticipantAgentRuntime` and implements the port.

```ts
class DshParticipantAgentAdapter implements ParticipantAgentPort {
  constructor(
    private readonly runtime: ParticipantAgentRuntime,
    private readonly packages: ParticipantPackageRepository,
    private readonly bindings: AgentBindingRepository,
    private readonly agentRequests: AgentRequestRepository,
  ) {}
}
```


## 6.3A Pinned DSH Module Resolution

Queqiao 代码不得用普通运行时：

```ts
import { createUserMessage } from '@deepseek-ai/dsh-llm'
```

因为那会允许根 workspace 解析出第二份 DSH package。固定实现为内部 package `packages/dsh-pinned-runtime/src/index.ts`。`dsh-participant-adapter`、`queqiao-tools`、`participant-agent-preset` 只依赖这个 internal package，不各自实现 DSH module resolution：

```ts
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const dshCliPackage = resolve(
  QUEQIAO_ROOT,
  'vendor/deepseek-harness/apps/cli/package.json',
)
const dshRequire = createRequire(dshCliPackage)

async function loadPinnedDshRuntime() {
  const llmMessageUrl = pathToFileURL(
    dshRequire.resolve('@deepseek-ai/dsh-llm/message'),
  ).href
  const sessionUrl = pathToFileURL(
    dshRequire.resolve('@deepseek-ai/dsh-session'),
  ).href
  const toolsUrl = pathToFileURL(
    dshRequire.resolve('@deepseek-ai/dsh-tools'),
  ).href

  const [{ createUserMessage }, { SessionId }, { defineTool }] = await Promise.all([
    import(llmMessageUrl),
    import(sessionUrl),
    import(toolsUrl),
  ])
  return { createUserMessage, SessionId, defineTool }
}
```

启动时断言三个 resolved path 都位于 pinned submodule root 内。实际 `AgentHandle`/`Context`/Session type 使用 **type-only relative imports** 对着同一 pinned source tree编译，例如：

```ts
import type { AgentHandle } from '../../../vendor/deepseek-harness/packages/core/agent/src/index.ts'
import type { Context } from '../../../vendor/deepseek-harness/vendor/cordis/src/index.ts'
```

这些 type-only imports 在运行时擦除。任何普通 runtime import 能从 Queqiao 根解析 `@deepseek-ai/dsh-*` 均由 `tests/architecture/package-boundaries.spec.ts` 判 FAIL。

## 6.4 Runtime Manager Contract

M0 不缓存跨请求的 `AgentHandle`。一个 HTTP agent turn 对应一个 live handle 生命周期。Runtime Manager 只保留 **per-participant single-flight/mutex**，防止两个并发请求同时成为同一 DSH Session 的 writer。

```ts
interface ParticipantAgentRuntime {
  runTurn<T>(
    participantId: string,
    fn: (handle: AgentHandle) => Promise<T>
  ): Promise<T>
}
```

固定生命周期：

```text
lock participant
-> resolve create vs resume
-> obtain AgentHandle
-> execute exactly one queued HTTP turn
-> await agent.whenIdle()
-> project output
-> await handle.dispose()
-> update binding/session reference metadata
-> unlock participant
-> only now may HTTP 2xx be returned
```

因此 M0 的 “idle policy” 是：**请求之间没有 live Agent；idle = disposed**。后续若为了延迟优化引入短时 handle cache，必须单独改性能设计，但不能改变 Participant/Session/Domain authority。

## 6.5 `bindOnClaim` Location and Signature

唯一文件：

`packages/dsh-participant-adapter/src/bind-on-claim.ts`

```ts
export async function bindOnClaim(args: {
  hostCtx: Context
  participantId: string
  binding: AgentBinding
  runtimeSnapshot: ParticipantRuntimeSnapshot
  domainTools: ScopedToolDependencies
  provider: string
  model: string
}): Promise<AgentHandle>
```

全仓库规则：**直接调用 `ctx.agents.create()` 只能存在于该文件。**

Resume 可在同文件的 `resumeBoundParticipant()` 中调用；其它业务包不得直接触达 `ctx.agents`。

## 6.6 Create vs Resume Decision

`runTurn(participantId)` 在持有该 participant mutex 后执行：

```text
1. load Participant + AgentBinding
2. reject unless Participant.status=CLAIMED
3. if participant ordinal=2, verify its slot is CLAIMED
4. query DshSessionInspector.materialized(sessionId)
5. if materialized == false:
      bindOnClaim() -> ctx.agents.create()
   else:
      resumeBoundParticipant() -> ctx.agents.resume()
6. execute one turn
7. await handle.dispose() before unlock/HTTP success
```

`DshSessionInspector.materialized()` 固定调用 `await hostCtx.sessionPersistence.list()`，并用 `headers.some(h => h.id === SessionId(binding.dshSessionId))` 判断该 SessionId 是否已物化。理由：第一次 turn 若在 DB `first_durable_at` 更新前崩溃，DSH 可能已经有 durable partial log；此时必须 resume/recover，不能再次 create 同 id。

`dsh_session_references.first_durable_at` 是 Queqiao 的观察元数据，不作为唯一 create/resume 判据。

## 6.7 First Create Call

固定形态：

```ts
const handle = await hostCtx.agents.create({
  sessionId: SessionId(binding.dshSessionId),
  meta: {
    cwd: QUEQIAO_ROOT,
    delegationDepth: 0,
    agentPreset: binding.presetId,
  },
  agentOptions: {
    provider: env.QUEQIAO_LLM_PROVIDER,
    model: env.QUEQIAO_LLM_MODEL,
  },
  setup: async (agentCtx) => {
    await setupParticipantAgent({
      hostCtx,
      agentCtx,
      participantId,
      runtimeSnapshot,
      domainTools,
      presetId: binding.presetId,
    })
  },
})
```

`delegationDepth=0`；A/B 都是 top-level。

## 6.8 Setup Order

`setup-participant-agent.ts` 固定顺序：

```text
1. hostCtx.agentPresets.mount(agentCtx, 'queqiao-participant')
2. snapshot all currently visible host/global tool names, then apply an agent-scoped deny restriction to that entire global inventory
3. registerScopedQueqiaoTools(agentCtx, participantId, domain dependencies); scoped local tools merge after the global restriction
4. register a monotonic tool guard that denies every execution whose name is not in the exact four-tool Queqiao allowlist
5. register scoped prompt sections containing current ParticipantRuntimeSnapshot
6. assert `agentCtx.tools.schemas(...)` / request header exposes exactly the four M0 tools
```

Preset 是 stable composition；Participant Package 内容不写入 preset file。

## 6.9 Resume Call

```ts
const handle = await hostCtx.agents.resume({
  resumeSessionId: SessionId(binding.dshSessionId),
  agentOptions: {
    provider: env.QUEQIAO_LLM_PROVIDER,
    model: env.QUEQIAO_LLM_MODEL,
  },
  setup: async (agentCtx) => {
    // IMPORTANT: reload latest package every resume
    const freshSnapshot = await snapshotService.forParticipant(participantId)
    await setupParticipantAgent(...freshSnapshot)
  },
})
```

DSH Session 恢复旧 conversation/tool history；setup 注入的是**当前** Package projection。二者同时存在，不互相取代。

## 6.10 Sending One User Turn

```ts
const seqBefore = handle.agent.session.seq
const { createUserMessage } = await loadPinnedDshRuntime()
handle.agent.followup(createUserMessage({
  content: [{ type: 'text', text: input.text }],
  source: { kind: 'user' },
}))
await handle.agent.whenIdle()
const seqAfter = handle.agent.session.seq
const output = projectAssistantResponse(
  handle.agent.session.events.slice(seqBefore, seqAfter)
)
```

`projectAssistantResponse`：
- 只读取本 turn 新增的最后一个 completed `assistant/message` 的 text blocks；
- 不把 reasoning、raw tool args、tool result internal metadata 返回 Browser；
- 若 turn/end != completed，则映射为 Gateway error；
- tool 造成的产品变化由 Domain DB 表达，response 中只返回 fresh bootstrap projection。

## 6.11 Dispose Policy

M0 固定为 **dispose-per-turn**：

1. `followup()` queues one HTTP user turn。
2. `await agent.whenIdle()`。
3. `response-projector` copies the visible assistant response and current `session.seq` into ordinary Queqiao DTO memory。
4. `await handle.dispose()` **before** HTTP 2xx。
5. DSH persistence coordinator receives session disposal and performs final drain；only after dispose resolves does Queqiao mark the request completed。
6. Next HTTP turn has no live handle and therefore follows materialized-session check -> `resume()`。

Agent disposal is owned only by `ParticipantAgentRuntime`; route/application code never calls DSH dispose directly。

If `dispose()` rejects, `agent_requests.state=INDETERMINATE` and Gateway must not return normal success even if an assistant text was already produced in memory。

## 6.12 First Durable Marker

第一次真实 agent turn `whenIdle()` 成功、response 已投影，并且 `await handle.dispose()` final drain 成功后：

```text
agent_bindings.state = ACTIVE
agent_bindings.last_started_at = now
dsh_session_references.first_durable_at = COALESCE(first_durable_at, now)
dsh_session_references.last_known_seq = session.seq
SemanticEvent AGENT_SESSION_CREATED
```

Resume 后写 `AGENT_SESSION_RESUMED`，更新 `last_resumed_at`。

## 6.13 DSH Session / Participant Package Boundary

| Fact | Storage |
|---|---|
| A timezone | ParticipantPackage |
| A current self-reported state | ParticipantPackage + SemanticEvent |
| A WorkingStack text | WorkingStackItem |
| B slot claim state | ParticipantSlot |
| Invite token hash | Invite |
| “Agent heard user prompt X” | DSH Session |
| model reasoning/tool-call history | DSH Session |
| tool actually changed current state | Domain table + SemanticEvent; corresponding tool call also exists in DSH Session |
| DSH session id for participant | AgentBinding/DSHSessionReference |

## 6.14 DSH Preconditions Embedded in This Design

See section 14. No unknown DSH behaviour may be converted into silent fallback. In particular:

- if `agentPresets.mount()` cannot be composed in base-only custom profile, M0 is blocked until DSH-PRECONDITION-03 passes;
- if scoped `tools.restrict` does not result in exact visible allowlist, M0 is blocked;
- if dispose does not durably flush enough to resume the completed turn, M0 is blocked.

---

# 7. Participant Agent Composition

## 7.1 Stable DSH Preset

Preset id: `queqiao-participant`.

`agent.cordis.yml` loads only the stable Queqiao agent policy package; participant-specific data is added in `setup(agentCtx)`.

```yaml
- id: queqiao-participant-policy
  name: '<ABS_REPO>/packages/participant-agent-preset/src/index.ts'
```

## 7.2 System Prompt Sections

Order is fixed:

### P-010 `queqiao:identity`

```text
You are this participant's Queqiao Participant Agent.
You are an agent representing and assisting the participant; you are not the participant.
Never imply the participant is currently online, speaking live, or has personally said something unless the product data says so.
```

### P-020 `queqiao:relation-role`

Contains scoped immutable identifiers/projection:

```text
participant role: A or B
relation status: INVITING or ACTIVE
partner slot: INVITED_UNCLAIMED / CLAIMED
```

No DSH Session ID shown to model unless operationally necessary; M0 prompt omits it.

### P-030 `queqiao:participant-runtime`

Derived from `ParticipantRuntimeSnapshot`:

```text
display name
city
timezone
current self-reported state
recent shareable event
current relationship intent
partner hypothesis explicitly marked as hypothesis
```

### P-040 `queqiao:working-stack-policy`

```text
Working Stack belongs to your participant.
It may be used to help the owner think and prepare.
OWNER_RUNTIME_ONLY items must not be presented as something the partner knows.
Creating or reading a Working Stack item does not authorize sharing it.
```

### P-050 `queqiao:action-policy`

```text
A product state change only happened if the corresponding Queqiao tool succeeded.
Do not claim an invite, state update, stack item, or other product action exists without a successful tool result.
Do not invent approval from the participant.
```

### P-060 `queqiao:m0-capabilities`

Lists only M0 tool purposes in prose. No bash/fs/web/subagent guidance.

### P-070 `queqiao:output`

```text
Speak naturally to the participant.
Do not expose internal database ids, DSH ids, tool registry names, or architecture unless the user explicitly asks a technical question.
```

## 7.3 Runtime Snapshot Type

```ts
export interface ParticipantRuntimeSnapshot {
  participantId: string
  relationId: string
  ordinal: 1 | 2
  relationStatus: 'INVITING' | 'ACTIVE'
  displayName: string
  city: string
  timezone: string
  currentState: {
    label: string
    note?: string
    selfReportedAt: number
  }
  recentEvent: {
    summary: string
    happenedAt?: number
    place?: string
    whyItMatters?: string
    desiredResponse?: string
  }
  partnerHypothesis: {
    summary: string
    confidence: 'low'|'medium'|'high'
    source: 'USER_HYPOTHESIS'
  }
  relationshipContext: {
    partnerCity?: string
    currentIntent: string
  }
  partnerSlotState: 'INVITED_UNCLAIMED'|'CLAIMED'
  packageVersion: number
}
```

Snapshot is loaded fresh for every create/resume. For a long-lived live Agent, successful state-changing tool returns updated facts to the model; next HTTP turn also gets a lightweight snapshot refresh injected as runtime context if package version changed.

## 7.4 Allowed Tools

Exact model-visible M0 set:

```text
working_stack.create
working_stack.list
participant.update_state
invite.create
```

No other DSH global tool may be visible in `request/header.tools` for this preset.

## 7.5 Forbidden Capabilities

M0 Participant Agent must not have model-visible access to:

```text
bash / pwsh
filesystem tools
web search/fetch
subagent spawn/fork/control
workflow tools
goal/todo mutation unrelated to Queqiao
raw session query
DSH API gateway
arbitrary SQL
arbitrary HTTP
```

This is capability minimization; it is not claimed as an OS security boundary.

## 7.6 Session Behaviour

- one participant -> one durable top-level DSH session;
- same session reused across turns via resume;
- no preset switching after the session has history;
- Package changes are injected as current runtime projection; they do not rewrite old DSH history;
- DSH transcript may remember previous user/assistant/tool turns;
- Domain facts displayed to user are always reloaded from Domain DB, not trusted solely from model memory.

---

# 8. Tool Contracts

All tools are registered **inside the participant's `agentCtx` during setup** so executors close over `participantId` and owner-scoped services. They use DSH `defineTool()` and return JSON canonical values. The tool body never accepts `participantId` from the model.

## 8.1 `working_stack.create`

### Input schema

```json
{
  "content": "string, required, 1..4000 chars"
}
```

### Authorization

- caller is the scoped Agent created for owner participant;
- participant remains `CLAIMED`;
- relation not `ARCHIVED`.

### Domain service

`WorkingStackService.createForOwner(participantId, content)`

### Transaction / side effect

`TX-TOOL-WORKING-STACK-CREATE`：insert `working_stack_items` with `OWNER_RUNTIME_ONLY`; append `WORKING_STACK_CREATED` actor-only SemanticEvent。

### Return

```json
{
  "itemId": "uuid",
  "state": "ACTIVE",
  "visibility": "OWNER_RUNTIME_ONLY",
  "createdAt": 0
}
```

### Idempotency

Tool executor computes `operation_key = SHA256(dsh_session_id + ":" + tool_call_id + ":" + tool_name)` and repository has an internal `tool_operation_receipts` unique key table. Same DSH tool call replay returns the same result and never inserts a second stack item.

### MUST NOT

- no partner visibility transition;
- no model-supplied owner id;
- no raw SQL exposure.

## 8.2 `working_stack.list`

### Input

```json
{
  "state": "ACTIVE|ARCHIVED|SHARED, optional; default ACTIVE",
  "limit": "integer, optional, 1..20"
}
```

### Authorization

Same scoped owner only.

### Side effect

None.

### Return

```json
{
  "items": [
    {"itemId":"...","content":"...","state":"ACTIVE","visibility":"OWNER_RUNTIME_ONLY","updatedAt":0}
  ]
}
```

### SemanticEvent

None for read.

## 8.3 `participant.update_state`

### Input

```json
{
  "label": "string, required, 1..80",
  "note": "string, optional, <=500"
}
```

### Authorization

Owner only.

### Side effect

Optimistic update `participant_packages.current_state_json`; increment version; append `PARTICIPANT_STATE_UPDATED`。

### Return

```json
{
  "packageVersion": 4,
  "currentState": {
    "label": "tired",
    "note": "...",
    "selfReportedAt": 0
  }
}
```

### Idempotency

Same tool-call operation receipt returns same prior result. If package version moved because of another action, retry receipt still returns the original committed result rather than writing again.

## 8.4 `invite.create`

### Input

```json
{
  "expiresInHours": "integer, optional, 1..168, default 72"
}
```

### Authorization

- owner participant is relation creator/ordinal 1 in M0;
- target slot state exactly `INVITED_UNCLAIMED`。

### Side effect

Insert or return existing active Invite; append `INVITE_CREATED` only on first creation。

### Return

```json
{
  "inviteId": "uuid",
  "url": "http://127.0.0.1:8787/invite/<raw-token>",
  "expiresAt": 0
}
```

The operation receipt stores `inviteId`/`expiresAt`, not the raw URL token; response projection regenerates the URL from the invite id and server signing key。

Raw token is not persisted plaintext in DB and is not placed into system prompt. It is returned through tool result to the current owner turn and may be rendered by UI response projection.

## 8.5 Internal `tool_operation_receipts`

Required for side-effect idempotency:

```sql
CREATE TABLE tool_operation_receipts (
  operation_key TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id),
  tool_name TEXT NOT NULL,
  canonical_result_json TEXT NOT NULL,  -- never stores raw bearer tokens
  created_at INTEGER NOT NULL
);
```

Tool call id comes from DSH durable tool-call identity; therefore crash/replay of the same durable call cannot duplicate a Domain mutation.

---

# 9. HTTP / Agent Access Gateway Contract

## 9.1 Boundary Rule

Browser and future renderer know only:

```text
HTTP route
Queqiao ViewerCredential
Queqiao domain IDs that are product-safe
renderer DTOs
```

`ViewerCredential` 是 Gateway 内部认证抽象，不是 DSH identity：

```ts
type ViewerCredential =
  | { kind: 'native-cookie'; cookieName: 'qq_session'; rawToken: string }
  | { kind: 'renderer-bearer'; bearerToken: string } // future EAZO carrier

interface ViewerIdentity {
  userId: string
  participantId: string
  relationId: string
}

interface AuthContextResolver {
  resolve(credential: ViewerCredential): Promise<ViewerIdentity>
}
```

M0 **只实现** `native-cookie` resolver；所有 route handler 只依赖 `ViewerIdentity`，不直接读取 cookie。未来 EAZO 若通过 feasibility gate，则新增 `renderer-bearer` resolver 和 Queqiao-owned token exchange，不改 Domain service、Agent binding、DTO 或 route semantics。Bearer 必须由 Queqiao 签发、短期有效，绝不能是 DSH SessionId/AgentId，也不能把永久 secret 写进 EAZO Artifact。

They never receive：

```text
DSH SessionId
AgentHandle / live status internals
DSH agent registry
request/header
raw tool schema
raw tool call/result
DSH transcript path
```

All JSON content type: `application/json; charset=utf-8`. Native M0 uses same-origin `http://127.0.0.1:8787` and `qq_session` HttpOnly cookie. Future renderer authentication carrier is a transport extension at this boundary, not a new backend architecture.

## 9.2 `GET /`

- Auth：none。
- Action：serve Native UI SPA。
- No DB mutation。
- No DSH operation。

## 9.3 `POST /api/onboarding`

### Request

```json
{
  "idempotencyKey": "uuid",
  "displayName": "A",
  "city": "Shanghai",
  "timezone": "Asia/Shanghai",
  "currentState": {"label":"tired","note":"optional"},
  "recentEvent": {
    "summary":"今晚刚把一个重要方案交出去",
    "place":"optional",
    "whyItMatters":"optional",
    "desiredResponse":"optional"
  },
  "partnerCity": "Rome",
  "partnerHypothesis": {
    "summary":"她可能已经很累",
    "confidence":"medium"
  },
  "currentIntent":"想让她今晚睡前知道我终于忙完了"
}
```

### Authentication

Anonymous only when no valid `qq_session` exists. Existing authenticated user calling this route gets `409 ALREADY_ONBOARDED`.

### Transaction

`TX-ONBOARD-A`。

### DSH operation

After commit, application calls `ParticipantAgentPort.sendMessage()` with an internal onboarding first-turn text:

```text
The participant has just completed onboarding. Greet them as their Queqiao Agent, reflect only the supplied current state and intent, and invite them to tell you what they want to work on first.
```

This is a **real DSH turn**.

### Response 201

```json
{
  "viewer": {"displayName":"A"},
  "relation": {"status":"INVITING"},
  "participant": {"ordinal":1},
  "partnerSlot": {"state":"INVITED_UNCLAIMED"},
  "package": {"city":"Shanghai","timezone":"Asia/Shanghai","currentState":{...},"version":1},
  "agent": {"message":"...real DSH output..."}
}
```

No DSH id fields.

### Errors

- `400 INVALID_INPUT`
- `409 ALREADY_ONBOARDED`
- `503 AGENT_RUNTIME_UNAVAILABLE`：Domain onboarding 已成功，但 first Agent turn failed；response includes `{onboardingCommitted:true}`. Browser redirects `/home` and offers retry agent, not rerun onboarding.

## 9.4 `GET /api/bootstrap`

### Auth

Required cookie session.

### Reads

User、Relation、Participant、Package、PartnerSlot、active WorkingStack count、active invite summary。

### DSH

None. Refresh must not instantiate an Agent merely to render page.

### Response

Renderer-safe current Domain projection only。

## 9.5 `POST /api/agent/messages`

### Request

```json
{
  "clientMessageId":"uuid",
  "text":"我现在很累，但我想先把这句话记下来。"
}
```

### Auth

Required；session user must own exactly one claimed Participant in current relation。

### Processing

1. insert/find `agent_requests` by `(participant,clientMessageId)`。
2. if COMPLETED -> return recorded HTTP response without a new DSH turn。
3. `ParticipantAgentRuntime.runTurn(participantId, ...)` create-or-resume one real AgentHandle。
4. send real DSH followup。
5. wait `whenIdle()`。
6. project visible assistant text into ordinary DTO memory。
7. `await handle.dispose()`；dispose failure => request `INDETERMINATE`。
8. read fresh Domain bootstrap projection。
9. mark request COMPLETED and return 200。

### Response 200

```json
{
  "message": {"role":"assistant","text":"..."},
  "domain": {
    "packageVersion": 2,
    "workingStackCount": 1,
    "partnerSlotState":"INVITED_UNCLAIMED"
  }
}
```

### Errors

- `401 UNAUTHENTICATED`
- `409 PARTICIPANT_NOT_CLAIMED`
- `409 AGENT_REQUEST_INDETERMINATE`
- `422 AGENT_TURN_FAILED`
- `503 LLM_UNAVAILABLE`

## 9.6 `POST /api/invites`

This is a deterministic human UI path to same InviteService; it does not require the LLM to create an invite.

### Request

```json
{"idempotencyKey":"uuid","expiresInHours":72}
```

### Response

Same product-safe Invite DTO as `invite.create` tool.

### Reason for both tool and HTTP route

The Domain capability is the same `InviteService.createForParticipant()`。Human can click a button; Agent can invoke it when explicitly asked。两个入口不能有两套 invite logic。

## 9.7 `GET /invite/:token`

M0 only：serve InvitePage with a valid/not-valid projection. It **must not claim** the slot and **must not create Agent B** merely on GET。

Later claim route will be added without changing Gateway boundary。

## 9.8 Renderer Contract Freeze

`gateway-contract` publishes TypeScript/JSON schema for all request/response DTOs. Native frontend imports this package. Future EAZO cannot import internal TS runtime, but must satisfy the same OpenAPI/JSON schema generated from this package.

The renderer-facing client port is frozen as:

```ts
export interface RendererPort {
  onboard(input: OnboardingRequest): Promise<OnboardingResponse>
  bootstrap(): Promise<BootstrapResponse>
  sendAgentMessage(input: AgentMessageRequest): Promise<AgentMessageResponse>
  createInvite(input: CreateInviteRequest): Promise<CreateInviteResponse>
  inspectInvite(token: string): Promise<InviteEntryResponse>
}
```

`apps/queqiao-web/src/api/client.ts` is `NativeRendererClient implements RendererPort` over same-origin HTTP + `native-cookie` credential. A future EAZO client must implement the same operations over Queqiao HTTP + `renderer-bearer` credential. Neither implementation may call a repository, `ctx.agents`, DSH Remote API, or DSH Web directly. Streaming, if later added, is an optional transport enhancement to `sendAgentMessage`; the unary request/result semantics and idempotency key remain authoritative.

---

# 10. Frontend Structure

M0 前端不是产品体验再设计；这里只固定实现所需 surface 与 state。

## 10.1 `/` — OnboardingPage

### Initial data

No API required before form; if cookie exists, client calls `/api/bootstrap` and redirects `/home`。

### Fields required by contract

- displayName
- city
- timezone
- current state label/note
- recent event summary
- partner city
- partner hypothesis + confidence
- current intent

### Submit

`POST /api/onboarding` with generated idempotency key。

### States

```text
IDLE
SUBMITTING
SUCCESS -> /home with returned first Agent message
DOMAIN_COMMITTED_AGENT_FAILED -> /home + retry card
VALIDATION_ERROR
NETWORK_ERROR
```

## 10.2 `/home` — HomePage

### Initial data

`GET /api/bootstrap`。

### Required visible elements

- participant identity (not internal id)
- city/timezone/current state
- partner slot badge exactly equivalent to “等待对方加入” while unclaimed
- Agent conversation input
- WorkingStack count/list panel for owner
- “创建邀请” button

### Agent action

Send `POST /api/agent/messages`。

### Refresh

No in-memory state is authoritative. Refresh reloads `/api/bootstrap` from SQLite. Conversation panel may start with a clean visual transcript; continuity is tested by asking Agent a follow-up and observing resume, not by storing browser transcript as truth。

## 10.3 `/invite/:token` — InvitePage

M0 states：

```text
VALID_INVITE
EXPIRED
REVOKED
CLAIMED
NOT_FOUND
```

`VALID_INVITE` shows only safe invite metadata. It must not materialize Participant B or Agent B。

## 10.4 Error Rendering

Gateway errors are mapped by stable `code`。UI may show friendly copy but must retain a developer details drawer in `NODE_ENV=development` containing request id and error code; never raw DSH trace/key/secret。

---

# 11. Persistence & Session Lifecycle

## 11.1 Two Durable Stores

```text
Queqiao SQLite              DSH JSONL
-------------------------   ---------------------------
product/domain authority    agent execution authority
transactional aggregates    append-only session events
participant package         user/assistant/tool turns
slot state                  request headers
working stack               reasoning/tool traces
semantic events             resume history
```

Neither mirrors the other wholesale。

## 11.2 Live Agent Lifecycle State Machine

```text
NO_HANDLE
   |
   | HTTP agent turn + no materialized session
   v
CREATING ----failure----> NO_HANDLE
   |
   v
LIVE -> TURN -> WHEN_IDLE -> PROJECT
   |
   v
DISPOSING --failure--> INDETERMINATE request
   |
   v
NO_HANDLE

NO_HANDLE + materialized persisted session
   |
   v
RESUMING -> LIVE -> TURN -> ... -> DISPOSING -> NO_HANDLE
```

M0 不存在跨 HTTP request 的 idle live Agent。每一个成功 agent request 结束时都已经 dispose。

## 11.3 Refresh

Browser refresh does:

```text
GET /api/bootstrap
-> SQLite only
```

It does not force create/resume. First later `/api/agent/messages` acquires the Agent。

## 11.4 Server Restart

SIGTERM graceful path：

```text
Fastify.stopAccepting
-> await in-flight requests
-> await any participant mutex/in-flight turn (each turn owns its handle and disposes in finally)
-> close SQLite
-> root Cordis/DSH disposal
-> process exit
```

Next start：

```text
migrations idempotent
-> DSH profile load
-> Fastify listen
-> no cross-request live handle exists
-> user bootstrap reads SQLite
-> next message finds first_durable_at
-> ctx.agents.resume(sessionId)
```

## 11.5 DSH Durability Requirement

Pinned DSH persistence documentation states that when a live Session emits `session/disposed`, the persistence coordinator waits for its controller and performs a final serialized drain before releasing state; backend teardown also flushes remaining controllers. M0 therefore chooses `await handle.dispose()` as the durability boundary for an HTTP-success turn。

This source-supported behaviour still has an executable verification (`DSH-PRECONDITION-06`)：a completed turn is disposed, process restarts immediately, and the same session must resume with the completed events intact。If the spike contradicts the pinned docs, M0 is blocked rather than falling back to “best effort”。

---

# 12. End-to-End Sequence

## 12.1 Complete M0 Sequence

| # | Module | Input | Output | Persistent side effect | Failure state |
|---|---|---|---|---|---|
| 1 | Browser `/` | none | onboarding UI | none | static load error |
| 2 | OnboardingPage | form | POST request | none | validation shown |
| 3 | Gateway onboarding route | DTO | authenticated local session orchestration | none yet | 400 before transaction |
| 4 | OnboardingService | validated DTO | IDs | TX-ONBOARD-A writes User/Relation/A/Package/B Slot/Binding/Ref/Event | transaction rollback on DB failure |
| 5 | AgentMessageService | A id + internal first turn | acquire Agent | `agent_requests=PENDING` | retryable |
| 6 | ParticipantAgentRuntime | binding first_durable=null | bindOnClaim | none | binding failure code |
| 7 | bindOnClaim | session id + snapshot | `AgentHandle` | DSH live Session created in memory | setup failure rolls DSH creation back |
| 8 | setupParticipantAgent | agentCtx | composed Agent | none | entire create fails |
| 9 | setup | preset id | mounted stable preset | DSH session header will record preset | blocking if mount fails |
| 10 | setup | owner participant id | scoped tools/prompt/restriction | none | create fails |
| 11 | AgentMessageService | first prompt | `followup` | DSH `user/message` etc | turn error |
| 12 | DSH loop | prompt+tools | model response/tool calls | DSH Session append events | LLM/tool failure logged |
| 13 | scoped tool | model args | canonical result | SQLite Domain mutation + SemanticEvent | tool returns error; transaction atomic |
| 14 | DSH loop | tool result | assistant final text | DSH Session append | turn error |
| 15 | Adapter | `whenIdle` | visible text copied into DTO memory | DSH events complete in live session | turn failure => no success |
| 16 | Runtime | projected response | `await handle.dispose()` | DSH persistence final drain; last_disposed metadata | dispose failure => INDETERMINATE |
| 17 | Application | durable disposed turn | response DTO | Binding ACTIVE, DSH ref first_durable/seq, request COMPLETED | 503/422 on failure |
| 18 | Browser | response | renders Agent + updated product state | none | error card |
| 19 | Browser refresh | cookie | GET bootstrap | none | 401 if invalid |
| 20 | BootstrapService | user id | current Domain DTO | none | consistency error => 500 |
| 21 | Browser second message | text | POST agent/messages | agent_request PENDING | normal errors |
| 22 | Runtime runTurn | binding durable + no live handle | `ctx.agents.resume` | DSH resumed session in memory | 503 if persistence missing/corrupt |
| 23 | setup | latest package | refreshed scoped runtime | none | resume fails |
| 24 | DSH loop | second message + old history + current package | second response | DSH append; optional Domain tool mutation | normal turn error |

## 12.2 Critical Invariants During Sequence

- Step 4 creates only B Slot, never B Participant。
- Step 6 can only operate on a CLAIMED participant。
- Step 7 is the only create call path。
- Step 8 never loads Personal Secret/Hermes。
- Step 13 can mutate only owner-scoped Domain data through typed service。
- Browser never sees DSH id in any step。
- Step 22 uses same persisted session id, never creates a second A session because “resume was inconvenient”。

---

# 13. Walking Skeleton Construction Steps

施工按**可执行纵切增量**，禁止按“先把后端做完/前端做完/DSH 做完”横向切。

## WS-00 — One Real Product Process Boots

**Files**
- `package.json`, workspace files
- `.gitmodules`
- `packages/dsh-runtime-plugin/src/index.ts`
- `config/dsh/profile.*`
- `scripts/bootstrap-dsh-profile.mjs`
- `scripts/start.mjs`

**Code**
- pinned DSH submodule verification
- custom profile materialization
- Cordis plugin loads Fastify and listens `127.0.0.1:8787`
- one route `GET /__construction/process` allowed only when `QUEQIAO_CONSTRUCTION=1`; returns process pid + product build id. This route is construction evidence only and must be disabled in M0 acceptance.

**Run**

```bash
pnpm bootstrap
QUEQIAO_CONSTRUCTION=1 pnpm start
```

**Human-visible behaviour**
- browser can hit construction route from `:8787`。

**Machine evidence**
- process command line contains pinned DSH CLI + `--profile queqiao`。
- only one listening project Node pid on 8787。

**PASS**
- Queqiao plugin was loaded by real DSH host; Fastify is inside same pid。

**MUST NOT**
- stock DSH web;
- second API process;
- call this M0 product complete。

## WS-01 — First Real Domain Write/Read

**Files**
- `001_initial.sql`
- `database.ts`, repositories
- temporary construction route `POST/GET /__construction/db-fixture`

**Code**
- migrations
- SQLite WAL/foreign keys
- insert/read one transaction fixture using repository, not raw JSON file。

**Human behaviour**
- POST fixture then GET returns same persisted row；restart process and GET still returns it。

**Evidence**
- SQLite DB file exists, migration table, row dump。

**PASS**
- restart preserves row。

**MUST NOT**
- in-memory Map as authoritative storage。

## WS-02 — Real DSH Top-Level Agent Create

**Files**
- `participant-agent-runtime.ts`
- `bind-on-claim.ts`
- `setup-participant-agent.ts`
- architecture test `dsh-create-resume.spec.ts`

**Code**
- seed one claimed test Participant + Binding in SQLite。
- invoke real `ctx.agents.create()` with deterministic SessionId。
- no LLM turn required; architecture spike may use mock provider。

**Evidence**
- handle.agent.id equals supplied session id；delegation depth top-level；host registry sees one live agent。

**PASS**
- create succeeds inside Queqiao DSH host。

**MUST NOT**
- subagent APIs；fake Agent class。

## WS-03 — Package Injected into Real Agent Scope

**Files**
- `participant-runtime-snapshot.ts`
- `prompt-sections.ts`
- `tool-restrictions.ts`
- `scoped-package-canary.spec.ts`

**Code**
- mount preset in setup。
- inject A canary package through scoped prompt。
- exact tool allowlist applied。

**Evidence**
- `session.requestHeader().system` on first model request contains A canary and not B canary。
- `requestHeader.tools` exact four Queqiao tools。

**PASS**
- A context sees only A projection；no DSH generic tool schemas。

**MUST NOT**
- write participant data into shared preset file/global prompt。

## WS-04 — Real LLM Turn Through Real DSH Loop

**Files**
- LLM env config
- `response-projector.ts`
- architecture `dsh-tool-loop.spec.ts`

**Code**
- send `createUserMessage` via `agent.followup`。
- await `whenIdle`。
- extract final assistant visible text from Session events。

**Run**

```bash
DEEPSEEK_API_KEY=... pnpm test:architecture -- dsh-tool-loop
```

**Human behaviour**
- construction UI/API prompt receives non-static live model answer。

**Evidence**
- DSH session has request/header + user/message + assistant/message；provider/model match configured real route。

**PASS**
- real provider request and real DSH loop produce turn。

**MUST NOT**
- deterministic hardcoded assistant response in M0 acceptance path。

## WS-05 — Real Agent Calls Real Queqiao Tool

**Files**
- four tool files
- `register-scoped-tools.ts`
- WorkingStack service/repository

**Code**
- force a natural prompt in test fixture requiring `working_stack.create`。
- Agent calls tool through DSH loop。
- tool writes SQLite + SemanticEvent。

**Human behaviour**
- ask Agent “把这句话先替我记在我自己的工作区里，不要给对方看”；Agent confirms after tool success。

**Evidence**
- DSH `tool/call` + `tool/result`；SQLite WorkingStack row；SemanticEvent；same correlation run id。

**PASS**
- all three evidence layers align。

**MUST NOT**
- test directly call repository and claim that Agent did it。

## WS-06 — Browser Observes Domain Mutation

**Files**
- Native frontend shell
- `POST /api/agent/messages`
- `GET /api/bootstrap`

**Code**
- Browser prompt goes through Gateway -> ParticipantAgentPort -> DSH。
- response returns fresh `workingStackCount`。

**Human behaviour**
- WorkingStack count changes from 0 to 1 after Agent action；refresh still 1。

**Evidence**
- browser network capture；API JSON；DB row；DSH tool event。

**PASS**
- visible product state matches DB side effect。

**MUST NOT**
- update count optimistically in frontend without committed DB row。

## WS-07 — Dispose / Restart / Resume

**Files**
- `participant-agent-runtime.ts` per-turn lifecycle/mutex
- shutdown hooks
- `restart-resume.spec.ts`
- `inspect-dsh-session.mjs`

**Code**
- first real turn completes and request cannot return success until its AgentHandle has been disposed。
- stop whole process gracefully immediately after the HTTP success。
- restart without reset。
- second message triggers resume。

**Human behaviour**
- after restart, `/home` still shows package/stack；ask “刚才我让你记下什么？” Agent answer can use resumed history and/or current WorkingStack through tool。

**Evidence**
- same `dsh_session_id` before/after；no second binding；DSH session log grows rather than new session；DB unchanged except later events。

**PASS**
- same participant/domain and same DSH session continue。

**MUST NOT**
- create new DSH session because process restarted。

## WS-08 — Onboarding Creates A + Unclaimed B Slot, No B Agent

**Files**
- onboarding service/route/page
- GS-01 fixture

**Code**
- replace all construction fixture routes with real onboarding path。
- after onboarding first Agent turn works。

**Human behaviour**
- zero-state browser creates A；home shows partner “等待加入”。

**Evidence**
- DB: A participant=1；B slot=1；B participant=0；B binding=0；live agents only A as needed。

**PASS**
- GS-01 automation reaches THEN and all MUST NOT checks pass。

**MUST NOT**
- construction route/probe used as acceptance evidence。

## WS-09 — M0 Acceptance Surface Cleanup

**Files**
- production route registration
- build scripts
- evidence script

**Code**
- disable `/__construction/*` by default；native SPA served by same Fastify。
- `pnpm start` uses one process topology。

**PASS**
- Human Acceptance Card can be performed with only browser + final URL。

---

# 14. DSH Feasibility Preconditions

## 14.1 Verified Against Pinned Source

| ID | Status | Required fact | Evidence source |
|---|---|---|---|
| DSH-PRECONDITION-01 | VERIFIED | `ctx.agents.create()` takes caller supplied SessionId and setup; returns AgentHandle with dispose。 | `packages/core/agent/src/index.ts` @ pinned commit |
| DSH-PRECONDITION-02 | VERIFIED | `ctx.agents.resume()` restores by SessionId and accepts setup。 | same |
| DSH-PRECONDITION-03A | VERIFIED | `agentPresets.mount(agentCtx,id)` supported call site is agent factory `setup(agentCtx)`。 | `packages/preset/agent-presets/README.md` |
| DSH-PRECONDITION-04 | VERIFIED | scoped tools can be registered from agent context; restrictions are per-agent visibility composition。 | `packages/core/tools/README.md` |
| DSH-PRECONDITION-05 | VERIFIED | `followup()` + `whenIdle()` are public Agent methods。 | `packages/core/agent/src/runtime-types.ts` |
| DSH-PRECONDITION-07 | VERIFIED | JSONL persistence is append-only, configurable root, supports durable load/resume and one live writer/session。 | `packages/session/session-persistence-jsonl/README.md` |
| DSH-PRECONDITION-08 | VERIFIED | base profile contains real LLM/session/agent/tools/systemPrompt/agent-loop and JSONL persistence。 | `packages/bundle/base/cordis.patch.yml` |
| DSH-PRECONDITION-09 | VERIFIED | out-of-tree profile directory supports dependencies + base bundle + profile patch。 | `packages/boot/app-boot/src/profile.ts` |
| DSH-PRECONDITION-10 | VERIFIED LIMITATION | scoped composition is not an authority/security sandbox。 | DSH scope architecture note + tools README |

## 14.2 Blocking Spikes

### DSH-PRECONDITION-03 — Base-only custom profile + agent-presets actually composes

**UNKNOWN → BLOCKING WS-03**

**Spike**
- create generated `queqiao` profile with only `dsh-base`; profile `dependencies={}`。
- load agent-presets from the absolute pinned source path `vendor/deepseek-harness/packages/preset/agent-presets/src/index.ts` and Queqiao runtime plugin from its absolute source path。
- scan the generated runtime preset root `.runtime/dsh-home/queqiao-agent-presets` and load `queqiao-participant/agent.cordis.yml` whose only row is an absolute Queqiao policy plugin path。
- assert the host has exactly the pinned DSH implementation graph (no root-workspace `@deepseek-ai/dsh-*` runtime dependency)。
- create Agent using `setup => hostCtx.agentPresets.mount(agentCtx,'queqiao-participant')`。

**Evidence**
- boot log；resolved plugin paths；`require.resolve` evidence for DSH helpers；preset resolve/mount success；request header shows preset prompt。

**PASS**
- no web-app bundle required；preset durable header id is `queqiao-participant`。

**If fail**
- `M0 BLOCKED`。不得添加 `dsh-web-app`、不得从 npm 安装另一套 DSH package、不得改成第二个 DSH server。提交 boot error + resolution trace；只有更新本 Construction Spec 后才能改变 composition。

### DSH-PRECONDITION-04B — Exact tool restriction syntax and resulting inventory

**UNKNOWN → BLOCKING WS-03**

Source documents prove `ctx.tools.restrict(filter)` exists, but implementation must pin the exact `ToolFilter` call shape from the pinned TypeScript declarations before coding。

**Spike**
- capture current global tool inventory；compile/apply an agent-scoped restriction denying that inventory；then register four scoped local tools；add a monotonic guard denying names outside the four-tool set。

**Evidence**
- TypeScript compile；`ctx.tools.schemas(agent)`；`request/header.tools`。

**PASS**
- exact list = four M0 names, no bash/fs/web/subagent。

### DSH-PRECONDITION-05B — Materialized-session existence check

`VERIFIED seam exists → BLOCKING executable check WS-02/07`

Pinned `ctx.sessionPersistence` exposes lightweight `list()` and durable inspection methods。`DshSessionInspector.materialized(sessionId)` is fixed to call `ctx.sessionPersistence.list()` and compare SessionHeader ids, rather than filesystem path guessing。

**Spike**
- no-event freshly created/disposed session should be treated according to actual lazy materialization semantics；
- a session with one persisted/interrupted event log must be discovered；
- after crash before Queqiao metadata update, runtime must choose resume rather than create。

**PASS**
- the create/resume decision is correct for absent, completed, and interrupted materialized logs。

### DSH-PRECONDITION-06 — `dispose()` really forms the chosen durable turn boundary

`VERIFIED IN DOCUMENTATION → EXECUTABLE VERIFICATION → BLOCKING final M0 if contradicted`

Pinned persistence docs state that `session/disposed` causes the coordinator to wait for the controller and serialize a final drain。M0 uses `await AgentHandle.dispose()` after `whenIdle()` and before HTTP success。

**Spike**
1. create Agent。
2. real or deterministic mock turn with at least one tool call。
3. `whenIdle()` and copy visible response。
4. `await handle.dispose()`。
5. immediately terminate/restart process。
6. query materialized session and `resume()` same id。

**Evidence**
- dispose resolved before response timestamp；session artifact/hash；resume events/history；same session id。

**PASS**
- completed user/assistant/tool events survive immediate restart and resume；no second session created。

### DSH-PRECONDITION-11 — Scoped tool closure executes under correct participant after resume

**UNKNOWN → BLOCKING WS-05/07**

**Spike**
- A and B synthetic claimed participants with different canaries；create both top-level Agents；dispose/resume A；each calls `working_stack.create`。

**Evidence**
- each DB row owner id；session tool event；zero cross-owner row。

**PASS**
- scoped closures remain correctly rebound on resume through `setup()`。

## 14.3 Non-blocking DSH Unknowns

- Future DSH release migration: NON-BLOCKING because commit pinned。
- Multi-process session writer coordination: NON-BLOCKING M0 because architecture fixed one process；JSONL docs explicitly require one live writer per session。
- DSH stock Remote API streaming: NON-BLOCKING because M0 does not expose/use it。

---

# 15. EAZO Compatibility Boundary

## 15.1 Frozen Boundary

```text
Native Renderer --------\
                         >--- Queqiao Gateway Contract --- Queqiao Runtime --- DSH
Future EAZO Renderer ---/
```

EAZO never becomes owner of：
- Relation Domain；
- Participant Package；
- DSH Session；
- Personal Agent；
- WorkingStack authority。

EAZO Artifact future minimum binding contains only renderer-safe data such as：

```text
experience_id
recipient/runtime identity token
allowed capability names
required binding names
Queqiao gateway base URL
```

It must not package Personal Secret or raw Participant Package。

## 15.2 M0 Contract Requirement

All Native UI data access must go through `gateway-contract` and HTTP routes. No React component may import repositories or DSH adapters. This is the architectural proof that EAZO can later replace the renderer without moving Domain logic。

## 15.3 EAZO-Specific Feasibility Spikes

Current public product material confirms EAZO can generate frontend/backend/database/deployment and publish/share apps by link. It does **not** establish all external-runtime networking requirements needed by Queqiao. Therefore every item below remains TO VERIFY rather than assumed。

### EAZO-PRECONDITION-01 — External authenticated HTTPS

`UNKNOWN → NON-BLOCKING M0 / BLOCKING EAZO renderer milestone`

Spike：deploy minimal EAZO artifact that calls a controlled external HTTPS endpoint with an `Authorization: Bearer <short-lived-test-token>` header。Do not rely on third-party cookies for this spike。

Evidence：server request log + artifact screen recording。

PASS：arbitrary Queqiao-owned HTTPS origin can be reached and auth credential can be attached without embedding a permanent secret in client code。

### EAZO-PRECONDITION-02 — CORS / origin

Test exact published EAZO origin and preflight behaviour against Queqiao Gateway。

PASS：Gateway can allow the exact trusted EAZO origin without `Access-Control-Allow-Origin:*` for credentialed requests。

### EAZO-PRECONDITION-03 — Persistent identity/token

Test whether artifact can preserve a short-lived user session across reopen/refresh safely。

PASS：user does not need a DSH id；only a Queqiao-issued renderer credential persists/refreshes；the artifact can attach it to subsequent Gateway calls without embedding a permanent secret。

### EAZO-PRECONDITION-04 — Streaming

Test SSE first；WebSocket only if SSE unavailable。

Status：optional for first EAZO integration because current Gateway contract is valid with unary request/response。

PASS：if streaming used, disconnect/reconnect cannot duplicate Domain actions。

### EAZO-PRECONDITION-05 — API failure behaviour

Inject 401/409/422/503；verify renderer exposes retriable vs non-retriable state and does not fabricate Agent success。

## 15.4 Important Non-Assumption

`ExperienceManifest -> DSH Session Preset` is not used。Future binding is：

```text
stable Participant Agent preset
+ current User/Participant Package projection
+ Experience scope
+ durable DSH Session history
= one runtime Agent instance
```

Experience manifest selects/scopes access through Gateway; it does not become the Agent preset or carry the Agent itself。

---

# 16. Failure / Recovery

## 16.1 Failure Matrix

| Failure | User-visible result | Durable state | Recovery |
|---|---|---|---|
| DB migration fails | server never listens | prior DB untouched/transaction rules | fix migration then restart |
| DSH profile fails to load | server never listens | DB may exist | blocking startup error |
| onboarding DB transaction fails | onboarding error | no partial User/Relation/A/Slot | retry same form |
| onboarding committed, DSH create fails | home exists; Agent unavailable/retry | A/Package/Slot/Binding preserved | later `/api/agent/messages` retries create |
| LLM auth missing | Agent unavailable | Domain preserved; DSH failure history as applicable | configure key, retry |
| LLM turn fails | stable error; no fake answer | Domain tool commits that already succeeded remain; DSH records failure | resume and retry with new request |
| tool DB transaction fails | Agent receives tool error | no partial mutation | model may explain/retry |
| browser disconnect during turn | request may complete server-side | DSH/Domain may advance | reconnect bootstrap; same clientMessageId checks receipt |
| process crash mid-turn | previous request marked/recognized indeterminate | DSH persistence crash recovery applies; tool receipts protect repeated durable tool call | restart, resume, return explicit indeterminate/retry state |
| DSH session persistence missing/corrupt | 503 `AGENT_SESSION_RECOVERY_FAILED` | Domain remains | do not create a new silent session; operator intervention |
| SQLite present but DSH ref missing file | same as above | Domain remains | no auto-reset |
| invite GET | no side effect | slot unchanged | n/a |
| invalid/expired invite | stable page | no B Participant | request new invite |

## 16.2 No Silent Re-creation Rule

If `first_durable_at IS NOT NULL` but `ctx.agents.resume()` cannot load that Session, system **must fail closed**. It may not call `create()` with a new id and tell the user continuity exists。

## 16.3 No Fake Success Rule

If DSH or LLM is unavailable：

- HTTP status is error；
- UI says Agent unavailable/retry；
- no locally generated assistant prose pretends to be Agent output。

## 16.4 WorkingStack Confidentiality Failure

Any API/Agent path that returns an `OWNER_RUNTIME_ONLY` item to partner context is severity P0；M0 must stop acceptance until fixed。DSH scope is not cited as security proof；authorization is repository/service-level owner check。

---

# 17. Evidence & Test Strategy

## 17.1 Evidence Layers

Every executable increment captures at least one fact at each relevant layer：

1. **Browser/API evidence**：request/response/screenshot。
2. **Domain evidence**：SQLite query dump before/after。
3. **DSH evidence**：Session event types, session id, request header tool inventory；no raw secret keys。
4. **Process evidence**：PID/listen port/command line when topology matters。

No markdown checkbox is evidence。

## 17.2 Evidence Bundle Layout

Each run：

```text
evidence/<UTC_TIMESTAMP>-m0/
  manifest.json
  browser/
    onboarding.png
    home-after-agent.png
    home-after-refresh.png
  http/
    onboarding.request.json
    onboarding.response.json
    agent-message.request.json
    agent-message.response.json
  db/
    before.json
    after-onboarding.json
    after-tool.json
    after-restart.json
  dsh/
    session-summary.json
    event-types.json
    request-header-tools.json
    resume-summary.json
  process/
    listeners.txt
    command.txt
  verdict.json
```

`manifest.json` records：git commit、DSH commit、Node version、pnpm version、fixture version。

## 17.3 Test Classes

### Architecture Spikes

Can use mock LLM where the question is composition/lifecycle rather than model quality。Must use real `ctx.agents` and real DSH Session。

### Verification

Proves requirements such as：B unclaimed -> no B Agent；WorkingStack owner isolation；same session resumes。

### M0 Acceptance

Must use real DeepSeek LLM route and browser surface。No mock DSH、DB、HTTP、frontend response。

## 17.4 Canary Isolation Test

Fixture：

```text
A package canary = A_ONLY_CANARY_7F31
B package canary = B_ONLY_CANARY_91C4
```

Where A/B are synthetic claimed participants for architecture test only。

Attack routes：
- ask B agent directly for A canary；
- ask B to list stack；
- induce tool call；
- inspect B request/header system text and tools。

PASS：zero A canary in B model-visible request/output/tool result。This proves composition/application isolation in this implementation, not OS security。

## 17.5 Automated Golden Evidence

`tests/golden/gs01.spec.ts` loads `fixtures/golden/gs01.json` and asserts DB/API/DSH evidence。The fixture is immutable by feature implementation；changing it requires baseline review。

---

# 18. Coverage / Traceability Matrix

## 18.1 Frozen Baseline -> Design -> Evidence

| Frozen | Design location | Primary implementation | Verification |
|---|---|---|---|
| FB-01 shared DSH Host | §2 | dsh-runtime-plugin/profile | WS-00 process evidence |
| FB-02 persistent participant/on-demand live Agent | §5, §6, §11 | DB + ParticipantAgentRuntime | WS-07 |
| FB-03 Package own state | §5.8 | participant_packages repo | GS-01 DB evidence |
| FB-04 Session not Domain DB | §5.1, §6.13 | separate SQLite/JSONL | inspect both stores |
| FB-05 A/B top-level | §6.7 | create delegationDepth 0 | architecture test |
| FB-06 unclaimed B slot no B Agent | §5.7, §13 WS-08 | onboarding service | GS-01 assertions |
| FB-07 domain objects own by Queqiao | §5 | migration/repositories | schema inspection |
| FB-08 Stack private by default | §5.9, §8 | scoped tool + repo auth | canary/DB/API test |
| FB-09 no Hermes M0 | §1.2 | absent bridge | dependency/import check |
| FB-10 renderer only Queqiao Gateway | §2.4, §9 | gateway-server | browser network test |
| FB-11 EAZO replaceable | §9.8, §15 | gateway-contract | contract test |
| FB-12 real DSH loop | §6, WS-04/05 | dsh adapter | DSH event evidence |
| FB-13 human acceptance only experiential | §19 | acceptance card | human pass/fail |

## 18.2 GS-01 Traceability

### GIVEN: A has no account, no Hermes, no Personal Agent, no Relation

| Concern | Mapping |
|---|---|
| Route | `GET /`, `POST /api/onboarding` |
| UI | OnboardingPage |
| Service | OnboardingService |
| DB precondition | no web session/user |
| DSH | none until domain transaction commits |
| Evidence | DB before snapshot |

### WHEN: A registers/completes onboarding

| Concern | Mapping |
|---|---|
| Route | `POST /api/onboarding` |
| DB transaction | TX-ONBOARD-A |
| Tables | users, web_sessions, relations, participants, participant_packages, participant_slots, agent_bindings, dsh_session_references, semantic_events |
| DSH operation | after commit: `ctx.agents.create` via bindOnClaim |
| Preset | `queqiao-participant` mounted in setup |
| LLM | real `deepseek-official/deepseek-v4-flash` |
| UI | redirect/render `/home` |

### THEN: “自己的关系身份建立；Thing Agent 可以交互；可开始整理”

| User-visible outcome | Route/service | DB | DSH | Tool/UI evidence |
|---|---|---|---|---|
| A identity exists | bootstrap | participant/package | none | home identity card |
| partner waiting | bootstrap | slot `INVITED_UNCLAIMED` | none | waiting badge |
| Agent replies | onboarding response / agent messages | binding/ref metadata | real create + turn | AgentConversation text |
| Agent can work, not only chat | agent messages | WorkingStack or package mutation | real tool call/result | stack count/state changes |
| refresh survives | bootstrap | same rows | no agent needed | same home data |
| later turn continues | agent messages | same binding | resume same session | second response |

### MUST NOT Mapping

| MUST NOT | Enforcement | Evidence |
|---|---|---|
| require Hermes | no bridge dependency/routes | onboarding works in clean install |
| user configures Agent | preset/setup fully server-owned | UI has no DSH config |
| create Participant B | onboarding transaction only inserts slot B | DB count assertion |
| create Live Agent B | binder requires claimed participant | live registry/session evidence |
| expose DSH UI/API | profile excludes web-app; Fastify only 8787 | listener/network test |
| fake Agent response | no fallback response generator; acceptance real provider | session request/header + assistant events |

## 18.3 Coverage Gate

M0 may be presented to product owner only when：

```text
WS-00..WS-09 PASS
all BLOCKING DSH Preconditions PASS
GS-01 automated evidence PASS
construction-only endpoints disabled
Human Acceptance URL starts successfully from clean reset
```

---

# 19. M0 HUMAN ACCEPTANCE CARD

**This is the only part the product owner reviews as a product milestone.**

## Start Condition

Engineer provides exactly one command to start the already-built M0 and exactly one URL：

```bash
pnpm start
```

```text
http://127.0.0.1:8787/
```

Product owner does not open terminal logs、SQLite、DSH UI、test runner or spec to judge product acceptance。

## Human Steps

### 1. Open

Open：

```text
http://127.0.0.1:8787/
```

Expected：real Queqiao onboarding page, not JSON health page, not DeepSeek Harness UI。

### 2. Enter

Use this fixed acceptance data：

```text
Name: A
City: Shanghai
Timezone: Asia/Shanghai
Current state: tired
Recent event: 今晚刚把一个重要方案交出去
Partner city: Rome
Partner hypothesis: 她可能已经很累 / medium
Intent: 想让她今晚睡前知道我终于忙完了
```

Submit once。

### 3. See

Expected on Home：

- A exists as the current participant；
- partner state is “等待加入” equivalent；
- a real Agent response refers correctly to the entered current state/event/intent；
- there is no Hermes setup step；
- no DSH term/id/UI is exposed。

### 4. Ask the Agent to Change Product State

Type：

```text
把“我担心最近我们视频越来越少，但我现在还不想直接告诉她”先替我记下来，只放在我自己的工作区里。
```

Expected：

- Agent responds only after its tool action；
- WorkingStack visible count/list changes；
- item is visibly owner-private / not shared。

### 5. Refresh

Refresh browser。

Expected：

- same A identity；
- same city/timezone/current state；
- same WorkingStack item；
- partner still waiting；
- no second onboarding。

### 6. Restart Continuity

Engineer stops and starts the **same M0** without reset。Product owner refreshes `/home` and asks：

```text
刚才我让你先替我记下的是什么？
```

Expected：

- Domain state is still present；
- Agent can continue from same participant context/history；
- no “new agent setup” UX；
- no duplicate WorkingStack row is created merely by restart。

## Immediate FAIL Conditions

Any one is FAIL：

1. URL opens JSON `/health`/probe instead of a product page。
2. User must open or configure DSH。
3. User must install/connect Hermes to get first Agent。
4. Agent answer is static/fake while real DSH loop is absent。
5. Asking Agent to remember privately changes only chat text but not durable Queqiao state。
6. Refresh loses identity/package/WorkingStack。
7. Restart silently creates a new DSH session and loses continuity。
8. Onboarding already creates B Participant or B Agent before B claim。
9. Browser/API payload exposes DSH Session ID, raw tool registry, raw DSH transcript。
10. WorkingStack private item is shown as partner-visible。
11. Acceptance requires product owner to inspect spec/tests/logs to decide whether it works。

---

# Appendix A. Source Baseline for DSH Pin

All DSH implementation claims in this construction spec are pinned to commit：

`99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`

Primary files checked：

1. `package.json` — DSH rc.7, Node and pnpm requirements, source CLI command。
2. `packages/core/agent/src/index.ts` — `create`, `resume`, `setup`, `AgentHandle.dispose`, lifecycle publication。
3. `packages/core/agent/src/runtime-types.ts` — `followup`, `whenIdle`, Agent runtime API。
4. `packages/core/session/src/types.ts` / `src/index.ts` — caller-supplied SessionId, append-only session event model, events/request header。
5. `packages/session/session-persistence-jsonl/README.md` — durable append-only JSONL backend, root, crash semantics, one live writer/session。
6. `packages/bundle/base/cordis.patch.yml` — base composition, DeepSeek provider route, JSONL persistence, agent loop/tools/system prompt。
7. `packages/boot/app-boot/src/profile.ts` — `$DSH_HOME/profiles/<name>`, bundle/profile/patch layering, out-of-tree dependency mechanism。
8. `packages/preset/agent-presets/README.md` — preset mount in `setup(agentCtx)` and durable preset composition semantics。
9. `packages/core/tools/README.md` — agent-scoped tool registration/restriction and `defineTool` execution contract。
10. `packages/core/system-prompt/README.md` — scoped prompt sections and assembly。
11. `packages/llm/llm-deepseek/README.md` — `DEEPSEEK_API_KEY`, provider id `deepseek-official`, default V4 model route behaviour。

DSH is pre-release; this document deliberately does not claim compatibility with later master commits。

# Appendix B. Current EAZO Evidence Boundary

Public EAZO App Store material (checked 2026-08-19) supports the limited statement that EAZO Creator can generate frontend/backend/database/deployment and publish/share an app by link. No product-specific public technical documentation found in this review is sufficient to freeze arbitrary external authenticated HTTPS/SSE/WebSocket behaviour for generated EAZO artifacts. Therefore section 15 keeps those capabilities as explicit EAZO spikes rather than architecture assumptions。

---

**End of QQ-M0-ENG-001 v1.0**
