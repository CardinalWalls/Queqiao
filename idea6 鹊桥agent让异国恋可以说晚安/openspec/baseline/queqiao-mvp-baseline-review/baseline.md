我是鹊桥 MVP 的总基线：已经冻结的结论、黄金场景、DSH 前提和体验审核门都在这棵目录里。要判断一条结论还算不算数、或开新的施工 change 之前读我。已经在按某一张施工单写代码、只关心当前 milestone 怎么落地时，去读那张 change，别把我当成工单。

**权威层级**

```text
本目录 = AUTHORITATIVE BASELINE
openspec/changes/ship-m0-first-thing-agent/ = CURRENT IMPLEMENTATION TARGET（第一张施工单）
```

施工 change 必须引用本目录里的 `BL-xxx` / `GS-xx` / `SP-xx` / `M0…M6`，不得重新定义它们。未实现不等于未覆盖：Heartbeat、B 认领、私人 Agent 桥等仍在 Coverage Matrix 里，只是 `Implementation: NOT IN M0`。Coverage Matrix 和 Golden Scenarios 是第 1 / 第 4 层；Walking Skeleton 与 Entry Gate 写在当前施工单 `design.md` 里，不在本目录另开一份总工单。

**来源与禁令**

- 来源：`架构讨论/开工基线.md`（QQL-BLR-001）。旧 `架构讨论/鹊桥 MVP Proposal｜异国恋也可以说晚安.md` 不是规范输入。
- 本轮不重新做架构裁决。工程只允许三种处理：`FROZEN` 直接实现；`VERIFY/SPIKE` 结论不变、只验证 DSH 是否真有所依赖能力；`ACCEPTANCE` 由可运行体验判定 Pass / Fail，Spec 本身不构成审核节点。
- 人只审核可以亲手体验的成果。不审核 Spec、Class、API、目录、ADR、单元测试或 DSH 配置。

**本目录里的文件**

| 文件                           | 何时读                                                                  | 何时别读                       |
| ------------------------------ | ----------------------------------------------------------------------- | ------------------------------ |
| `coverage-matrix.md`           | 要查某条冻结结论编了什么号、覆盖哪个场景、落在哪个 milestone、M0 做不做 | 只想看某一个黄金故事怎么演时   |
| `golden-scenarios/`            | 要实现或验收某个 GS，或要抄固定数据包时                                 | 想改故事来迁就代码时——不许改   |
| `feasibility-preconditions.md` | 要分清 DSH 已证实能力、必须 spike 的假设、鹊桥自己承担的东西时          | 只在写页面文案时               |
| `milestone-acceptance.md`      | 要知道人怎么亲手判 Pass/Fail、下一扇门是哪扇时                          | 想用「代码写了」代替体验审核时 |

**施工 change 怎么引用**

`ship-m0-first-thing-agent` 必须显式引用，且不得改写：

```text
GS-01
SP-01 / SP-02 / SP-05
M0
以及 coverage-matrix 里 Implementation 列为 M0 的全部 BL-xxx
```

它不实现、但仍被本基线覆盖的例子：

```text
BL-079 Heartbeat 是 Queqiao Domain 中的 durable relation task
Coverage: GS-02/04
Milestone: M1/M3
Implementation: NOT IN M0
```

**基线冻结之后，第一张施工单才是 M0。** 开工顺序见开工基线第 5 节；那是实施顺序，不是把本目录缩成 M0。
