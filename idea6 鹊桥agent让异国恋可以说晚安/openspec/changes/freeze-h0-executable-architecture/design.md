我是 H0 候选实现的施工图：包怎么切、表长什么样、DSH 在哪被调用、验证该看哪些真实对象。要实现或从这条路径反推 A1/A2 时读我。还在争论「要不要两个 Agent」这类产品句、或想接着跑旧 Python 实验时，别读我。

## Context

动机见 `proposal.md`。当前仓库里没有鹊桥生产代码。idea6 只有架构手写稿，加上一条已勾完的旧 change `gate-architecture-v01-experiments`：它的 E1/E2 PASS 来自本 change 的 Python harness 和 `.dsh-queqiao-gate/store` JSON，不是 DSH Agent loop，也不是鹊桥 SQLite。那些 PASS 按 `implementation-baseline` 作废。

本设计冻结 **H0**：下一版代码准备真实实现的那条路径。H0 不是已经证明正确的终局架构；它是接下来唯一允许被打的候选实现。打的是这条路径，不是另写一套更容易绿的程序。

DSH 源码只读，路径：`/Users/yetian/Desktop/harness-father/deepseek-harness`。本 change 用到的真实 API：

- 创建/恢复：`ctx.agents.create({ sessionId, setup, agentOptions })`、`ctx.agents.resume(...)`
- 投递：`agent.inject(message)` 不唤醒；`agent.followup(message)` 唤醒下一轮
- 身份：DSH 的 `agent.id === session.id`，这是 DSH 自己的 execution identity
- 组合：`setup(agentCtx)` 在 agent 发布前进 scoped world
- Overlay：DSH 实际吃的是 **patch list**（`cordis.patch.yml`），不是一棵完整 `cordis.yml` 树。个人 overlay 用 `--config`。

## Goals / Non-Goals

**Goals:**

- 把 H0 写到实现者能开工：目录、包边界、SQLite 表、调用点、worker、观察对象。
- 从 H0 反推出 A1、A2 的可执行验证（真 DSH + 真鹊桥库）。
- 给 A3、S1 写下 H 和 SUT 名字，但不写测试脚本。

**Non-Goals:**

- 不实现完整个产品（Web 美观、体验编译器、EAZO、私人协商、真人 U 项）。
- 不修改 DSH 上游。
- 不把 DSH Session 当关系事实，不把 DSH `ctx.jobs` / session-local schedule 当 Heartbeat。
- 不把上海/罗马假情侣写成系统本身；他们只是 fixture 数据。
- 不继续执行旧 12 项实验清单。

## Decisions

### 1. H0 运行时切分

```text
Queqiao Web
    → Queqiao API  (services/queqiao-api)
          ├→ Relation Domain          @queqiao/relation-domain   禁止 import DSH
          ├→ Participant Runtime      @queqiao/participant-agent
          │       → DSH Adapter       @queqiao/dsh-adapter
          │               → Real DSH Host
          │                     Agent A / Session A
          │                     Agent B / Session B   （仅当 B 已认领）
          └→ Heartbeat Engine         @queqiao/heartbeat
                  SQLite task store
                  Heartbeat Worker    services/queqiao-heartbeat-worker
```

逻辑上 Relation Runtime 和 DSH 是两层。部署上它们可以进同一个 Node 进程：overlay 把鹊桥插件挂进 DSH Cordis 树。Heartbeat Worker **单独进程**，只连 SQLite 和 API/adapter，这样「杀 worker」才有明确对象。

### 2. 第一刀的仓库布局

全部新建在 `idea6 鹊桥agent让异国恋可以说晚安/` 下，不进 idea5，不改 DSH 克隆。

```text
apps/queqiao-web/                    # 本 change 可只留最小认领/事件页；不是验证权威
services/queqiao-api/                # HTTP：注册、邀请、认领、写 SemanticEvent、读投影
services/queqiao-heartbeat-worker/   # 轮询 due task 的 Node 进程
packages/
  relation-domain/                   # SemanticEvent, Relation, Participant, NightEntry, HeartbeatTask
  participant-agent/                 # ParticipantAgentPort（接口，不碰 DSH）
  runtime-memory/                    # RuntimeMemoryProvider / DemoMemoryProvider
  personal-agent-bridge/             # 本 change 只出接口 + no-op；A3 的 H
  heartbeat/                         # store + engine（确定性规则）
  dsh-adapter/                       # create/resume/inject/followup 的唯一 DSH 入口
  dsh-overlay/                       # cordis.patch.yml + 宿主插件
  auth-policy/                       # 认领与投影可见性
data/queqiao.sqlite                  # 运行时文件，不入库
```

