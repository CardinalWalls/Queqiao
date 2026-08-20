我是从零把 M0 做成「人打开一个 URL 就能走完 GS-01」的施工单。要按 `queqiao_m0_engineering_design_v1.md` 开工、或判断旧 `/health` 空壳算不算产品时读我。要查全部冻结结论、八个黄金场景、DSH 前提或 M1～M6 的门时，去读 `openspec/baseline/queqiao-mvp-baseline-review/`，别把我当成总基线。

## Why

总基线已经把 GS-01 和 M0 门冻住了。仓库里现有的 `/health`、probe、空 plugin、`packages/dsh-overlay` 空壳**不算**产品 skeleton。旧施工单 `ship-m0-first-thing-agent` 把那层空壳当成「可以开始写功能」的入口，和这份施工稿冲突。现在需要一张从零状态出发的施工单：固定进程、固定目录、固定 DSH 接口、固定 API、固定施工顺序，最终让人用浏览器亲自体验 M0。

## What Changes

- 本 change **引用、不改写** `openspec/baseline/queqiao-mvp-baseline-review/`。黄金故事正文仍以 `golden-scenarios/GS-01.md` 为准。
- 施工权威是 `idea6 鹊桥agent让异国恋可以说晚安/queqiao_m0_engineering_design_v1.md`（QQ-M0-ENG-001 v1.0）。它是施工图，不是总基线。
- **ZERO STATE**：`/health`、probe、空 plugin、空目录、旧 Python harness、旧 OpenSpec Proposal、旧 walking-skeleton 声明，一律不计入完成度。
- 唯一进程 `queqiao-runtime`：pinned DSH CLI + `--profile queqiao`，同进程持有 Fastify `127.0.0.1:8787`、Domain Services、SQLite、`ctx.agents`。不启动 stock DSH Web，不另起 API 进程。
- DSH 固定到 commit `99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`（`dsh@0.1.0-rc.7`），作为 git submodule `vendor/deepseek-harness/`。这与旧单子用的 pin `47f9438…` 不同；升级 pin 必须单独改施工基线。
- Domain 权威在 `.runtime/queqiao/queqiao.sqlite3`。DSH JSONL 只存执行历史。浏览器刷新读 Domain DB；下一轮 Agent 用同一 `dsh_session_id` 做 `resume()`。
- A 从零 onboarding 后存在 User + Relation + Participant A + Package A + Slot B（`INVITED_UNCLAIMED`）。不得创建 Participant B、Agent B、DSH Session B。
- 真 DSH loop：一次 HTTP agent turn = create/resume → turn → `whenIdle()` → project → `dispose()` → 才返回成功。Agent 只能看见四个鹊桥 scoped tool；通用 bash/fs/web/subagent 对该 Agent 隐藏。
- WorkingStack 属于 Domain，默认 `OWNER_RUNTIME_ONLY`。人审卡片要求 Agent 能把一句话记进自己的工作区。
- Native UI 与未来 EAZO 共用同一 `/api/*` contract。浏览器永远不知道 DSH Session ID。
- 产品审核只审第 19 节 Human Acceptance Card：打开 `http://127.0.0.1:8787/` 走完规定步骤。规格、目录、API、单元测试、DSH 配置都不是审核节点。
- Artifact 完整产品体验、B claim、Heartbeat、Hermes、EAZO 实现：**覆盖在总基线里，本 change 不实现**。GS-01 故事里「可以录制/上传 Artifact」在本施工单的人审卡片里不是验收前提（施工稿 §1.2）。

## Capabilities

### New Capabilities

- `queqiao-runtime-host`: 从零拉起唯一进程。Pinned DSH + profile `queqiao` + Fastify `127.0.0.1:8787` 同 pid；不把旧 overlay/`/health` 算完成。
- `first-thing-agent-onboarding`: 落实 GS-01 与 BL-001～006、BL-010～012、BL-038～040。没有 Personal Agent 的人能进入、认领自己、立刻与 Thing Agent 说话；B 保持未认领槽位。
- `participant-package`: 落实 BL-003、BL-020、BL-026、BL-041、BL-046。Package 是权威来源；DSH Session 不是 Package。
- `dsh-participant-runtime`: 落实 BL-014～019、BL-021、BL-024、BL-027、BL-035～037。`bindOnClaim` 是唯一 `ctx.agents.create` 路径；turn 结束必须 dispose；重启后 resume 同一 session。
- `public-queqiao-gateway`: 落实 BL-101～105。浏览器只连鹊桥 HTTP；cookie session；gateway-contract 是 Native 与未来 EAZO 的唯一接入点。
- `working-stack-owner-only`: 落实 FB-08。默认只对 owner runtime 可见；Agent 通过 scoped tool 写入 SQLite；不得暴露给未认领的对方。

### Modified Capabilities

- 无。主 `openspec/specs/` 仍空。总基线不进主 specs，进 `openspec/baseline/`，以免被某张 change 归档时冲掉。

## Impact

- 代码落在 idea6 下，按施工稿第 3 节目录重建：`packages/dsh-runtime-plugin`、`relation-domain`、`persistence-sqlite`、`dsh-participant-adapter`、`gateway-server`、`apps/queqiao-web` 等。旧 `packages/dsh-overlay` 与 `scripts/start-queqiao-runtime.sh` 不作为本 change 的完成证据。
- 被测系统是 pinned DSH CLI `--profile queqiao` 拉起的那一个 Node 进程。旧 Python harness 不是 SUT。
- 本 change 成为 CURRENT IMPLEMENTATION TARGET；`ship-m0-first-thing-agent` 不再当主施工单。AUTHORITATIVE BASELINE 仍是 `openspec/baseline/queqiao-mvp-baseline-review/`。
- apply 前必须先证系统存在：WS-00 跑绿之前，不得把后面的 GS-01 页面任务当成已经有被测对象的功能施工。
