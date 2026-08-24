# 身份与 Provenance 模型（DATA IDENTITY & PROVENANCE）· v1

> 用途：回答"对数据的理解在哪里确定"。行业实践（Bronze/Silver/Graph + canonical id + PROV）与本项目现有设计（DATA-STORE / models.py）对齐后的身份与出处模型。
> 本文件**不绑定现有文件名**——它定义概念模型与最小字段；与现有工程的映射见末尾章节。
> 状态：设计层（2026-08-24），待负责人审定后落地。

---

## 1 · 一句话

**每一条数据的理解，由它的出处（provenance）确定：谁能指回"哪条原始证据、谁在什么时候、用什么活动生成的"，谁就是可信的；指不回去的，不可消费。**

---

## 2 · 三层 id 链条（核心）

行业："跨层一致靠共享身份（canonical id / sameAs），不靠三张表碰巧长得像。"

```
source_record_id     ← 证据层（Blob/Bronze）：原始记录唯一 id
        ↓ 抽取/消解
entity_id            ← 实体层（Silver/Tabular）：现实世界对象稳定 id
        ↓ 引用
graph_node_id        ← 关系层（Graph）：= entity_id（不另造）
```

### 2.1 生成规则（可校验）

| id | 格式 | 示例 | 说明 |
|---|---|---|---|
| `source_record_id` | `src:<来源系统>:<原记录id>` | `src:interview:1787408204400-turn1` | 原始证据唯一 id；来源系统 = interview / chat / file / blob |
| `entity_id` | `ent:<类型>:<slug>` | `ent:person:her` `ent:period:lijiang` `ent:plan:spain` | 现实对象稳定 id；由实体消解/人工复核产生 |
| `graph_node_id` | = `entity_id` | 同左 | 图节点复用实体 id，不另造 |
| `sameAs` | 多源指同一实体 | `ent:person:her sameAs src:chat:...` | 冲突多源 → 记 sameAs 链或合并到 canonical |

### 2.2 硬规则

1. 每条**派生事实**（tabular 行 / 图边）必须能指回 `source_record_id`
2. 每个**图节点** id 必须 = 某个 `entity_id`（或显式 sameAs 链）
3. 没有共享身份 → 三层是孤岛，无法校验"图里这句话从哪来的"

---

## 3 · Provenance 最小字段清单

每条派生事实（tabular 行 / 图边）必带：

| 字段 | 含义 | 可校验规则 |
|---|---|---|
| `source_record_id` | 指回证据层哪条记录 | 必须存在且可 resolve |
| `entity_id` | 本条派生事实对应的现实对象 | 必须存在（或标 `pending`） |
| `derived_by` | 谁/什么活动生成 | 枚举：interview / sidewrite / extraction / manual |
| `derived_at` | 何时生成 | ISO 时间戳 |
| `state` | 证据状态 | 枚举：declared / observed / verified / rejected |
| `conflict` | 多源冲突裁决（可选） | 低置信 → 人审队列，不自动 |

**图边额外带**：`source_record_id` + 可选 `valid_at`（时态）。

### 3.1 state 语义（取代现在混杂的 confirmed/candidate/reference）

| state | 含义 | 能否进书 |
|---|---|---|
| `declared` | 负责人/原话说出的原话 | 未审前不直接进 |
| `observed` | 从原始证据观察到（聊天/文件） | 待确认 |
| `verified` | 经负责人确认/审定 | ✅ 可进 |
| `rejected` | 被否决（保留原文，不删） | ❌ 不进 |

---

## 4 · 校验规则（对账/约束）

1. 每条 tabular 行必须有 `source_record_id` 且能 resolve 到 blob 记录
2. 每个图节点 id 必须 ∈ entity_id 注册表（或显式 sameAs）
3. 图边必须带 provenance（`source_record_id`）
4. 校验失败 = 该数据**不可消费**（进不了书），violations 列出不静默
5. 派生链可重放：从 blob + 规则/抽取能重生成 tabular/graph（图是投影）

---

## 5 · 与现有工程的映射（不绑定文件名，但指明对应）

| 新设计 | 现有对应 | 现有缺口（2026-08-24 查证） |
|---|---|---|
| 证据层 | `idea7-data/db/blob/` | blob 无 source_record_id 生成规则；"原话"可信度未标（§58 非原话的教训） |
| 结构化层 | `idea7-data/db/tabular/fields.json` | 缺 source_record_id 字段；source 是自由文本（如 `creator-stated（runs/identity-and-now）`），非 `src:` 可解析引用 |
| 关系层 | `idea7-data/db/graph/nodes.json` | 节点 id（me/her/period-*）未与 entity_id 统一；边无 provenance 字段 |
| 校验 | `models.py` + `validate-*.py` | models.py 不认识 dataKind（extra_forbidden，与 tabular 脱节）；dsc-1 无源码从未运行 |
| 流程 | `CLOSED-LOOP.md` / `WORKFLOW.md` | 有设计图无 SOP（无 触发/执行者/产物/校验 逐条） |

---

## 6 · 与行业实践的对齐声明

| 行业原则 | 本设计落实 |
|---|---|
| 先定权威层 | blob 只追加不可改；tabular 可覆盖但必带 provenance |
| 身份先于存储 | 三层 id 链条先定义（§2），再谈存储 |
| 派生必须可回溯 | 每条派生事实带 source_record_id（§3） |
| 非结构化必含抽取→消解→再入图 | SOP 第③⑤步（见 DATA-SOP.md） |
| 图默认当投影 | 图节点 = entity_id，可从 tabular+规则重放 |
| 层间用契约与对账 | 校验规则（§4）机器可跑 |
| 不必教条三物理库 | 一目录三角色即可，职责分离优先 |

---

## 7 · 现状诚实结论（2026-08-24）

现有三库的**设计方向**与行业一致（blob=证据、tabular=结构化、graph=投影），但：
- 校验引擎从未通过（models.py 与 tabular 字段脱节）
- dsc-1 插件无源码，从未真正运行
- tabular 自 8/22 后无维护
- 无共享身份链 → 三层互不引用，理解悬空

**"对数据的理解在哪里确定"的答案 = 每条数据的 `source_record_id` 能否 resolve。** 指得回去 = 理解成立；指不回去 = 该数据不成立，标 rejected/pending，不消费。