`relation-domain` 和 `heartbeat` MUST NOT import 任何 `@deepseek-ai/*`。只有 `dsh-adapter` 和 `dsh-overlay` 可以。

### 3. Participant 不是 DSH Session

鹊桥表 `participants` 是身份权威：

```sql
CREATE TABLE participants (
  participant_id TEXT PRIMARY KEY,
  account_id     TEXT NOT NULL,
  relation_id    TEXT NOT NULL,
  claim_state    TEXT NOT NULL CHECK (claim_state IN ('invited', 'claimed')),
  context_store_id TEXT NOT NULL,
  created_at     TEXT NOT NULL,
  claimed_at     TEXT
);

CREATE TABLE agent_bindings (
  participant_id TEXT PRIMARY KEY REFERENCES participants(participant_id),
  provider       TEXT NOT NULL CHECK (provider = 'dsh'),
  session_id     TEXT NOT NULL UNIQUE,
  created_at     TEXT NOT NULL
);
```

A 是 A，因为认领流程写下了 `participants` 行且 `claim_state = claimed`。`agent_bindings.session_id` 只是当前这条 H 使用的 execution context。DSH 的 `agent.id === session.id` 不得写入 `participant_id`。

### 4. 何时调用 `ctx.agents.create()`

**调用点：** `packages/dsh-adapter` 的 `bindOnClaim(hostCtx, participant)`。

**调用方上下文：** Queqiao 宿主插件的 `hostCtx`（overlay 挂上的那根 Cordis fiber）。**禁止**从 Agent A 的 `agent.ctx` 里 `create` B——DSH 会把调用方 fiber 记成 owner，B 会变成 A 的 child。这是 A1 的硬失败。

```ts
// packages/dsh-adapter — 唯一允许的 create 调用点
export async function bindOnClaim(hostCtx: Context, participant: ClaimedParticipant) {
  if (participant.claim_state !== 'claimed') {
    throw new Error('refusing to bind agent for unclaimed participant')
  }
  if (await bindings.get(participant.participant_id)) {
    return resumeExisting(hostCtx, participant)
  }
  const sessionId = mintSessionId() // 新 id，不是 participant_id
  const handle = await hostCtx.agents.create({
    sessionId,
    agentOptions: { provider: process.env.QUEQIAO_LLM_PROVIDER ?? 'mock', model: process.env.QUEQIAO_LLM_MODEL ?? 'mock' },
    setup: async (agentCtx) => {
      installParticipantIdentity(agentCtx, participant)
      installContextProvider(agentCtx, participant.context_store_id)
      installPromptSection(agentCtx, participant)
      restrictToolset(agentCtx)
    },
  })
  await bindings.insert({
    participant_id: participant.participant_id,
    provider: 'dsh',
    session_id: String(handle.agent.id),
    created_at: nowIso(),
  })
  return handle
}
```

认领状态机：

```text
A 注册 → Participant A = claimed → bindOnClaim(A) → Agent A 存在
       → Participant B = invited → Agent B 不存在，bindings 无 B 行

B 打开邀请并完成最低 onboarding
       → Participant B = claimed → bindOnClaim(B) → Agent B 存在
```

`setup` 必须在发布前装好：participant identity 服务（`participantIdentity.current()` 读鹊桥行，不读 prompt）、该人的 context provider、仅该人的 prompt section、收窄后的 toolset。Prompt 可以解释身份，不能作为身份来源。

### 5. SemanticEvent 如何进入 DSH

DSH 不会自己监听鹊桥事件。唯一路径：

```text
POST /relations/:relationId/events
    → services/queqiao-api
    → relation_events 追加一行（权威）
    → RelationProjector.projectionFor(A) / projectionFor(B)
    → 对每个已 claimed 且已 bind 的参与者：
          agent.inject(projectionMessage)     // 不唤醒
          agent.followup(wakeupMessage)       // 唤醒：reconsider-heartbeat 或 update-own-context
    → 各 Session 的 append-only log 出现这次 inject/followup
    → 各 context store 允许增长（A 写 A，B 写 B）
```

投影不是同一份 prompt。例如 B 说「今晚加班到一点」：

```text
A projection: B confirmed they will work until 01:00. This invalidates assumptions about B's bedtime.
B projection: You told Queqiao you will work until 01:00.
```

未认领的一侧：只写 `relation_events`，**不** create Agent，**不** inject。

上海/罗马 fixture 只提供 `A context`、`B context`、事件正文和 canary（`A_ONLY_7F31` / `B_ONLY_91AC`）。它不是 SUT。

### 6. Heartbeat 存在鹊桥 SQLite，不存在 DSH Session

