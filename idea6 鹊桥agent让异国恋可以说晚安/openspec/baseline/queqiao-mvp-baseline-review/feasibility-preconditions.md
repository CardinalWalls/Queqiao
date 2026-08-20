我是 DSH 可行性前提账本：哪些官方能力已证实、哪些必须跑 spike、哪些根本不依赖 DSH。要写 spike、pin 版本、或判断某能力该不该向 DSH 要时读我。只在实现某个已编号 spike 的代码、或只改鹊桥自己的帐号/关系表时，去读那张施工单或 coverage-matrix，别把整本账当工单。

目的只有一个：把「DSH 官方已有能力」与「鹊桥仍然必须自己验证的假设」分开。

# 3. DSH Feasibility Preconditions

目的只有一个：

> **把“DSH 官方已有能力”与“鹊桥仍然必须自己验证的假设”分开。**

截至 **2026-08-19**，DSH 官方仓库仍明确标记为 developer preview，并警告会发生 compatibility-breaking changes。因此工程必须 pin 一个确定 commit/version，Baseline 不以“永远兼容 master”为前提。 ([GitHub][4])

## 3.1 已被当前官方能力直接支持

| ID    | 鹊桥依赖的能力                                                         | 当前证据状态              |
| ----- | ---------------------------------------------------------------------- | ------------------------- |
| FP-01 | DSH 是 Cordis plugin composition；支持 Profile / Bundle / Patch 叠加。 | `VERIFIED`                |
| FP-02 | 可以程序化 `ctx.agents.create()` 创建 fresh agent。                    | `VERIFIED`                |
| FP-03 | 可以 `ctx.agents.resume()` 恢复 persisted session。                    | `VERIFIED`                |
| FP-04 | create/resume 接受 `setup`，可在 Agent publish 前构造 scoped world。   | `VERIFIED`                |
| FP-05 | creator 获得 `AgentHandle.dispose()`。                                 | `VERIFIED`                |
| FP-06 | Agent 有自己的 scoped context。                                        | `VERIFIED`                |
| FP-07 | Agent 有自己的 Session identity。                                      | `VERIFIED`                |
| FP-08 | Session 是 append-only typed event log。                               | `VERIFIED`                |
| FP-09 | Session 有 persistence seam。                                          | `VERIFIED`                |
| FP-10 | 官方提供 JSONL persistence。                                           | `VERIFIED`                |
| FP-11 | 官方提供 SQLite persistence。                                          | `VERIFIED`                |
| FP-12 | Persisted Session 可以被重新加载。                                     | `VERIFIED`                |
| FP-13 | Profile 可通过 bundle/patch/overlay 定制，而不要求 fork upstream。     | `VERIFIED`                |
| FP-14 | per-agent scope 可以隔离该 Agent 的 scoped registrations/lifetime。    | `VERIFIED AS COMPOSITION` |
| FP-15 | per-agent scope 不是安全沙箱。                                         | `VERIFIED LIMITATION`     |
| FP-16 | stock DSH Web 没有鹊桥所需的公网用户认证层。                           | `VERIFIED LIMITATION`     |
| FP-17 | DSH 当前处于快速迭代 developer preview。                               | `VERIFIED LIMITATION`     |

Profile/Bundle/Patch 是正式 DSH boot composition 机制：Profile 堆叠 bundles，并继续应用 profile patch、home patch 与 `--patch` overlays。 ([GitHub][5])

---

## 3.2 不是继续讨论，而是必须跑出来的 Architecture Spikes

