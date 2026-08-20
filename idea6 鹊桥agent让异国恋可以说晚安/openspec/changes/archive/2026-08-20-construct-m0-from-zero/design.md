我是 M0 从零施工的做法：一个进程、固定目录、固定 DSH 接口、按 WS-00～WS-09 纵切。要实现本 change、判断能不能越过某个 Gate、或对照施工稿时读我。要改冻结结论、黄金故事正文、或把这张单子升成总基线时，去读 `openspec/baseline/queqiao-mvp-baseline-review/` 和 `queqiao_m0_engineering_design_v1.md`，别在我这儿重写它们。

施工细节、表结构、tool schema、HTTP DTO 的权威正文在 `idea6 鹊桥agent让异国恋可以说晚安/queqiao_m0_engineering_design_v1.md`。本文件只固定做法、分叉点和施工顺序。

## Context

见 `proposal.md` 的 Why。当前仓库有旧 overlay、`/health`、`/probe/seam` 和施工单 `ship-m0-first-thing-agent`。本 change 把那些空壳视为 **ZERO STATE**：它们不是被测产品，也不是完成证据。

权威产品基线仍是 `openspec/baseline/queqiao-mvp-baseline-review/`。行为合同见本 change 的 `specs/`。

```text
Requirement: 基线 GS-01 / M0（coverage-matrix 的 M0 列）+ 施工稿 Human Acceptance Card
H-M0: 一个 Node 进程 = pinned DSH Cordis host（profile queqiao，commit 99f6f02fecdb7dff40c3fbc9470f5907c29f74ca）+ 鹊桥 runtime plugin；Fastify 听 127.0.0.1:8787；SQLite `.runtime/queqiao/queqiao.sqlite3` 拥有 Domain；DSH JSONL 只拥有执行历史；认领后 bindOnClaim 是唯一 create；每次 HTTP turn 结束必须 dispose；重启后 resume 同一 session。
SUT: `pnpm start` 拉起的 pinned DSH CLI `--profile queqiao` 进程。入口是 `packages/dsh-runtime-plugin`，不是旧 `packages/dsh-overlay`。
Verification question: 这种实现是否让人打开 http://127.0.0.1:8787/ 走完 GS-01 人审卡片，且 SP-01 / SP-02 / SP-05 打同一条生产路径？
If H-M0 is wrong: 基线需求仍在，换一个 H，不得把失败涂成产品 PASS。
```

## Goals / Non-Goals

**Goals:**

- 从零交出一条人可以用浏览器走完的 GS-01 路径。
- 用纵切增量证明架构：进程 → Domain 落盘 → 真 create → scoped package → 真 LLM turn → 真 tool 写库 → 浏览器看见 → dispose/restart/resume → 真实 onboarding → 关掉施工口。
- 把阻塞性 DSH 未知变成 spike Gate，失败则 M0 BLOCKED，不得改成第二套 DSH 或假 Agent。

**Non-Goals:**

- 不改总基线编号、GS-01 故事正文、M1～M6 门。
- 不实现 Hermes、B claim 完整双人体验、Heartbeat、EAZO renderer、Artifact 完整产品体验。
- 不把旧 `/health` 修成产品页来「继承完成度」。
- 不在本文件重贴施工稿全文。

## Decisions

### D-01 从零重建，不在旧 overlay 上长功能

**选择：** 按施工稿第 3 节目录重建。旧 `packages/dsh-overlay`、`scripts/start-queqiao-runtime.sh`、`GET /health` 不是本 change 的 Done。

**备选：** 继续 `ship-m0-first-thing-agent`，在 overlay 上加 SQLite 和页面。

**为什么否决备选：** 施工稿 §0 明确那些空壳不计完成度；旧单子的 DSH pin、包名、WorkingStack 范围都已过时。

### D-02 唯一进程，HTTP 在 DSH host 内

**选择：** `dsh --profile queqiao` 加载 `@queqiao/dsh-runtime-plugin`；插件内启动 Fastify `127.0.0.1:8787`。

**备选：** 独立 `queqiao-api` 进程；或 stock DSH web 当产品口。

**为什么否决备选：** FB-01 / FB-10 / ED-01。独立 API 会把 `ctx.agents` 变成跨进程问题；stock web 会把 DSH UI 暴露给人。

### D-03 Domain SQLite 与 DSH JSONL 分家

**选择：** `.runtime/queqiao/queqiao.sqlite3` 是 Domain 权威；`.runtime/dsh-home/sessions/` 是执行历史。刷新只读 `/api/bootstrap`。

**备选：** 把 Package 塞进 DSH Session；或用 JSON fixture 冒充库。

**为什么否决备选：** FB-03 / FB-04。Session 被删不得变成 Package 消失。

### D-04 一 turn 一 live handle

**选择：** 一次 HTTP agent 请求 = create 或 resume → followup → `whenIdle()` → 投影可见文本 → `dispose()` → 才返回成功。

**备选：** 进程内常驻 idle Agent；或 HTTP 成功后再异步 dispose。

