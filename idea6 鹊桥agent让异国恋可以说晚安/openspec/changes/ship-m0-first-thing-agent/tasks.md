我是 M0「点进来就有 Agent」的施工清单。apply 本 change、或要看先接 DSH 还是先做页面时读我。还在改冻结编号、黄金故事、或想把总基线写进这张单子时，去读 `openspec/baseline/queqiao-mvp-baseline-review/`，别读我。

每个未勾选的 implementation 项，Done 必须是：执行某条命令，观察到此前不存在的系统行为。新建 md、勾选、空目录、没有 SUT 的测试都不算。

## 0. Implementation Entry Gate（Walking Skeleton）

证据：`curl` 到 `127.0.0.1:8787`；`product=queqiao`；`surface=queqiao-http`；`/probe/seam` 的 `hasCreate/hasResume/hasList=true`；health 与 seam 同一 pid。

- [x] 0.1 自定义 DSH profile `queqiao`：bundles `@deepseek-ai/dsh-base` + `@queqiao/http-gateway`（`packages/dsh-overlay`）。Done = `runtime/dsh-home/profiles/queqiao/package.json` 含这两个 bundle
- [x] 0.2 启动命令 `./scripts/start-queqiao-runtime.sh` 拉起一个进程，听 `127.0.0.1:8787`。Done = 日志出现 `queqiao-http-gateway listening on http://127.0.0.1:8787`
- [x] 0.3 Health probe。Done = `./scripts/probe-queqiao-runtime.sh` 打印 `HEALTH {...}` 且 `PROBE PASS`
- [x] 0.4 Integration probe 穿过 `http→ctx.agents`。Done = 同一次 probe 打印 `SEAM` 且 `hasCreate/hasResume/hasList` 为 true，禁止静态 JSON
- [x] 0.5 启动只使用 DSH pin `47f943859bef60e4160492346772ded9b24f765a`，cwd 为 DSH clone（tsx 从那里解析）。Done = `git -C "$DSH_CLONE" rev-parse HEAD` 等于该 pin，且进程命令行为 `node --import tsx/esm apps/cli/src/bin.ts --profile queqiao`

## 1. 入口层级

- [x] 1.1 把 idea6 `AGENTS.md` 写成两行：AUTHORITATIVE BASELINE = `openspec/baseline/queqiao-mvp-baseline-review/`；CURRENT IMPLEMENTATION TARGET = `openspec/changes/ship-m0-first-thing-agent/`。Current Change 不得代替 Baseline
- [x] 1.2 仓库根 `AGENTS.md` 同样分开写这两行；规范输入不是旧 Proposal

## 2. 只读黄金资产，做 GS-01 runner

- [ ] 2.1 确认 runner 读取 `openspec/baseline/queqiao-mvp-baseline-review/golden-scenarios/GS-01.md` 与 `fixture-couple-golden-v1.md`，不在本 change 里另写一套故事。Done = 打开 runner 源码能看到这两条路径，看不到第二份 gs-01 故事文件
- [ ] 2.2 实现 GS-01 机器可观察断言（BL-002～006）：A claimed、Package A、B invited、无 Agent B、无 DSH UI；不得改 GS-01 正文。Done = 对已启动的 `:8787` 跑该断言命令，失败时非 0；实现前应失败

## 3. Domain 与存储

- [ ] 3.1 在 idea6 补上 `@queqiao/relation-domain` 与 SQLite 文件位置（HTTP 已在 overlay，不建独立 `services/queqiao-api` 进程）。Done = 进程仍是同一个 `dsh --profile queqiao`，且新增库文件可被一次写接口创建
- [ ] 3.2 `@queqiao/relation-domain` 禁止 import `@deepseek-ai/*`（BL-036、BL-037，AF-05）。Done = 对该包跑 import 检查失败条件为零
- [ ] 3.3 实现 SQLite 迁移：`accounts`、`relations`、`participants`、`participant_packages`、`invites`、`agent_bindings`（BL-038～041）。Done = 对运行中的系统执行一次认领/写入后，用 `sqlite3` 能读到这些表
- [ ] 3.4 实现 A 注册 → A claimed + Package A + B invited；B 无 package、无 `agent_bindings` 行（BL-002～006）。Done = 对 `:8787` 走完注册后查询库：A claimed、B invited、B 无 binding

## 4. DSH runtime

