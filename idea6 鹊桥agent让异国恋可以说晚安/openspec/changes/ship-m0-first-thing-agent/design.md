我是 M0 的施工图：先写清已经跑通的 walking skeleton，再写 GS-01 怎么长在这条真实进程上。要实现「点进来就有 Agent」、跑 SP-01/02/05、或判断能不能开始写功能时读我。要改冻结结论、黄金故事、DSH 全账本或 M1～M6 的门时，去读 `openspec/baseline/queqiao-mvp-baseline-review/`，别在我这儿重写它们。

## 五层施工顺序

Coverage Matrix 和 8 个 Golden Scenarios 仍是权威。它们是第 1 层和第 4 层。本 change 补上中间两层和完成定义，不再从第 1 层直接跳到第 4 层。

```text
1 Frozen Intent / Requirements     总基线 BL / GS / SP / M0～M6。AI 不得改编号与故事正文。
2 Architecture Decisions & Unknowns  下面 Assumption Register。未验证的东西不得偷偷进 task。
3 Walking Skeleton                 本机已启动的 queqiao 进程。M0 的 Implementation Entry Gate。
4 Executable Acceptance            基线 GS-01…GS-08。M0 只执行 GS-01（外加 SP-01/02/05）。
5 Evidence-based Definition of Done  每个 task 必须能回答：执行哪条命令，看到此前不存在的系统行为。
```

第 3 层不是新产品 milestone。它是 M0 能否开始写 GS-01 的 entrance criteria。

---

## Context

动机见 `proposal.md`。权威基线见 `openspec/baseline/queqiao-mvp-baseline-review/`。本设计不重新定义 BL / GS / SP / M0。

DSH 只读克隆：`/Users/yetian/Desktop/harness-father/deepseek-harness`，pin `47f943859bef60e4160492346772ded9b24f765a`。

候选实现仍是 H0：包切分、`bindOnClaim(hostCtx, participant)`、Relation 不 import DSH。冻结稿里「`--config` 打 overlay / 另起 `queqiao-api` 进程 / `--profile headless`」已被本机实测收口，见下面 DECIDED。被测系统不是 `openspec/changes/archive/2026-08-19-gate-architecture-v01-experiments/harness/`。

```text
Requirement: 基线 GS-01 / M0（coverage-matrix 的 M0 列）
H-M0: 一个 Node 进程 = DSH Cordis host（profile queqiao）+ 鹊桥 HTTP 插件；浏览器只打 127.0.0.1:8787 上的鹊桥 surface。认领后同一进程里的 hostCtx 调用 bindOnClaim；SQLite 拥有 Account / Relation / Participant / Package；B 为 invited，无 agent_bindings 行。
SUT: scripts/start-queqiao-runtime.sh 拉起的 dsh --profile queqiao 进程（入口 packages/dsh-overlay/src/http-gateway.js）。后续 GS-01 页面、SQLite、dsh-adapter 都长在这个进程上，不另起一套假服务器。
Verification question: 这种实现是否满足基线 M0 门（人走完 GS-01，且 SP-01 / SP-02 / SP-05 打同一条生产路径）？
If H-M0 is wrong: 基线需求仍在，换一个 H。
```

---

## 1. 现实盘点（不得从 Spec 推断）

