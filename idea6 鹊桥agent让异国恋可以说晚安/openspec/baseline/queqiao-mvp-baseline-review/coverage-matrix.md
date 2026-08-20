我是全部冻结结论的编号表：每条结论对应哪个黄金场景、哪个 milestone、当前 M0 工单做不做。要查「这件事还算不算数」或开新 change 之前对照编号时读我。只想演某一个 GS 故事、或已经拿着 BL 号在写那一条时，去读 golden-scenarios 或那张施工单，别把整张表当工单。

Implementation 列是对照 `ship-m0-first-thing-agent` 的：`M0 (ship-m0-first-thing-agent)` 表示该条的 M0 切片必须在第一张施工单里成立；`NOT IN M0` 表示已覆盖、本张工单不实现。改 Implementation 不等于改冻结结论。

# 1. Baseline Coverage Matrix

## 1.1 产品、参与者与入口

| ID | 不可再分的冻结结论 | Acceptance Coverage | Milestone | Implementation |
| ------ | ----------------------------------------------------------------------- | ------------------- | --------- | --- |
| BL-001 | 用户没有 Personal Agent 也必须能够直接进入鹊桥。 | GS-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-002 | A 完成 onboarding 后，创建一个已认领的 Participant A。 | GS-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-003 | A 完成 onboarding 后，创建 Participant Package A。 | GS-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-004 | B 在接受邀请前只存在为 `INVITED_UNCLAIMED` Participant Slot。 | GS-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-005 | B 未认领前不得创建一个虚构的 Participant B。 | GS-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-006 | B 未认领前不得创建 Live Agent B。 | GS-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-007 | B 完成 onboarding 后才创建 Participant B。 | GS-03 | M2 | NOT IN M0 |
| BL-008 | B 完成 onboarding 后才创建 Participant Package B。 | GS-03 | M2 | NOT IN M0 |
| BL-009 | 每个已认领 Participant 都有自己独立的 Participant Package。 | GS-03/06 | M2/M4 | NOT IN M0 |
| BL-010 | External Thing Agent 在完全没有 Hermes 的情况下就是完整可用产品。 | GS-01~06/08 | M0~M5 | M0 (ship-m0-first-thing-agent) |
| BL-011 | Hermes / Personal Agent 是后续增强来源，不是 Thing Agent 成立的前提。 | GS-01/07 | M0/M6 | M0 (ship-m0-first-thing-agent) |
| BL-012 | Web App 是人看到、点击、说话、播放 Artifact、查看状态和回放的交互表面。 | GS-01~08 | 全部 | M0 (ship-m0-first-thing-agent) |
| BL-013 | 多方 Agent 协作和关系任务在 Web App 后面的 Relation Runtime 中执行。 | GS-03/04/07 | M2/M3/M6 | NOT IN M0 |

---

## 1.2 DSH Runtime 映射

