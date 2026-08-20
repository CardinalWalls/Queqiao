我是第一张施工单：把总基线里已经冻结的 M0 做成一条人可以点开的路径。要开工实现 M0、或判断这张单子能不能改黄金故事时读我。要查全部冻结结论、八个黄金场景、DSH 前提或 M1～M6 的门时，去读 `openspec/baseline/queqiao-mvp-baseline-review/`，别把我当成总基线。

## Why

总基线已经把结论编号、黄金数据包、DSH 前提和体验审核门冻住了。Coverage Matrix 和 8 个 Golden Scenarios 没有错。工程缺的不是把 M0 spec 写得更细，而是 **Implementation Entry Gate**：先有真实进程和真实 seam，GS-01 才有合法被测对象。

这个 Gate 不是又一个产品 milestone。它是 M0 能否开始写功能的 entrance criteria。施工固定为五层：Frozen Intent → Architecture Decisions → Walking Skeleton → Executable Acceptance（GS-01…08）→ Evidence-based Done。本 change 不得从第 1 层跳到第 4 层。

Walking skeleton 已经在本机跑通：`dsh --profile queqiao` 于 `127.0.0.1:8787` 提供鹊桥 HTTP，并在同一进程调用真实 `ctx.agents`。因此 feature implementation may begin——GS-01 长在这条进程上，不另起假服务器。

## What Changes

- 本 change **引用、不改写** `openspec/baseline/queqiao-mvp-baseline-review/`。旧 Proposal 不是规范输入。来源手写稿是 `架构讨论/开工基线.md`。
- 必须显式引用、且不得重新定义：`GS-01`，`SP-01` / `SP-02` / `SP-05`，`M0`，以及 coverage-matrix 里 Implementation 列为 M0 的全部 `BL-xxx`。
- **先**守住 walking skeleton（`scripts/start-queqiao-runtime.sh` + `scripts/probe-queqiao-runtime.sh`）。**再**在同一 listener 上实现 M0 垂直切片：文章入口 → 注册 → onboarding → Relation + 已认领 Participant A + Package A + 未认领 Slot B → 真 DSH `create(A)` + `setup(A package)` → 第一次对话。故事正文以 `golden-scenarios/GS-01.md` 为准。
- 在同一条生产路径上跑 SP-01、SP-02、SP-05。GS-01 产品路径仍不得创建 Agent B；SP-01 用独立已认领 fixture。
- Heartbeat、B 认领、Artifact 投递、Working Stack、私人 Agent 桥、次日回放：**覆盖在总基线里，本 change 不实现**（例如 BL-079 `NOT IN M0`）。
- 沿用 freeze-h0 的候选实现 H0（包切分、`bindOnClaim`）。HTTP 与 DSH Host **同进程**；自定义 profile `queqiao`；不用 `--profile headless`，不用 stock DSH web 当产品口。本 change 不重做架构裁决。
- 每个 implementation task 的 Done 必须是一条命令加上可复现的系统行为。勾选、新建 md、没有 SUT 的测试都不算完成。
- 人的审核门仍是 M0：打开 URL 完成 GS-01。Entry Gate 通过只表示可以开始写这一页，不表示 M0 产品完成。

## Capabilities

这些 capability 是 M0 施工切片，不是总基线。句子必须能追溯到基线编号。

### New Capabilities

- `first-thing-agent-onboarding`: 落实 GS-01 与 BL-001～006、BL-010～012、BL-038～040。没有 Personal Agent 的人能进入、认领自己、立刻与 Thing Agent 说话；B 保持未认领槽位。入口挂在已经在听的鹊桥 HTTP 上。
- `participant-package`: 落实 BL-003、BL-020、BL-026、BL-041、BL-046。Package 是权威来源，publish 前注入；DSH Session 不是 Package。
- `dsh-participant-runtime`: 落实 BL-014～019、BL-021、BL-024、BL-027、BL-035～037，以及 SP-01/SP-02。共享 Host、adapter port、第一次 create A；SP-01 证明双顶层 Agent，不把它塞进 GS-01 产品路径。
- `public-queqiao-gateway`: 落实 BL-101～105 与 SP-05。浏览器只连 `127.0.0.1:8787` 上的鹊桥 surface；DSH 在同一进程内部；`trustedHosts` 不是登录。Walking skeleton 已把这条边界变成可探测的 `/health` 与 `/probe/seam`。

### Modified Capabilities

- 无。主 `openspec/specs/` 仍空。总基线不进主 specs，进 `openspec/baseline/`，以免被某张 change 归档时冲掉。

## Impact

- 代码仍落在 idea6 下。HTTP 入口是 `packages/dsh-overlay`（npm 名 `@queqiao/http-gateway`）。本 change 不建 Heartbeat worker，不实现 GS-02～GS-08 体验，不另起 `services/queqiao-api` 进程。
- 黄金故事的权威副本在 `openspec/baseline/queqiao-mvp-baseline-review/golden-scenarios/`。本 change 的 runner 只读 GS-01，不得另写一套故事。
- 被测系统是 `dsh --profile queqiao` + pin 过的真实 DSH Host。旧 Python harness 不是 SUT。
- `AGENTS.md` 必须同时写清：AUTHORITATIVE BASELINE = 本 baseline 目录；CURRENT IMPLEMENTATION TARGET = 本 change。Current Change 不得代替 Baseline。
