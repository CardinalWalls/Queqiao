我是这次从零施工做到 WS-06 的机器证据报告。要核对 claim / bindOnClaim / 真实 LLM / wire tool / 刷新 / 重启 resume 时读我。还在改黄金故事或 Frozen Baseline 时别拿我当基线。

证据目录：`openspec/changes/construct-m0-from-zero/evidence/2026-08-19T1707Z-m0/`
判官：`openspec/changes/construct-m0-from-zero/evidence/latest-verdict.json`（`walkingSkeletonGreen: true`）
被测进程：`QUEQIAO_CONSTRUCTION=1 node scripts/start.mjs`，pinned DSH `--profile queqiao`，`127.0.0.1:8787`。没有 mock。

## WS-02 claim / bindOnClaim / SessionId / create

- 认领 fixture：`participant-a-ws` / `user-a-ws` / session `qq-participant:participant-a-ws`。
- 全仓库唯一 `agents.create`：`packages/dsh-participant-adapter/src/bind-on-claim.ts:39`（`ws-02-rg-agents-create.txt`）。
- 未认领绑定必须失败：`ws-02-unclaimed.json` 的 `mustNotCreate: true`。
- 第一 turn 前 `sessionPersistence.list()` 为空、`materialized: false`（`ws-02-inspector-before.json`）。
- 第一 turn `decision=create`，`delegationDepth=0`，`bindOnClaimFile=packages/dsh-participant-adapter/src/bind-on-claim.ts`（`ws-02-create-evidence.json`）。
- dispose 后 `listedIdsAfterDispose` 含 `qq-participant:participant-a-ws`。这次不是「jsonl 在、list() 空」的 05B 阻塞；absent + 已物化两条已有证据。崩溃未更新 metadata 第三条没有单独造，所以 tasks 4.1 仍不勾。

## WS-03 Package 进 prompt 的字段与 header

真实 `request/header.system` 含：

- `display name` / `city` / `timezone`
- `current self-reported state`
- `recent shareable event`（含 `A_ONLY_CANARY_7F31`，不含 `B_ONLY_CANARY_91C4`）
- `current relationship intent`（`relationshipContext.currentIntent`）
- `partner hypothesis`

preset id：`queqiao-participant`。

`request/header.tools` 四件 **wire 名**，无点号：

`working_stack_create`、`working_stack_list`、`participant_update_state`、`invite_create`

无 bash / fs / web / subagent。

## WS-04 真实 provider

`provider=deepseek-official`，`model=deepseek-v4-flash`。同一 turn 有 `request/header`、`user/message`、`assistant/message`。助手文本不是仓库静态句（`ws-06-agent-messages.json`：`已记好，只存在你的私人工作区里…`）。没有换 adapter，没有换模型。

## WS-05 wire tool + SQLite + SemanticEvent

DSH `tool/call.name=working_stack_create`，同一 turn 有 `tool/result`。

SQLite：

- `working_stack_items` 多一行：`今晚方案交出去了。` / `OWNER_RUNTIME_ONLY`
- `semantic_events` 有 `WORKING_STACK_CREATED`
- `tool_operation_receipts.tool_name` 仍是点号 capability id `working_stack.create`

不是测试脚本直接插库。

## WS-06 浏览器路径与刷新

产品口就是 `GET /` 页打的那两条：`POST /api/agent/messages`、`GET /api/bootstrap`。

- 记之前 `workingStackCount=0`
- 记之后 `=1`，再 GET 仍为 1
- 杀进程再启动后 GET 仍为 1（`ws-07-bootstrap-after-restart.json`，同一 `itemId`）
- Gateway JSON 不含 `qq-participant:` / `liveAgentId`

没有做 UI 美化，没有做 EAZO，没有开 GS-01 onboarding。

## 重启后 create vs resume

杀 `start.mjs` 与 DSH child 后原样拉起（sqlite 与 session jsonl 都留着）。第二条消息：

- `decision=resume`
- 同一 `qq-participant:participant-a-ws`
- `listedIdsBefore` 已有该 id
- seq `169 -> 454`（日志增长，不是新 session）

## WS-07+ 未完成

未勾、也没做完：

- 4.1 三类 05B 里缺「崩溃未更新 metadata」
- 9.1 / 9.2 / 9.3 整段 WS-07 任务（resume 证据在，任务单仍不勾完）
- 10.x GS-01 onboarding
- 11.x construction-off / Native dist
- 12.x SP-01 / SP-02 / SP-05
- 13.x 人验收卡 / 施工稿 §17.2 全套 evidence-m0 脚本

stop hook 现在只认 `latest-verdict.json` 的 walking skeleton，不认 8 个 Golden Scenario。