| ID | 不可再分的冻结结论 | Coverage | Milestone | Implementation |
| ------ | --------------------------------------------------------------------------- | ----------- | --------- | --- |
| BL-014 | 第一版使用一个共享 DSH Host。 | SP-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-015 | Queqiao Runtime Profile 定义整个 Agent Host 的运行组合。 | FP-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-016 | Queqiao Participant Preset 定义 Participant Agent 的 prompt。 | FP-01/SP-02 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-017 | Participant Preset 定义 Participant Agent 的 tools。 | FP-01/SP-02 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-018 | Participant Preset 定义 Participant Agent 的 services。 | FP-01/SP-02 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-019 | Participant Preset 定义 Participant Agent 的 runtime policy。 | SP-02 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-020 | Participant Package 描述“这个具体的人当前是谁、知道什么、处于什么状态”。 | GS-01/06 | M0/M4 | M0 (ship-m0-first-thing-agent) |
| BL-021 | Live DSH Agent Instance 只在实际需要运行时出现。 | GS-01/03/08 | M0/M2/M5 | M0 (ship-m0-first-thing-agent) |
| BL-022 | Participant 是长期对象。 | GS-08 | M5 | NOT IN M0 |
| BL-023 | Live Agent Instance 是短生命周期计算对象。 | GS-08 | M5 | NOT IN M0 |
| BL-024 | 新 Participant 第一次运行使用 create。 | FP-02/SP-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-025 | 已存在 Participant 后续运行使用 resume。 | FP-02/SP-03 | M5 | NOT IN M0 |
| BL-026 | Participant 所需 Package 数据在 Agent publication 前注入其 scoped runtime。 | FP-02/SP-02 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-027 | Agent 完成工作或 idle 后可以 dispose。 | FP-02/SP-03 | M0/M5 | M0 (ship-m0-first-thing-agent) |
| BL-028 | dispose 不代表 Participant 被删除。 | GS-08 | M5 | NOT IN M0 |
| BL-029 | A 与 B 是两个独立顶层 Participant Agent。 | SP-01/GS-03 | M2 | M0 spike (SP-01); GS-03 产品路径 NOT IN M0 |
| BL-030 | Agent B 不是 Agent A 的 subagent。 | SP-01 | M2 | M0 spike (SP-01); GS-03 产品路径 NOT IN M0 |
| BL-031 | A 与 B 使用独立 DSH Session。 | SP-01/GS-06 | M2/M4 | M0 spike (SP-01); GS-03/06 产品路径 NOT IN M0 |
| BL-032 | DSH Session 保存该 Agent 的运行与交互历史。 | FP-03 | M5 | NOT IN M0 |
| BL-033 | DSH Session 不作为鹊桥 Domain 的总数据库。 | GS-08 | M5 | NOT IN M0 |
| BL-034 | Queqiao Domain 不依赖 DSH 的内部数据模型作为权威业务状态。 | GS-08 | M5 | NOT IN M0 |
| BL-035 | DSH 通过 adapter 实现 `ParticipantAgentPort`。 | SP-02 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-036 | Relation Domain 不能直接依赖 DSH 类型。 | SP-02 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-037 | 未来替换 Harness 时，Relation Domain Contract 不随之改写。 | SP-02 | M0 | M0 (ship-m0-first-thing-agent) |

DSH 当前官方接口已经明确提供 `ctx.agents.create()`、`resume()`、创建前的 `setup` scoped world，以及由创建者持有的 `dispose()`；`dispose()` 会停止 loop、注销 live agent 并释放 scoped world。 ([GitHub][1])

---

## 1.3 鹊桥权威 Domain Data

| ID | 不可再分的冻结结论 | Acceptance Coverage | Milestone | Implementation |
| ------ | ------------------------------------------------------------------------------------- | ------------------- | --------- | --- |
| BL-038 | User Account 属于 Queqiao Domain。 | GS-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-039 | Relation 属于 Queqiao Domain。 | GS-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-040 | Participant / Participant Slot 属于 Queqiao Domain。 | GS-01/03 | M0/M2 | M0 (ship-m0-first-thing-agent) |
| BL-041 | Participant Package 属于 Queqiao Domain。 | GS-01/06/08 | M0/M4/M5 | M0 (ship-m0-first-thing-agent) |
| BL-042 | Artifact 属于 Queqiao Domain。 | GS-02/03 | M1/M2 | NOT IN M0 |
| BL-043 | SemanticEvent / RelationEvent 属于 Queqiao Domain。 | GS-03/06/08 | M2/M4/M5 | NOT IN M0 |
| BL-044 | HeartbeatTask / ReleaseCondition 属于 Queqiao Domain。 | GS-02/04 | M1/M3 | NOT IN M0 |
| BL-045 | NightEntry / ExperienceProjection 属于 Queqiao Domain。 | GS-08 | M5 | NOT IN M0 |
| BL-046 | Participant Package 是鹊桥 Runtime 可用 participant state 的 authoritative source。 | GS-01/08 | M0/M5 | M0 (ship-m0-first-thing-agent) |
| BL-047 | DSH Session 不是 Participant Package 的 authoritative source。 | GS-08 | M5 | NOT IN M0 |
| BL-048 | DSH Session 不是 Artifact 的 authoritative source。 | GS-08 | M5 | NOT IN M0 |
| BL-049 | DSH Session 不是 HeartbeatTask 的 authoritative source。 | GS-04/08 | M3/M5 | NOT IN M0 |
| BL-050 | DSH Session 不是 RelationEvent 的 authoritative source。 | GS-08 | M5 | NOT IN M0 |
| BL-051 | 一个共同 SemanticEvent 可以分别进入 A 与 B 的状态增长。 | GS-06 | M4 | NOT IN M0 |
| BL-052 | 中央 Runtime 可以保存事件 ID、时间、actor、artifact、delivery、ack、task transition。 | GS-03/06 | M2/M4 | NOT IN M0 |
| BL-053 | 中央 Runtime 不保存唯一的“这件事对两个人意味着什么”。 | GS-06 | M4 | NOT IN M0 |
| BL-054 | A 可以形成自己的 event interpretation。 | GS-06 | M4 | NOT IN M0 |
| BL-055 | B 可以形成与 A 不同的 event interpretation。 | GS-06 | M4 | NOT IN M0 |
| BL-056 | A 的 interpretation 不得覆盖 B 的 interpretation。 | GS-06 | M4 | NOT IN M0 |
| BL-057 | B 的 interpretation 不得覆盖 A 的 interpretation。 | GS-06 | M4 | NOT IN M0 |

