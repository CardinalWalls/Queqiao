我是 M0 从零施工的清单。apply 本 change、或要看先起进程还是先做页面时读我。还在改冻结编号、黄金故事、或想把总基线写进这张单子时，去读 `openspec/baseline/queqiao-mvp-baseline-review/`，别读我。细节对照 `queqiao_m0_engineering_design_v1.md` 与本 change 的 `design.md`。

每个未勾选的 implementation 项，Done 必须是：执行某条命令，观察到此前不存在的系统行为。新建 md、勾选、空目录、旧 `/health`、没有 SUT 的测试都不算。阻塞 Gate 未 PASS 不得越过对应 WS。

## 1. Zero-state pointers

- [x] 1.1 把 idea6 `AGENTS.md` 的 CURRENT IMPLEMENTATION TARGET 改成 `openspec/changes/construct-m0-from-zero/`。AUTHORITATIVE BASELINE 仍指向 `openspec/baseline/queqiao-mvp-baseline-review/`。Done = 打开 `AGENTS.md` 能读到这两行，且不再把 `ship-m0-first-thing-agent` 写成当前工单
- [x] 1.2 仓库根 `AGENTS.md` 同样分开写这两行。Done = 根说明不再把旧 overlay walking skeleton 写成 M0 已开工证据

## 2. WS-00 One real product process

- [x] 2.1 固定 `vendor/deepseek-harness` submodule 到 `99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`。Done = `git -C vendor/deepseek-harness rev-parse HEAD` 等于该 pin；不相等时 bootstrap 非 0 退出
- [x] 2.2 按施工稿第 3 节落下 workspace 与 `packages/dsh-runtime-plugin`，profile 只叠 `dsh-base` + 鹊桥 plugin，不含 `dsh-web-app`。Done = `pnpm bootstrap` 生成 `.runtime/dsh-home/profiles/queqiao/`，且解析 `@deepseek-ai/dsh-llm/message` 等到 vendor 树内
- [x] 2.3 `QUEQIAO_CONSTRUCTION=1 pnpm start` 拉起唯一进程听 `127.0.0.1:8787`。Done = 进程命令行含 pinned DSH CLI 与 `--profile queqiao`；`lsof`/`curl` 证明只有一个项目 Node pid 占 8787；浏览器能打到施工进程口；旧 `packages/dsh-overlay` 的 `/health` 不得当作本项证据

## 3. WS-01 First real Domain write

- [x] 3.1 本机安装并执行 `better-sqlite3@13.0.3`（BUILD-PRECONDITION-01）。Done = 从该精确包跑 `SELECT sqlite_version()` 成功；失败不得换 driver
- [x] 3.2 落地 `001_initial.sql`、打开 WAL/foreign keys，施工口能 POST/GET 一条 repository fixture。Done = `.runtime/queqiao/queqiao.sqlite3` 存在；重启 `pnpm start` 后 GET 仍返回同一行；权威存储不是内存 Map

## 4. WS-02 Real top-level create

- [x] 4.1 跑 DSH-PRECONDITION-05B：用 `ctx.sessionPersistence.list()` 判断 session 是否已物化。Done = 对 absent / 已有事件 / 崩溃未更新 metadata 三类都能选出 create 或 resume，证据不是猜文件路径
- [x] 4.2 实现 `bindOnClaim` 为全仓库唯一 `ctx.agents.create` 调用点；对已认领 fixture create，session id 事先在 Domain。Done = `rg agents.create` 只有这一处；handle 的 session 等于写入的 id；delegation depth 为顶层；未认领 fixture 调用必须失败

## 5. WS-03 Package injection and tool allowlist

- [x] 5.1 跑 DSH-PRECONDITION-03：base-only `queqiao` profile 能 `agentPresets.mount(..., 'queqiao-participant')`。Done = boot 日志与 request header 显示 preset id；失败则 M0 BLOCKED，不得加 `dsh-web-app` 或第二套 DSH
- [x] 5.2 跑 DSH-PRECONDITION-04B：scoped restrict 之后模型可见工具恰好四件。Done = `request/header.tools` 正好是 wire 名 `working_stack_create`、`working_stack_list`、`participant_update_state`、`invite_create`（不含 `.`）；capability id 仍是点号，不出现在 header
- [x] 5.3 把 A canary package 注入 setup scoped prompt，B canary 不得出现。Done = 第一次模型请求的 system 含 A canary、不含 B canary；package 数据不写进共享 preset 文件

## 6. WS-04 Real LLM turn

- [x] 6.1 用真实 DeepSeek provider 走 `followup` + `whenIdle`，投影可见助手文本。Done = `DEEPSEEK_API_KEY=... pnpm test:architecture -- dsh-tool-loop` 显示 session 含 request/header、user/message、assistant/message；助手文本不是仓库里的静态字符串