| 名字 | EXISTS | EVIDENCE | STATUS |
| --- | --- | --- | --- |
| DSH clone + CLI 源码 | `/Users/yetian/Desktop/harness-father/deepseek-harness/apps/cli/src/bin.ts` | `git rev-parse HEAD` = `47f943859bef60e4160492346772ded9b24f765a` | VERIFIED |
| Node runtime | 本机 `node` | 进程 `node --import tsx/esm apps/cli/src/bin.ts --profile queqiao` | VERIFIED |
| PATH 上的 `dsh` 命令 | 无 | 必须 `cd` 到 DSH clone 再 `node --import tsx/esm`；tsx 只从 DSH cwd 解析 | VERIFIED（接法） |
| Custom profile `queqiao` | `runtime/dsh-home/profiles/queqiao/package.json` | bundles: `@deepseek-ai/dsh-base`, `@queqiao/http-gateway` | VERIFIED |
| Package `@queqiao/http-gateway` | `packages/dsh-overlay/` | `package.json` name、`src/http-gateway.js`、`cordis.patch.yml` | VERIFIED |
| Overlay 挂载方式 | DSH profile `dsh.bundle.patch` | 不是 freeze-h0 写的 `--config`；实际 flag 是 profile 的 `--patch` 语义 | VERIFIED |
| HTTP listener `127.0.0.1:8787` | 同一 DSH 进程内 `http.createServer` | 日志 `queqiao-http-gateway listening on http://127.0.0.1:8787`；`GET /health` | VERIFIED |
| Host context `ctx.agents` | Cordis inject `['agents']` | `GET /probe/seam` → `hasCreate/hasResume/hasList: true`，`liveAgentCount: 0` | VERIFIED |
| Stock DSH web 作为产品入口 | 未作为本 profile 的对外 surface | `/health.surface` = `queqiao-http`；本 profile 不启动 `--profile web` | VERIFIED（未当产品面） |
| `--profile headless` | 存在于上游，本产品不用 | headless 是一次性、无 HTTP、会 `appExit` | DECIDED 不用 |
| `apps/queqiao-web` | 无此目录 | 仓库无该 package | MISSING（GS-01 页面，第 4 层才做） |
| `services/queqiao-api` 独立进程 | 无 | HTTP 已在 overlay 里，不另起 API 进程 | DECIDED 不建 |
| `@queqiao/relation-domain` | 无 | — | MISSING（功能层） |
| `@queqiao/dsh-adapter` / `bindOnClaim` | 无 | 全仓库尚无 `agents.create` 调用点 | MISSING（功能层；AF-04 从写第一行 create 起强制） |
| SQLite / `data/` | 无 | — | MISSING（功能层） |
| GS-01 产品路由（文章/注册/写信） | 无 | `GET /` → `not_found` | MISSING（功能层） |
| 旧 Python harness | 归档目录存在 | `openspec/changes/archive/2026-08-19-gate-architecture-v01-experiments/harness/` | CONTRADICTED 若把它当 SUT |

文档里出现过的名字，没有上表证据的，一律不算已经存在。

---

## 2. Architecture Assumption Register

### DECIDED

**A-01** 产品运行时是 DSH custom profile `queqiao`，一进程同时加载 `@deepseek-ai/dsh-base` 和 `@queqiao/http-gateway`。若为假：所有 HTTP 验收失去合法被测对象。

**A-02** 浏览器/curl 打到的是鹊桥自己的 HTTP 插件，不是 stock DSH web，也不是 `--profile headless`。若为假：BL-101 / BL-104 / SP-05 失去对象。

**A-03** HTTP 处理函数拿到的 `ctx.agents` 就是该进程上真实 DSH Agent service（`create` / `resume` / `list`）。若为假：SP-01、第一次对话、`bindOnClaim` 都没有 host。

**A-04** 鹊桥 HTTP 与 DSH Host 同进程。`queqiao-api` 不另起进程。若为假：后续 task 会去发明第二套监听。已用同一 `pid` 证伪「两套进程」方案。

**A-05** Overlay 通过 profile bundle 的 `dsh.bundle.patch`（`cordis.patch.yml`）挂上。不使用 freeze-h0 文案里的 `--config`。若为假：启动脚本会打到错误入口。

**A-06** `DSH_HOME` 落在 idea6 `runtime/dsh-home/`（gitignore）。启动必须从 DSH clone 目录执行 tsx。若为假：profile 找不到或 `Cannot find package 'tsx'`。

**A-07** LLM provider 允许 mock；Agent loop / Registry / Session / scoped context 必须是真 DSH。若把 loop 也 mock 掉：SP-01/02 失去合法对象。

**A-08** 领域权威在鹊桥 SQLite；`participant_id` ≠ DSH `session_id`；未认领 B 不得 `create`。功能尚未落地，决定已冻。若实施时把状态只写进 Session：BL-038～046 失去对象。

**A-09** 全仓库只有 `bindOnClaim(hostCtx, participant)` 调用 `hostCtx.agents.create`；禁止从 Agent A 的 `agent.ctx` create B。功能尚未落地，决定已冻。若实施时另写 create：BL-024 / BL-035 失败。

### TESTABLE-UNKNOWN

无。HTTP↔`hostCtx` 已用 `/probe/seam` 测过。剩下未建的是功能，不是未选的架构。

### DESIGN-DECISION-REQUIRED

无。同进程 vs 分进程、headless vs profile、`--config` vs patch，均已收口。实施 Agent 不得再选一套。

### BLOCKED