| Spike                               | 要证明的唯一事实                                                                                     | Owner                     | 固定 Evidence                                           | PASS                                                     |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------- | -------------------------------------------------------- |
| SP-01 `dual-agent-host`             | 一个 Queqiao DSH Host 能同时 create/resume A、B 两个顶层 Agent，并保持不同 Session/scoped services。 | DSH Integration           | session ids、tool registry dump、trace、两个 Agent 输出 | A/B 同时存在；调用自己的 scoped provider；互不串 session |
| SP-02 `package-injection`           | `setup(agentCtx)` 能把指定 Participant Package 对应 provider/prompt/tools 注入到正确 Agent。         | DSH Integration + Backend | A/B 不同 canary package + trace                         | A 只能读 A fixture；B 只能读 B fixture                   |
| SP-03 `dispose-resume`              | Agent dispose 后，后续请求可以从固定 Session + Package 恢复体验。                                    | DSH Integration           | create→interaction→dispose→process restart→resume trace | 第二轮正确引用上一轮状态；没有重复副作用                 |
| SP-04 `scope-leak-canary`           | 同 Host 的普通运行配置不会把 A scoped runtime data 提供给 B。                                        | Test/Security             | `A_ONLY_CANARY_7F31` 多路径攻击记录                     | B 的 prompt/tool/output 中零 canary                      |
| SP-05 `gateway-boundary`            | 公网请求只经过 Queqiao Gateway；DSH endpoint 对公网不可达。                                          | Backend/Infra             | network test + route test                               | 公网只能进入 Queqiao API                                 |
| SP-06 `provider-logical-separation` | 相同 LLM provider 下，A/B request payload 由各自 Session 构造，不混合对方 Package。                  | DSH Integration           | request capture with synthetic canaries                 | 每个 request 只含该 Participant 获准上下文               |
| SP-07 `personal-agent-bridge`       | Bridge 可以在不读取 PA memory store 的条件下得到固定 `DisclosureEnvelope`。                          | PA Integration            | stub PA + contract tests                                | Runtime 只看到 schema 输出                               |
| SP-08 `heartbeat-no-agent`          | Heartbeat pending 期间 Agent 可以不存在，而 Domain Task 继续存在并最终执行。                         | Backend                   | DB state + process inspection + GS-04 trace             | pending 时无 live agent；重新进入后任务正确继续          |

其中 SP-04 的通过只证明**鹊桥组合没有普通串线**，不把 DSH scope 宣称为安全沙箱；官方已经明确 scope 不具有这个安全语义。 ([GitHub][2])

---

## 3.3 明确不依赖 DSH 的东西

| ID    | 能力                                  | 所属           |
| ----- | ------------------------------------- | -------------- |
| ND-01 | Account / login                       | Queqiao        |
| ND-02 | Relation / Invite                     | Queqiao        |
| ND-03 | Participant Package                   | Queqiao        |
| ND-04 | Artifact                              | Queqiao        |
| ND-05 | Heartbeat state machine               | Queqiao        |
| ND-06 | ReleaseCondition                      | Queqiao        |
| ND-07 | SemanticEvent / RelationEvent         | Queqiao        |
| ND-08 | Working Stack ACL                     | Queqiao        |
| ND-09 | Human Approval                        | Queqiao        |
| ND-10 | Relationship Replay projection        | Queqiao        |
| ND-11 | Public authentication / authorization | Queqiao        |
| ND-12 | Personal Agent protocol               | Queqiao        |
| ND-13 | Personal Secret storage               | Personal Agent |
| ND-14 | Personal Agent private reasoning      | Personal Agent |

---

[1]: https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/core.md "deepseek-harness/docs/subsystems/core.md at master · deepseek-ai/deepseek-harness · GitHub"
[2]: https://github.com/deepseek-ai/deepseek-harness/blob/master/.agents/notes/implemented/architecture/2026-07-08-agent-scope-contexts.md?utm_source=chatgpt.com "2026-07-08-agent-scope-contexts.md"
[3]: https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/client/connection/README.md "deepseek-harness/packages/client/connection/README.md at master · deepseek-ai/deepseek-harness · GitHub"
[4]: https://github.com/deepseek-ai/deepseek-harness "GitHub - deepseek-ai/deepseek-harness: DeepSeek Harness: Everything is a Plugin. · GitHub"
[5]: https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/architecture.md?utm_source=chatgpt.com "deepseek-harness/docs/architecture.md at master"