## 7. WS-05 Real tool mutates Domain

- [x] 7.1 跑 DSH-PRECONDITION-11 的最小切片：scoped tool 闭包在 create 后写对 owner。Done = Agent 经 DSH loop 调用 `working_stack.create`；SQLite 有对应行；`semantic_events` 有 `WORKING_STACK_CREATED`；DSH 有 tool/call 与 tool/result；直接插库的测试不得记 PASS

## 8. WS-06 Browser observes Domain mutation

- [x] 8.1 实现 `POST /api/agent/messages` 与 `GET /api/bootstrap`，Native 页把一句「记到我自己的工作区」打进 Gateway。Done = 人打开 `http://127.0.0.1:8787/` 能看见 workingStackCount；提交后页面从 0 变 1；刷新仍为 1；前端不得在无库行时乐观加一。施工 JSON / pid 不得当本项证据
- [x] 8.2 Gateway JSON 不含 DSH session id、live handle、raw tool registry。Done = 抓一条成功 agent-message 响应对这些字段为失败条件

## 9. WS-07 Dispose, restart, resume

- [x] 9.1 HTTP 成功前必须 `await dispose()`。Done = 成功响应时间戳晚于 dispose 完成；进程内该 turn 的 live handle 已释放
- [x] 9.2 跑 DSH-PRECONDITION-06：dispose 后立刻停进程再启动，resume 同一 id。Done = 重启前后 `dsh_session_id` 相同；DSH 日志增长而不是新 session；失败不得静默 create 第二条
- [x] 9.3 Home 刷新仍显示 package 与 WorkingStack；人问「刚才记下什么」能续上。Done = bootstrap 不 create Agent；第二条消息走 resume

## 10. WS-08 Real GS-01 onboarding

- [x] 10.1 实现 `GET /` onboarding 页与 `POST /api/onboarding`（TX-ONBOARD-A）。Done = 用 GS-01 冻结字段提交一次后，库里 A claimed、Package A、B slot=`INVITED_UNCLAIMED`、B participant=0、B binding=0
- [x] 10.2 Onboarding 提交后打真实 first Agent turn；Domain 已提交而 Agent 失败时回 home 可重试。Done = 成功路径首页有非静态 Agent 回复；失败路径不造假回复、不要求重填 onboarding
- [x] 10.3 黄金 runner 只读 `openspec/baseline/queqiao-mvp-baseline-review/golden-scenarios/GS-01.md`。Done = 打开 runner 源码能看到这条路径，看不到第二份 gs-01 故事；对已启动 `:8787` 跑断言，MUST NOT 全过；施工口不得当验收证据

## 11. WS-09 Acceptance surface

- [x] 11.1 默认关闭 `/__construction/*`；`pnpm start` 同一进程托管 Native `dist`。Done = 未设 `QUEQIAO_CONSTRUCTION=1` 时施工口 404；`http://127.0.0.1:8787/` 是 onboarding 产品页，不是 JSON health
- [x] 11.2 实现邀请 HTTP 与 invite 页 GET：可看有效/无效，不 claim、不造 Agent B。Done = `GET /invite/:token` 后 B 仍无 participant/binding；Home「创建邀请」与 tool `invite.create` 走同一 InviteService

## 12. Baseline spikes on the same process

- [x] 12.1 跑基线 SP-01：两个已 claimed fixture、两个顶层 Agent、不同 session。Done = 对运行中的 `queqiao` 进程执行 SP-01 命令 PASS；不得在 GS-01 产品路径里虚构 B
- [x] 12.2 跑基线 SP-02：A/B 不同 canary，互不可见。Done = 同一进程上 SP-02 命令 PASS
- [x] 12.3 跑基线 SP-05：公网进鹊桥、进不了内部 harness 口。Done = evidence 含真实拓扑；本机无监听不得记 PASS

## 13. Human acceptance and evidence

- [x] 13.1 `scripts/evidence-m0.mjs` 写出施工稿 §17.2 的证据包。Done = `evidence/<UTC>-m0/` 含 manifest、http、db、dsh、process、verdict；checkbox 不是证据
- [x] 13.2 人打开 `http://127.0.0.1:8787/` 走完施工稿第 19 节 Human Acceptance Card。Done = 该 URL 能完成 onboarding、真 Agent、私有 WorkingStack、刷新、重启续上；任一条 Immediate FAIL 则本 change 不得自称 M0 完成。人验收 PASS：用户 2026-08-19 本会话裁定「行了行了，赶紧把这个给封了，M0 算过了。」