无。DSH 克隆、pin、本机 Node、loopback 端口均已具备。

---

## 3. 第一个真实 System Under Test

后续第一条验收（现在即可跑的）向这个运行中的系统发请求：

```text
curl / 浏览器
  --HTTP GET-->  127.0.0.1:8787  (Node http.Server，@queqiao/http-gateway)
  --同进程调用--> Cordis hostCtx.agents  (DSH Agent service)
  --DSH 内部-->  Registry / Session 存储（agent 身份的权威）
```

GS-01 功能接上之后，同一条路径延长为：

```text
人 / 浏览器
  --HTTP-->  同一 listener 上的鹊桥页面与 JSON API（仍是 queqiao-http，不是 stock DSH web）
  --同进程-->  relation-domain + SQLite（Relation / Participant / Package 的权威）
  --仅经 dsh-adapter.bindOnClaim(hostCtx, …)-->  ctx.agents.create / resume
  --DSH-->  Agent loop / Session（LLM 可 mock）
```

| 箭头 | 谁调用谁 | 协议 | runtime context 在谁手里 | 权威状态 | mock |
| --- | --- | --- | --- | --- | --- |
| 人 → HTTP | curl 或浏览器 → `http-gateway` | HTTP/1.1 | 监听在该 Node 进程 | 无（探测阶段） | 禁止 mock 掉 listener |
| HTTP → agents | `apply(ctx)` 里 `ctx.agents.list/create/resume` | 同进程函数调用 | Cordis `hostCtx` | DSH Registry/Session | 禁止 mock `ctx.agents` |
| 以后 API → SQLite | 鹊桥 domain | 本地文件 | 同一进程 | Account/Relation/Package | 禁止用内存假库冒充权威 |
| 以后 adapter → DSH | 仅 `bindOnClaim` | 同进程 `hostCtx.agents` | 宿主 fiber，不是 Agent A 的 ctx | session_id | LLM 可 mock；create/resume 不可 |

这条路径已经写得出来，并且已经有进程在听。

---

## 4. Walking Skeleton（已启动）

目标：选定架构能作为真实系统启动，一次请求穿过 HTTP→`ctx.agents` 这条关键 seam。不是 GS-01 业务。

### START COMMAND

在 idea6 目录：

```bash
./scripts/start-queqiao-runtime.sh
```

脚本会：设置 `DSH_HOME` 到本目录 `runtime/dsh-home/`；必要时 `plugin --profile queqiao add file:packages/dsh-overlay`；然后 `cd` 到 DSH clone，`exec node --import tsx/esm apps/cli/src/bin.ts --profile queqiao`。

### PROCESS TOPOLOGY

| 名称 | 入口 | port/socket | 责任 | 依赖 |
| --- | --- | --- | --- | --- |
| `dsh --profile queqiao` | DSH `apps/cli/src/bin.ts`，cwd = DSH clone | `127.0.0.1:8787` | Cordis host + 鹊桥 HTTP + `ctx.agents` | pin 过的 DSH；`DSH_HOME`；`@queqiao/http-gateway` |

一个进程。没有第二套 API 进程，没有 stock web 作为产品口。

本次实测 PID：`30631`。日志：`queqiao-http-gateway listening on http://127.0.0.1:8787`。

### MINIMUM REAL DEPENDENCIES

必须真实：Node、DSH clone（该 pin）、Cordis host、`ctx.agents`、本机 loopback HTTP。

本阶段可以没有：LLM、SQLite、产品页面、第二个 Agent。

绝对不能 mock：`ctx.agents`、HTTP 监听、DSH 进程本身。

### HEALTH PROBE

```bash
./scripts/probe-queqiao-runtime.sh
```

或：

```bash
curl -fsS http://127.0.0.1:8787/health
```

### INTEGRATION PROBE

```bash
curl -fsS http://127.0.0.1:8787/probe/seam
```

该请求必须进入 overlay 的 `apply(ctx)`，并调用真实 `ctx.agents.list()`。禁止返回手写 JSON 文件。

### EXPECTED OUTPUT（已捕获，2026-08-19）

```text
HEALTH {"ok":true,"product":"queqiao","surface":"queqiao-http","pid":30631,"bootAt":"2026-08-19T13:15:10.611Z","host":"127.0.0.1","port":8787}
SEAM {"ok":true,"seam":"http→ctx.agents","product":"queqiao","profile":"queqiao","pid":30631,"bootAt":"2026-08-19T13:15:10.611Z","hasCreate":true,"hasResume":true,"hasList":true,"liveAgentCount":0,"listError":null}
PROBE PASS
```