- [ ] 4.1 建 `@queqiao/dsh-adapter`；全仓库只有 `bindOnClaim(hostCtx, participant)` 调用 `hostCtx.agents.create`（BL-024、BL-035，AF-04）。Done = `rg agents.create` 只有这一处；对 claimed fixture 调一次后 `/probe/seam` 的 `liveAgentCount` 从 0 变成 1
- [ ] 4.2 `create` 使用宿主 `hostCtx`；`session_id` 新生成，不得等于 `participant_id`；未 claimed 拒绝 bind（BL-005、BL-006）。Done = 对 invited B 调 bind 必须失败；A 的两套 id 不相等
- [ ] 4.3 `setup(agentCtx)` 在 publish 前注入该人 Package（BL-016～020、BL-026）。Done = 第一次对话能引用 onboarding 字段，且证据不是 mock 直接返回的固定句
- [ ] 4.4 继续用 `--profile queqiao` 启动真实 DSH（LLM 可用 mock；loop/session/scope 必须是真 DSH；FP-01/FP-02/FP-04）。Done = 进程命令行仍含 `--profile queqiao`，不含 `--profile headless`

## 5. 公网边界

- [ ] 5.1 在已有 `http-gateway` 上加注册、会话、onboarding、邀请槽位、把聊天打到 adapter；不用 DSH `trustedHosts` 当登录（BL-102、BL-105）。Done = curl/浏览器打 `:8787` 的鹊桥路由得到产品 JSON/HTML，而不是 DSH stock 页面
- [ ] 5.2 浏览器只连 `127.0.0.1:8787` 鹊桥 surface；DSH Host 不另开公网口（BL-101、BL-103、BL-104，AF-01）。Done = `/health.surface==queqiao-http` 仍成立
- [ ] 5.3 跑基线 SP-05；本机无监听不得记 PASS；证据写入 `evidence/<run-id>/`。Done = 该目录有一次对运行中拓扑的记录，且包含「公网进鹊桥、进不了内部 harness 口」

## 6. 可体验的 M0 页面

- [ ] 6.1 实现文章入口 URL：无需 Hermes、无需自配 Agent、不进入 stock DSH UI（BL-001、BL-011、GS-01 MUST NOT）。Done = 浏览器打开该 URL，源码/网络面板看不到 stock DSH web
- [ ] 6.2 实现注册 + onboarding 表单，字段对齐 GS-01 与 couple fixture，不得改故事。Done = 提交后库里的 city/timezone/state/event 与 fixture 一致
- [ ] 6.3 实现写信/对话页：GS-01 THEN 里人能看到的四件事（关系身份、可交互、可整理今晚的话、可生成邀请）。Done = 人能在该页看见这四件事，截图或页面原文进 evidence
- [ ] 6.4 对话经同一 HTTP 打到 Agent A；Agent 能引用 onboarding 状态和近期事件；不得显示 B 正在实时聊天。Done = 发一条消息后响应出现在鹊桥页，且 `/probe/seam` 仍显示没有为 B 创建的 live agent

## 7. 基线 spike（同一生产路径）

- [ ] 7.1 跑基线 SP-01：两个已 claimed fixture、两个顶层 Agent、不同 session、B 的 owner 不是 A；不得在 GS-01 路径里虚构 B（BL-014、BL-029～031 的 M0 spike 切片）。Done = 对运行中的 `queqiao` 进程执行 SP-01 命令，PASS 证据含两个 session id
- [ ] 7.2 跑基线 SP-02：A/B 不同 canary package；A 只能读 A，B 只能读 B（BL-026）。Done = 同一进程上的 SP-02 命令 PASS
- [ ] 7.3 证据写入 `evidence/<run-id>/`；SUT 必须是 adapter + 真 DSH；禁止旧 Python harness。不跑 SP-03～SP-08。Done = evidence 里的 pid/端口对得上 `dsh --profile queqiao`

## 8. M0 收口

- [ ] 8.1 端到端按 GS-01 走通；对照 M0 Gate：GS-01 + SP-01 + SP-02 + SP-05。Done = 人打开单一 URL 走完 GS-01；三条 spike 命令都有 PASS 证据
- [ ] 8.2 保存该次 run 的 domain snapshot、session id、页面原文到 `evidence/<run-id>/`。Done = 该目录存在且能复述本次行为
- [ ] 8.3 写出人审核用的单一 URL。人走完 GS-01 之前不得自称 M0 完成。Done = 该 URL 就是 `:8787` 上的文章入口，不是 `/health`