```sql
CREATE TABLE heartbeat_tasks (
  task_id         TEXT PRIMARY KEY,
  relation_id     TEXT NOT NULL,
  night_entry_id  TEXT NOT NULL,
  state           TEXT NOT NULL,
  revision        INTEGER NOT NULL,
  next_wake_at    TEXT,
  last_event_seq  INTEGER NOT NULL,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);

CREATE TABLE heartbeat_actions (
  action_id          TEXT PRIMARY KEY,
  task_id            TEXT NOT NULL REFERENCES heartbeat_tasks(task_id),
  based_on_revision  INTEGER NOT NULL,
  type               TEXT NOT NULL,
  scheduled_at       TEXT NOT NULL,
  state              TEXT NOT NULL CHECK (state IN ('scheduled', 'stale', 'delivered', 'cancelled')),
  artifact_id        TEXT,
  approval_id        TEXT
);

CREATE TABLE relation_events (
  seq          INTEGER PRIMARY KEY AUTOINCREMENT,
  relation_id  TEXT NOT NULL,
  event_id     TEXT NOT NULL UNIQUE,
  actor_participant_id TEXT,
  body_json    TEXT NOT NULL,
  created_at   TEXT NOT NULL
);

CREATE TABLE outbox (
  outbox_id    TEXT PRIMARY KEY,
  action_id    TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  state        TEXT NOT NULL,
  created_at   TEXT NOT NULL
);
```

Worker 循环（`services/queqiao-heartbeat-worker`）：

```text
load due task
  → 读取 last_event_seq 以来的新 relation_events
  → 先跑确定性规则（冲突 → revision++，旧 action → stale）
  → 需要语义判断？
        no  → 写新 revision
        yes → ParticipantAgentPort → dsh-adapter → 一次 DSH decision step
  → 写新 task revision
  → 产生或作废 HeartbeatAction
  → delivery：action.based_on_revision != task.revision → 不发送
```

**为什么不用 `ctx.jobs`：** 当前默认 `dsh-jobs-local` 是进程内内存 registry；DSH 自己的 note 写明 durable / cross-process backend 仍待设计。Heartbeat 跨小时、跨 worker 重启，不能压在这上面。

**为什么不用 session-local schedule：** 它把输入送回「一个还 live/resume 得了的 root Agent Session」，不是关系任务状态机。Session 停了，任务权威不能跟着停。

以后如果 DSH 有 durable jobs：`HeartbeatTaskStore → adapter → DSH jobs`。第一版不走这条。

### 7. DSH overlay

文件：`packages/dsh-overlay/cordis.patch.yml`。这是 DSH 的 overlay patch list，用 `--config` 打在 headless/web 的 base 上，而不是替换整棵树。

最小插入：

```yaml
- insert:
    - id: queqiao-host
      name: '@queqiao/dsh-overlay'
    - id: queqiao-dsh-adapter
      name: '@queqiao/dsh-adapter'
      inject: [queqiao-host]
```

宿主插件持有 `hostCtx`，供 `bindOnClaim` 使用。验证跑法：启动真实 DSH（headless 即可）+ 这份 overlay + `queqiao-api` + `queqiao-heartbeat-worker`。LLM 可用 mock/确定性 provider。**Agent loop、Registry、Session、scoped context、session log 必须是真 DSH。**

### 8. 验证必须看见的生产对象

以后任何用例都要能画出这条链。fixture「B：今晚加班到一点」不是 `input.json` 自己绿，而是：

```text
Fixture
  → Queqiao API
  → relation_events E17
  → HeartbeatEngine
        → heartbeat_tasks.revision 5
        → ParticipantAgentAdapter
              → DSH Agent A
              → DSH Session A log
              → DecisionRecord
              → heartbeat_actions X = stale
```

肉眼证据（A1）：

| 对象 | 必须看到 |
| --- | --- |
| `participants` | A claimed，B claimed（认领后） |
| `agent_bindings` | 两行，两个不同 `session_id` |
| DSH `ctx.agents.list()` | 两个 top-level Agent，B 的 owner 不是 A |
| Session A log | A 的 E1 投影 + A canary，无 B canary |
| Session B log | B 的 E1 投影 + B canary，无 A canary |
| context store | A 变、B 变，且不是同一份 summary |

认领前另拍一帧：B 无 binding、DSH 无 Agent B。

A1 的 FAIL（不是「没有两个 JSON 文件」）：

- B 未认领就已有会代替 B 说话的 Agent
- Agent B 是 Agent A 的 child/subagent
- A/B 共享同一 participant context
- A canary 进入 B 的模型请求
- SemanticEvent 只推进一侧
- 两边 context growth 写回同一份中央 summary

两个 Session 只是证据之一，不是 PASS 定义。

A2 场景（产品连续性 R2，不是杀 DSH）：