**为什么否决备选：** ED-11。常驻 live handle 会让「重启后续上」变成内存问题；成功前不 dispose 会让崩溃边界说不清。

### D-05 唯一 create 路径是 bindOnClaim

**选择：** 全仓库只有 claim 后第一次需要 Agent 时走 `bindOnClaim` → `ctx.agents.create`。session id 事先写入 `agent_bindings`。

**备选：** onboarding 交易里直接 create；或 HTTP 层随便 create。

**为什么否决备选：** BL-024。未认领 slot 没有 Participant，不能有 create。DSH create 不在 SQLite 事务内：Domain 先提交，Agent 失败可重试，不得把人回滚掉。

### D-06 工具白名单四件套

**选择：** 模型可见工具只有 `working_stack.create`、`working_stack.list`、`participant.update_state`、`invite.create`。

**备选：** 放开 DSH 通用 bash/fs/web/subagent。

**为什么否决备选：** ED-12。通用工具会让 Agent 绕过 Domain 写文件，WorkingStack 与邀请不再是产品事实。

### D-07 Native 与未来 EAZO 共用 Gateway contract

**选择：** `packages/gateway-contract` 发布 onboard / bootstrap / sendAgentMessage / createInvite / inspectInvite。M0 只实现 cookie。EAZO 若接，只加 bearer resolver，不改 Domain。

**备选：** 页面直读 SQLite；或让 EAZO 带上 Participant Package。

**为什么否决备选：** FB-10 / FB-11。Renderer 可替换的前提是 Domain 不进前端包。

### D-08 施工按 WS 纵切，阻塞 spike 未过不得越门

顺序固定为施工稿 §13：

```text
WS-00 一进程听 8787
WS-01 SQLite 真写真读，重启还在
WS-02 真 ctx.agents.create
WS-03 Package 注入 + 四工具白名单
WS-04 真 LLM turn
WS-05 真 tool 写 WorkingStack
WS-06 浏览器看见 Domain 变化
WS-07 dispose / 重启 / resume
WS-08 真实 onboarding：A + 未认领 B slot，无 B Agent
WS-09 关掉施工口，人审 URL 可走
```

禁止「先把后端做完 / 前端做完 / DSH 做完」横向切片。

阻塞 Gate（施工稿 §14.2）未 PASS 不得越过对应 WS：

| Gate | 挡住 |
|---|---|
| BUILD-PRECONDITION-01 better-sqlite3 本机可跑 | WS-01 |
| DSH-PRECONDITION-03 base-only profile 能 mount `queqiao-participant` | WS-03 |
| DSH-PRECONDITION-04B 工具限制后恰好四件 | WS-03 |
| DSH-PRECONDITION-05B materialized session 存在性 | WS-02 / WS-07 |
| DSH-PRECONDITION-06 dispose 真能作为 durable 边界 | 最终 M0 |
| DSH-PRECONDITION-11 resume 后 scoped tool 仍绑对 owner | WS-05 / WS-07 |

失败处理：记 `DSH-PRECONDITION-*` 或 `DESIGN-CONFLICT-*`，提交证据，更新施工基线。不得加 `dsh-web-app`、不得 npm 再装一套 DSH、不得第二进程、不得假 Agent 文本。

## Risks / Trade-offs

- [旧 overlay 被误当成 SUT] → 每个 Done 必须指向 `pnpm start` 拉起的新进程；`/health` 与旧 probe 不得进 evidence。
- [DSH-PRECONDITION-03 失败，profile 组不起来] → M0 BLOCKED。不改成 web-app bundle 或第二 host。
- [dispose 不能支撑立即重启 resume] → 最终 M0 BLOCKED。不改成「重启就新建 session」。
- [真 LLM 使 WS-04 以后变慢、变贵] → 架构 spike 允许 mock LLM；人审与 GS-01 自动化必须走真实 DeepSeek。
- [GS-01 正文含 Artifact，人审卡片不含] → 故事正文不改；本施工单人审不以 Artifact 为门。后续 milestone 再做。
- [WorkingStack 进 M0，旧单子曾排除] → 人审第 4 步需要它；这是施工稿新增的体验证据，不是把 Heartbeat 提前。
- [vendor submodule 与旧外部 clone 并存] → 本 change 只认 `vendor/deepseek-harness` @ `99f6f02…`。旧 pin `47f9438…` 不是本 SUT。

## Migration Plan

1. 本 change 成为 CURRENT IMPLEMENTATION TARGET。`ship-m0-first-thing-agent` 停止作为主施工单，不在本规划阶段 archive。
2. 实现按 WS-00 起刀。WS-00 未绿之前，不得把 GS-01 页面任务当成已有被测对象的功能施工。
3. 回滚：停进程；删 `.runtime/`；不改总基线。施工代码可丢，黄金故事不可丢。
4. `AGENTS.md` 的 CURRENT IMPLEMENTATION TARGET 在 apply 阶段改到本 change；AUTHORITATIVE BASELINE 一行不动。

## Open Questions

无。会改变规格、做法或任务切分的未知，施工稿已标成 BLOCKING spike，进入 tasks 的 Gate，不在这里猜。
