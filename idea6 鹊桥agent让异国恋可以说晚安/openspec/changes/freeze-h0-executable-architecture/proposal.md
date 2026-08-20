我是「下一版代码准备真实实现什么」的开工提案。要判断 A1/A2 旧 PASS 还算不算数、或准备按哪套包/库/API 开工时读我。已经在写具体 schema、调用点或测试脚本时，读 `design.md` 和 `tasks.md`，别停在我这儿。

## Why

先前 A1/A2 从「产品要两个可持续形成 context 的 Agent / Heartbeat 跨异步时间仍在」直接跳到「建两个 Session / 杀进程」，执行时又把被测系统换成自写的 Python + JSON。那两次 PASS 既不能证明产品要求，也不能证明 DSH 架构。根因不是测试脚本写坏了，而是跳过了 Implementation Baseline：实验不能替你选择架构。

现在必须先冻结候选实现 H0——具体到 package、SQLite schema、DSH overlay、`ctx.agents.create()` 调用点、SemanticEvent 如何变成 `inject`/`followup`、Heartbeat worker 如何跑、用哪些真实对象观察——让实现者可以照着写代码。然后再从这条真实路径反推 A1/A2 的可执行验证。在 H 写出来之前，禁止再写测试脚本，也禁止接着跑原来的 12 项。

## What Changes

- **BREAKING（证据）**：`gate-architecture-v01-experiments` 里 E1/E2（即原 A1/A2）的 PASS、`evidence/e1`、`evidence/e2`、以及 `.dsh-queqiao-gate/store` 的 JSON/JSONL，整体撤销为无效架构证据。保留文件只为复盘，不得被引用为「架构已成立」。
- 冻结 H0 executable architecture：鹊桥拥有 Participant / RelationEvent / HeartbeatTask；DSH 只提供 Agent loop、Session、scoped context；未认领的人没有会代表他说话的 Agent。
- 规定 Implementation Baseline 为硬规则：每条验证必须能写出 Requirement → H → 真实 SUT → 问题 → 输入进入的生产路径 → 来自生产对象的证据。缺 H 或 SUT 是替身，不得开跑。
- 从 H0 反推 A1（Participant→DSH Agent binding）和 A2（Heartbeat 是鹊桥 domain task，不是杀进程）。把产品连续性（R2）和运行时耐久（Q2）拆开。
- 给 A3、S1 补上 H 和真实 SUT 名字；本 change **不**为它们写测试脚本，也 **不**实现体验编译器 / EAZO。
- 明确拒绝：用 DSH `ctx.jobs` 或 session-local `schedule` 当 Heartbeat；把 DSH SessionId 提升成 Participant 身份；在 B 认领前创建会代表 B 说话的 Agent。

## Capabilities

### New Capabilities

- `implementation-baseline`: 任何架构验证都必须先写下候选实现 H 和真实 SUT；输入必须进入生产代码路径，结果必须来自生产对象。
- `participant-agent-binding`: 已认领 Participant 1:1 绑定独立创建的 DSH Agent/Session；身份在鹊桥；未认领不创建 Agent；SemanticEvent 分别投影后 `inject`+`followup`。
- `heartbeat-domain-runtime`: Heartbeat 存在鹊桥 SQLite task store；独立 worker 按时间和 RelationEvent 推进；DSH 只在需要语义判断时被调用一次；过期动作按 revision 作废。
- `participant-context-sources`: 无私人 Agent 时用鹊桥 Runtime Projection；有私人 Agent 时经 `PersonalAgentBridge` 注入；Relation core 不依赖桥。本 change 只冻 H，不写测试脚本。
- `public-ingress-isolation`: 公网只进鹊桥 Gateway；stock DSH 不得从公网直达。本 change 只冻 H，不写测试脚本。

### Modified Capabilities

- 无。`openspec/specs/` 目前为空。旧 change `architecture-gate-evidence` 从未进入主 specs，不在此修改；其 E1/E2 PASS 按上面 BREAKING 条作废。

## Impact

- 实现落在 `idea6 鹊桥agent让异国恋可以说晚安/` 下新建的 `packages/`、`services/queqiao-api/`、`apps/`（本 change 的 tasks 定义切分）。DSH 源码（`/Users/yetian/Desktop/harness-father/deepseek-harness`）只读，不改。
- 依赖真实 DSH：`ctx.agents.create()` / `resume()`、`setup(agentCtx)`、`inject()`、`followup()`、append-only Session log。LLM 可用固定或确定性 provider；Agent loop、Registry、Session、scoped context 必须是真 DSH。
- Heartbeat 第一版用 SQLite + Node worker，不用 `dsh-jobs-local`（进程内内存 registry）也不用 session-local schedule。
- 仓库根 `AGENTS.md` 仍写 idea5 为唯一活动线，与本裁定冲突；实现开始前必须改成 idea6 为活动线，否则下一场 session 会走错目录。
- 旧实验 harness（`openspec/changes/gate-architecture-v01-experiments/harness/`）不是 SUT，apply 时不得继续往里面加测试当架构证明。