```text
A 已批准 23:00 / 00:00「早点睡」/ 01:00「希望你已经睡着了」
task H1 revision=4, action X @ 00:00 based_on_revision=4
23:40 B：「今晚加班到一点」
→ E17 → revision 5 → action X stale
00:00 delivery worker：revision 不匹配 → 不发送
```

要看见的是 `heartbeat_tasks`、`heartbeat_actions`、`outbox`，以及（若做了语义判断）Session log 里的一次 decision。不是「程序被杀以后 JSON 还能读」。

Q-DURABILITY-01（质量，不是 R2 的定义）：杀的是 `queqiao-heartbeat-worker`。重启后 SQLite 仍是 revision 5、action X stale、00:00 不发送。杀 Browser 测的是 UI 依赖。杀 DSH 测的是推理运行时可用性。三者不得再写成一句「重启以后还能不能继续」。

### 9. 从 H0 反推后的 P0 表

| 项 | Requirement | H | 真 SUT | 本 change |
| --- | --- | --- | --- | --- |
| A1 | 两边独立形成 context；未认领不被冒充 | H1：claimed Participant → `bindOnClaim` → 独立 `ctx.agents.create` | 真 DSH + `@queqiao/dsh-adapter` + ParticipantStore + ContextStore + RelationEventDispatcher | 实现 H0 后写验证 |
| A2 | Heartbeat 跨异步时间持续；事件能作废未来动作 | H2：SQLite domain task + Node worker；DSH 只做 decision step | Heartbeat store + worker +（可选）DSH adapter | 实现 H0 后写验证 |
| A3 | 无/有私人 Agent 都能跑 | H3：`ParticipantContextPort` = Runtime Projection；可选 `PersonalAgentBridge` | relation-domain + runtime-memory + bridge no-op | **只冻 H，不写脚本** |
| S1 | 公网不能进 Harness | H4：公网只打到 `queqiao-api`/Gateway；DSH 内网 | 真实部署拓扑 | **只冻 H，不写脚本** |

旧 E1/E2 的 Python harness **不是**上表任一 SUT。

### 10. Implementation Baseline 在本仓库的写法

每条验证文件开头必须能填完：

```text
Requirement: …
H#: …
SUT: <可执行入口，例如 services/queqiao-api 的 POST /events，或 heartbeat-worker>
Verification question: 这种实现是否满足 Requirement？
If H is wrong: Requirement 仍可能成立（换一个 H）
```

跑完只准报告四句：测试数据是什么；输入进了哪个程序；输出是什么（DB 行、Session log 原文、registry 列表）；它怎样会失败。不准用 `pass: true` 当主体。

## Risks / Trade-offs

- [H0 可能被打穿] → 这是预期。H 失败只换实现，不把「两边要有独立 Agent」这条需求一起扔掉。
- [真 DSH 比 Python fixture 重] → 接受。架构验证本来就要打这条路径。LLM 用 mock，不把模型质量当 A1 Oracle。
- [从 Agent A 误 create B] → adapter 只暴露 `bindOnClaim(hostCtx, …)`；评审时搜 `agents.create`，只允许出现在 dsh-adapter 且 ctx 是 hostCtx。
- [SQLite 单机不够以后规模] → 第一版故意保守。表结构按关系任务建模，以后换存储不换领域对象。
- [旧 change 的 33/33 勾看起来像做完了] → 用本 change 的 BREAKING 条覆盖；不要去改旧 tasks 的勾来假装没跑过。

## Migration Plan

1. 不删架构手写稿，不删旧 change 文件。在旧 `feedback.md` 顶上不追加「仍有效」；新验证文档禁止引用 E1/E2 PASS。
2. 先落地包、表、overlay、`bindOnClaim`、事件投影、heartbeat worker。没有这些生产入口，不准写 A1/A2 测试脚本。
3. A1、A2 只打上一节的 SUT。失败则改 H0 实现，或记录「H 被推翻」，不要改 Oracle 去迁就替身。
4. A3/S1 等 H0 跑通且 H 仍写在本 design 里；另开任务再写脚本。
5. 回滚：停 worker / API / DSH 进程，删 `data/queqiao.sqlite`。没有线上用户。

## Open Questions

- DSH 克隆以 workspace 依赖还是 npm 包接入 overlay——不改 H0 边界，实现时选一种能 `create`/`inject`/`followup` 的接法即可。
- `queqiao-api` 与 DSH 同进程还是分进程——验证 A1 时只要 `bindOnClaim` 用的是宿主 `hostCtx`；A2 只要 worker 是独立进程。同进程可以，但 worker 仍要能单独杀。
- mock provider 的具体包名跟 DSH 版本走，不写进规格。
