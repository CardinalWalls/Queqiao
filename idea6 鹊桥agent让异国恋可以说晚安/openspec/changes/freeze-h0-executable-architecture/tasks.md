我是 H0 落地和 A1/A2 反推验证的施工清单。apply 本 change、或要看先建库还是先写测试时读我。还在改规格句子、或想接着跑旧 Python harness 时，别读我。

## 1. 作废旧证据

- [x] 1.1 在已归档的 `openspec/changes/archive/2026-08-19-gate-architecture-v01-experiments/feedback.md` 顶部加作废说明（E1/E2 PASS 不得再当架构证据）
- [x] 1.2 确认根 `AGENTS.md` 已把活动线改成 idea6，并写明旧 E1/E2 无效
- [x] 1.3 写 idea6 自己的 `AGENTS.md`：H0 change 在哪、DSH 只读、没有生产路径不准写架构测试脚本

## 2. 脚手架

- [ ] 2.1 在 idea6 下建 `packages/`、`services/queqiao-api/`、`services/queqiao-heartbeat-worker/`、`apps/queqiao-web/`、`data/` 目录和 workspace
- [ ] 2.2 建 `@queqiao/relation-domain`、`@queqiao/participant-agent`、`@queqiao/runtime-memory`、`@queqiao/heartbeat`、`@queqiao/dsh-adapter`、`@queqiao/dsh-overlay`、`@queqiao/auth-policy`、`@queqiao/personal-agent-bridge` 空包；后两个本 change 只出接口
- [ ] 2.3 给 `relation-domain` 和 `heartbeat` 加依赖约束或 lint：禁止 import `@deepseek-ai/*` / DSH 包
- [ ] 2.4 用 `--config packages/dsh-overlay/cordis.patch.yml` 能启动真实 DSH headless（LLM 可用 mock）

## 3. 鹊桥存储

- [ ] 3.1 实现 `data/queqiao.sqlite` 迁移：`participants`、`agent_bindings`、`relation_events`、`heartbeat_tasks`、`heartbeat_actions`、`outbox`、context store 表，字段以 `design.md` 为准
- [ ] 3.2 实现 Participant 状态机：A 注册 → A claimed + B invited；B 未认领时 `agent_bindings` 无 B 行
- [ ] 3.3 实现 `relation_events` 追加 API；未认领侧只落事件、不 create Agent

## 4. Participant → DSH 绑定

- [ ] 4.1 在 `@queqiao/dsh-adapter` 实现唯一 `bindOnClaim(hostCtx, participant)`；全仓库只有这里调用 `hostCtx.agents.create`
- [ ] 4.2 `create` 使用宿主 `hostCtx`，禁止从 Agent A 的 `agent.ctx` 创建 B
- [ ] 4.3 `setup(agentCtx)` 安装 participant identity 服务、该人 context provider、该人 prompt section、收窄 toolset；identity 不从 prompt 读
- [ ] 4.4 `session_id` 新生成，不得等于 `participant_id`；写入 `agent_bindings`
- [ ] 4.5 B 完成最低 onboarding 后才 `bindOnClaim(B)`

## 5. SemanticEvent 投递

- [ ] 5.1 实现 `RelationProjector.projectionFor(A|B)`：同一事件两份不同投影
- [ ] 5.2 对每个已 claimed 且已 bind 的参与者调用 `agent.inject(projection)` 再 `agent.followup(wakeup)`
- [ ] 5.3 context store 按人增长；禁止两边写同一份中央 summary
- [ ] 5.4 上海/罗马 fixture 只作为 API 输入数据，不作为 SUT

## 6. Heartbeat runtime

- [ ] 6.1 实现 heartbeat 确定性规则：冲突事件 → `revision++`，旧 `heartbeat_actions` → `stale`
- [ ] 6.2 实现 `queqiao-heartbeat-worker` 独立进程：到点加载 due task、读新事件、必要时经 adapter 做一次 DSH decision、写回 revision
- [ ] 6.3 delivery：`action.based_on_revision != task.revision` 则不写 outbox、不发送
- [ ] 6.4 不调用 DSH `ctx.jobs`，不把 Heartbeat 权威放进 Session

## 7. A1 验证（H0 入口齐了才能写）

- [ ] 7.1 写 A1 文件头：Requirement、H1、SUT（真 DSH + adapter + stores）、问题；缺任一项不准跑
- [ ] 7.2 跑：A claimed / B invited 时 DSH 无 Agent B，DB 无 B binding
- [ ] 7.3 跑：B claimed 后两个 top-level Agent，B 的 owner 不是 A
- [ ] 7.4 跑：写入 E1 后两侧 Session log 各有自己的投影；A canary 不进 B 的模型请求，反之亦然
- [ ] 7.5 证据必须来自 `participants`、`agent_bindings`、`ctx.agents.list()`、Session A/B log、两边 context store。`pass: true` 不得当主体。禁止打旧 Python harness

## 8. A2 验证（H0 入口齐了才能写）

- [ ] 8.1 写 A2 文件头：Requirement R2、H2、SUT（SQLite + worker）、问题
- [ ] 8.2 跑产品连续性：A 关客户端后 task 仍在；23:40 加班事件把 00:00 动作标 stale；00:00 不发送
- [ ] 8.3 另标 Q-DURABILITY-01：杀的是 heartbeat-worker，重启后 revision 与 stale 仍在。不得把杀浏览器或杀 DSH 写成 R2
- [ ] 8.4 证据必须来自 `heartbeat_tasks`、`heartbeat_actions`、`outbox`、（若有语义判断）Session log。禁止用「JSON 还能读」当 PASS

## 9. A3 / S1 停在 H

- [ ] 9.1 确认 `design.md` 第 9 节已写下 A3 的 H3（Runtime Projection + 可选 PersonalAgentBridge）和 SUT 名字；本 change 不新增 A3 测试脚本
- [ ] 9.2 确认已写下 S1 的 H4（公网只进 queqiao-api/Gateway）和 SUT 名字；本 change 不新增端口扫描脚本，也不把本机无监听当 PASS