机器判定：`ok==true`，`product==queqiao`，`surface==queqiao-http`，`hasCreate/hasResume/hasList==true`，`liveAgentCount>=0`，health 与 seam 的 `pid` 相同。

### FAILURE PROOF

| 情况 | 如何失败 |
| --- | --- |
| DSH / 本进程没启动 | `curl` 连接失败，probe 非 0 |
| 用了 `--profile headless` | 无 HTTP，进程退出；`/health` 不存在 |
| 用了 `--profile web` 当产品口 | `surface` 不会是 `queqiao-http`；或打到 stock UI |
| integration seam 没接上 | `/probe/seam` 的 `hasCreate` 为 false，或 `listError` 非 null，或 `liveAgentCount==-1` |
| 静态 JSON / mock agents | 换 pid 后仍返回同一份写死 body；或 `list()` 不是函数却 `ok:true`——当前 probe 把 `hasCreate/list` 当硬条件 |
| 请求绕过目标架构（旧 Python harness） | 端口不是 8787 上这个 pid；`product` 不是 `queqiao` |
| 存储尚不可写 | 本阶段不要求 SQLite；加上 domain 后，写失败必须让认领 API 非 2xx |

---

## 5. Architecture Fitness Functions

**AF-01**
Invariant: 产品对外 surface 永远是鹊桥 HTTP（`product=queqiao`，`surface=queqiao-http`），不是 stock DSH web，不是 headless。
Probe/Test: `curl -fsS http://127.0.0.1:8787/health`。
Fail condition: `surface` 不是 `queqiao-http`，或需要打开 DSH 自带 UI 才能算「产品在跑」。
Scope: 本 Entry Gate 起强制。

**AF-02**
Invariant: HTTP 与 `ctx.agents` 必须是同一进程。
Probe/Test: `/health.pid` 与 `/probe/seam.pid` 相等，且等于 `dsh --profile queqiao` 的 OS pid。
Fail condition: 两个 pid 不同，或 seam 不调用 `ctx.agents.list`。
Scope: 本 Entry Gate 起强制。

**AF-03**
Invariant: 启动命令是 `--profile queqiao`，不是 `--profile headless`，不是把 `--profile web` 当公网入口。
Probe/Test: 启动脚本内容 + 进程命令行。
Fail condition: 启动行出现 `--profile headless` 或把 stock web 端口写成产品 URL。
Scope: 本 Entry Gate 起强制。

**AF-04**
Invariant: 全仓库只有 `bindOnClaim(hostCtx, participant)` 调用 `hostCtx.agents.create`。
Probe/Test: 实现后 `rg "agents.create"`；只允许出现在 `packages/dsh-adapter`。
Fail condition: 任何页面、plugin、测试直接 `create`；或从 `agent.ctx` create 同伴。
Scope: 写下第一行 `create` 的那个 task 起强制。

**AF-05**
Invariant: `relation-domain` 不 import `@deepseek-ai/*`。
Probe/Test: 该包的 import 图。
Fail condition: 出现 `@deepseek-ai/`。
Scope: 该包第一次提交起强制。

**AF-06**
Invariant: 未认领 participant 不得拥有 live agent。
Probe/Test: GS-01 跑完后 `/probe/seam` 的 live 列表与 SQLite：B 无 binding。
Fail condition: invited B 对应一次 `create`。
Scope: GS-01 实现起强制。

---

## 6. Implementation Entry Gate

### READY

同时成立：

- START COMMAND：`./scripts/start-queqiao-runtime.sh`
- Process topology：一个 `dsh --profile queqiao` 进程，听 `127.0.0.1:8787`
- Health probe 成功（见第 4 节捕获）
- Integration probe 成功（`http→ctx.agents`）
- 关键 seam VERIFIED（A-01～A-06）
- System Under Test 实际存在（PID 30631 这次启动）

因此：

> feature implementation may begin

GS-01 页面、SQLite、`bindOnClaim` 都写进这个已经在听的进程。不得再开一条「先写假服务器再接 DSH」的任务链。

人打开 `http://127.0.0.1:8787/health` 现在就能看到鹊桥自己的 JSON。GS-01 的文章入口将是这个同一端口上的下一页，不是另一个产品。