DSH 官方把 Session 定义为该 Agent 交互的 append-only `SessionEvent` log，并支持持久化后重新载入；JSONL 与 SQLite persistence 都已有正式接口。它适合作为 Agent execution history，但鹊桥的 Relation/Package/Artifact/Task 因而继续使用自己的 Domain Store。 ([GitHub][1])

---

## 1.4 数据信任与隐私

| ID | 不可再分的冻结结论 | Acceptance Coverage | Milestone | Implementation |
| ------ | --------------------------------------------------------------------------------- | ------------------- | --------- | --- |
| BL-058 | Shared Relation Fact 按关系授权可以被双方使用。 | GS-03/06 | M2/M4 | NOT IN M0 |
| BL-059 | Participant Runtime Projection 可以被 Queqiao Runtime 使用。 | GS-01/06 | M0/M4 | M0 (ship-m0-first-thing-agent) |
| BL-060 | Participant Runtime Projection 不等于自动向对方公开。 | GS-05 | M4 | NOT IN M0 |
| BL-061 | Working Stack 可以由用户主动托付给 Queqiao Runtime。 | GS-05 | M4 | NOT IN M0 |
| BL-062 | Working Stack 默认不向对方 Participant 公开。 | GS-05 | M4 | NOT IN M0 |
| BL-063 | Working Stack 可以被本人的 Thing Agent 用于工作。 | GS-05 | M4 | NOT IN M0 |
| BL-064 | Working Stack 只有经过明确 share/approval transition 才能成为对方可见信息。 | GS-05 | M4 | NOT IN M0 |
| BL-065 | Personal Secret 不进入 Queqiao Participant Package。 | GS-07 | M6 | NOT IN M0 |
| BL-066 | Personal Secret 不进入 Queqiao Relation Store。 | GS-07 | M6 | NOT IN M0 |
| BL-067 | Personal Secret 不进入 DSH Session。 | GS-07 | M6 | NOT IN M0 |
| BL-068 | Personal Secret 保留在外部 Personal Agent 的 trust domain。 | GS-07 | M6 | NOT IN M0 |
| BL-069 | 需要 Secret 的计算发生在 Personal Agent 一侧。 | GS-07 | M6 | NOT IN M0 |
| BL-070 | Personal Agent 向鹊桥返回的是受约束的 Domain Envelope，不是原始记忆。 | GS-07 | M6 | NOT IN M0 |
| BL-071 | `PersonalAgentBridge` 不读取 Hermes 的内部 memory schema。 | SP-07/GS-07 | M6 | NOT IN M0 |
| BL-072 | Personal Agent 可以使用自己的 private context 和 skills 进行 reasoning。 | GS-07 | M6 | NOT IN M0 |
| BL-073 | Personal Agent 可以输出 proposal。 | GS-07 | M6 | NOT IN M0 |
| BL-074 | Personal Agent 不能直接 commit 一项关系行动。 | GS-07 | M6 | NOT IN M0 |
| BL-075 | 多 Agent 协商产生的 joint proposal 仍然不是最终行动。 | GS-07 | M6 | NOT IN M0 |
| BL-076 | 最终对现实关系产生作用的 share/send/commit 必须有人类授权。 | GS-02/05/07 | M1/M4/M6 | NOT IN M0 |
| BL-077 | DSH per-agent scope 只用于同进程能力组合，不作为 Personal Secret 的安全边界。 | SP-04 | M4/M6 | NOT IN M0 |
| BL-078 | 两个 Agent 使用同一 LLM provider 只代表逻辑会话分离，不代表 provider 级私密隔离。 | SP-06 | M4/M6 | NOT IN M0 |

DSH 官方明确写明 agent scopes 是 **trusted same-process registrations**，不是 sandbox，也不建立安全权限层级。 ([GitHub][2])

---

## 1.5 Heartbeat / 生命周期 / Replay

| ID | 不可再分的冻结结论 | Acceptance Coverage | Milestone | Implementation |
| ------ | ------------------------------------------------------------------------------------ | ------------------- | --------- | --- |
| BL-079 | Heartbeat 是 Queqiao Domain 中的 durable relation task。 | GS-02/04 | M1/M3 | NOT IN M0 |
| BL-080 | Heartbeat 不是一个持续运行的 LLM loop。 | GS-04 | M3 | NOT IN M0 |
| BL-081 | 等待条件期间不保持 Live Participant Agent。 | GS-04/08 | M3/M5 | NOT IN M0 |
| BL-082 | 确定性的时间、状态和授权条件由 Runtime 判定。 | GS-04 | M3 | NOT IN M0 |
| BL-083 | 只有需要理解、生成或选择时才 instantiate/resume Agent。 | GS-04 | M3 | NOT IN M0 |
| BL-084 | 新状态可以让尚未执行的 Heartbeat 失效。 | GS-04 | M3 | NOT IN M0 |
| BL-085 | 新状态可以让尚未执行的 Heartbeat 延后。 | GS-04 | M3 | NOT IN M0 |
| BL-086 | 新状态可以让尚未执行的 Heartbeat 改变表达形式。 | GS-04 | M3 | NOT IN M0 |
| BL-087 | 完成的互动必须写 RelationEvent。 | GS-03/04 | M2/M3 | NOT IN M0 |
| BL-088 | 完成的互动可以更新对应 Participant Package。 | GS-03/06 | M2/M4 | NOT IN M0 |
| BL-089 | 首版不依赖 24 小时常驻 Agent。 | GS-01~04/08 | M0~M5 | M0 (ship-m0-first-thing-agent) |
| BL-090 | 首版不以后台 scheduler 作为成立前提。 | GS-04 | M3 | NOT IN M0 |
| BL-091 | 后续 scheduler/queue 可以触发同一个 Domain Task。 | 后续 | — | NOT IN M0 |
| BL-092 | HeartbeatTask 不映射为 DSH subagent lifecycle。 | SP-08 | M3 | NOT IN M0 |
| BL-093 | Raw DSH Session Trace 用于开发调试与工程证据。 | GS-08 | M5 | NOT IN M0 |
| BL-094 | Raw DSH Session Trace 不直接展示给情侣。 | GS-08 | M5 | NOT IN M0 |
| BL-095 | Relationship Replay 从 allowlisted Domain Events、Artifacts 与安全 Projection 构造。 | GS-08 | M5 | NOT IN M0 |
| BL-096 | Relationship Replay 不是“原始 DSH replay 再字符串脱敏”。 | GS-08 | M5 | NOT IN M0 |
| BL-097 | Agent dispose 后，用户第二天仍能感受到 Participant 持续存在。 | GS-08 | M5 | NOT IN M0 |
| BL-098 | Host restart 后，Relation history 必须持续存在。 | GS-08 | M5 | NOT IN M0 |
| BL-099 | Host restart 后，Participant Package 必须持续存在。 | GS-08 | M5 | NOT IN M0 |
| BL-100 | Host restart 后，Agent 可以根据 Package + persisted Session 恢复。 | GS-08/SP-03 | M5 | NOT IN M0 |

---

## 1.6 公网边界

| ID | 不可再分的冻结结论 | Coverage | Milestone | Implementation |
| ------ | --------------------------------------------------- | -------- | --------- | --- |
| BL-101 | 用户浏览器只连接 Queqiao Web/API。 | S-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-102 | Queqiao 自己承担帐号、Relation、invite 与用户授权。 | GS-01/03 | M0/M2 | M0 (ship-m0-first-thing-agent) |
| BL-103 | DSH Host 位于 Queqiao 后端内部边界。 | S-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-104 | 公网用户不得直接访问 stock DSH Web/API。 | S-01 | M0 | M0 (ship-m0-first-thing-agent) |
| BL-105 | DSH `trustedHosts` 不被视作鹊桥用户认证系统。 | S-01 | M0 | M0 (ship-m0-first-thing-agent) |

这一条不是预防性设计：当前 DSH 官方文档明确说 Web/API trust fence 是 reachability/DNS-rebinding 防护，**不是 authentication**，并且远程认证层仍未由 stock Web carrier 提供。 ([GitHub][3])

---