---

## 7. Evidence Rule（每个后续 task）

Done 不得是：新建 `.md`、改 proposal/spec、勾 checkbox、伪代码、没有 SUT 的测试、新建空目录、声称 architecture 已连接、mock 返回了正确值。

每个 implementation task 必须能回答：执行什么命令，可以观察到什么此前不存在的系统行为？

第 4 层（GS-01）的验收命令在功能落地后是：人打开鹊桥 URL 按 `golden-scenarios/GS-01.md` 走完；机器部分写入 `evidence/<run-id>/`。在那之前，本 Gate 的验收命令就是 `./scripts/probe-queqiao-runtime.sh`。

---

## Goals / Non-Goals

**Goals:**

- 守住已经 READY 的 walking skeleton。
- 在同一 listener 上交出 GS-01 URL，人按基线亲手走完 M0。
- 同一进程上跑通基线 SP-01、SP-02、SP-05。
- 证据进 `evidence/<run-id>/`。

**Non-Goals:**

- 不把本 change 写成总基线。不改写 GS-02～GS-08。不实现 coverage-matrix 里 `NOT IN M0` 的条目。
- 不另起 `services/queqiao-api` 进程。不把 `--profile headless` 或 stock DSH web 当产品。
- 不写 freeze-h0 的 A1/A2 脚本当 M0 Gate。
- 不修改 DSH 上游。

## Decisions（功能层，长在 skeleton 上）

### 1. 包切分：HTTP 已在 overlay 里

```text
浏览器
  → :8787 @queqiao/http-gateway   （已存在，后续加路由）
        ├→ @queqiao/relation-domain     禁止 import DSH
        ├→ @queqiao/participant-agent   ParticipantAgentPort
        └→ @queqiao/dsh-adapter         唯一 create/resume 入口
                → 同一进程 hostCtx.agents
                      Agent A / Session A
```

不建独立 `services/queqiao-api`。`apps/queqiao-web` 若出现，也只是同一 HTTP 上的页面资源，不是第二个 origin。

`@queqiao/heartbeat`、heartbeat worker、personal-agent-bridge 本 change 不建。它们仍被基线覆盖（BL-079 等 `NOT IN M0`）。

### 2. M0 数据只存鹊桥 SQLite

落实 BL-038～041、BL-046。表：`accounts`、`relations`、`participants`（`invited` | `claimed`）、`participant_packages`、`invites`、`agent_bindings`。未认领 B 无 package、无 binding。

### 3. 唯一 create 调用点仍是 `bindOnClaim`

落实 BL-024、BL-026、BL-035。调用方必须是宿主 `hostCtx`。M0 产品路径只对 A create 一次。SP-01 用同一函数对两个已 claimed fixture 各 create 一次；禁止用 GS-01 产品路径虚构 B。

### 4. 产品入口与帐号

落实 BL-101、BL-102、BL-105。Queqiao 自己做最小注册。字段对齐 `golden-scenarios/GS-01.md` 与 `fixture-couple-golden-v1.md`。聊天经同一 HTTP 进 adapter。不得嵌入 stock DSH UI（BL-104）。

### 5. 黄金资产只读基线

故事权威：`openspec/baseline/queqiao-mvp-baseline-review/golden-scenarios/`。本 change 不得另写第二份故事。SP-03 / SP-04 / SP-06 / SP-07 / SP-08 本 change 不跑。

### 6. 工作流

W-01 是读取已冻结 GS 资产，接到**已经在听的** `queqiao` 进程上。不是重写八个故事，也不是再发明一个服务器。

## Risks / Trade-offs

- [从第 1 层跳到第 4 层] → 本文件把 Entry Gate 写成第 3 层；tasks 先 skeleton 后 GS-01。
- [再开一个 API 进程] → A-04；AF-02。
- [用 headless / stock web] → A-02；AF-01；AF-03。
- [SP-01 做成 GS-01 虚构 B] → 产品路径断言无 Agent B。
- [改黄金故事迁就代码] → 故事只存在基线目录。
- [范围滑向 Heartbeat / B 认领] → coverage-matrix 已标 NOT IN M0。

## Migration Plan

- Walking skeleton 已在本机运行。功能增量打进同一 profile。
- 回滚：停该进程；可删 `runtime/dsh-home/` 与将来的 SQLite。无公网用户。

## Open Questions

无。
