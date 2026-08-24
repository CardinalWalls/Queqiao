# 三库数据架构（DATA STORE · blob / tabular / graph）

> 数据的存储分三个库，各司其职。**文案从 Tabular 渲染；原始来自 Blob；主体关系在 Graph。**
> 这是"数据怎么存"的权威定义。状态：v1，随素材演进。

---

## 总览

```
idea7-data/db/
├── blob/      原始来源（原样，不可改）
├── tabular/   结构化字段表（每条：来源 + 去向 + 值 + 层级）
└── graph/     主体关系（实体节点 + 关系边）
```

---

## 1 · Blob —— 存原始来源

- 存**原样**的原始素材：访谈原始文本、聊天记录、Eazo 归档原文、data-case 原样。
- 规则：**只读，不改写、不加工、不删除**。任何处理都产生新文件，不碰 blob。
- 每个 blob 有 `blobId`，被 Tabular 的 source 引用。

```
blob/
  interview-v1.original.md     # Eazo 归档原样
  identity-and-now.json        # data-case 原样
  interview-turn1.json         # 访谈轮次原样
  chat-2026-03-08/             # 聊天记录（分批）
```

## 2 · Tabular —— 结构化字段表（来源 + 去向）

每条结构化字段一行，**必须带来源和去向**：

| 列 | 含义 |
|---|---|
| `id` | 字段唯一 id |
| `value` | 字段值（creator-stated 保留原话） |
| `source` | **来源**：blobId（或 creator-stated 直接标注） |
| `destination` | **去向**：被哪个页面/渲染/工序消费 |
| `level` | 层级（status / plan / event / fact / time） |
| `state` | 确认状态（confirmed / candidate / pending） |

```
tabular/
  fields.json         # 所有字段（含来源/去向）
  pages.json          # 每页需要哪些字段（页面 Schema）
```

**去向示例**：`three_plans.interp` → destination: `tonight.interpretation`（被今晚页消费）。

## 3 · Graph —— 识别主体

- 节点 = 主体（person / event / period / topic / challenge / plan）。
- 边 = 关系（belongs-to / responds-to / occurs-in / involves）。

```
graph/
  nodes.json    # 实体节点
  edges.json    # 关系边
```

**示例**：
```
节点：me(夏纳), her(英扎), 三个计划(plan), 今晚行动(event), 丽江(period)
边：
  夏纳 --involves--> 三个计划
  英扎 --sets--> 三个计划        # 她嘱托/定下的
  今晚行动 --responds-to--> 三个计划
  三个计划 --occurs-in--> 丽江(period)
```

---

## 4 · 规则

1. **Blob 只读**；一切加工产物在 tabular/graph；
2. **每条 tabular 字段必带 source + destination**——没有去向的字段不存（或标 pending）；
3. **Graph 识别主体**：谁、属于哪个时期、回应什么——关系来自 blob 原话或 creator 确认；
4. 文案渲染**只读 tabular**（经 book-writing skill 审查），不直接读 blob。

---

## 5 · 迁移状态

| 库 | 状态 |
|---|---|
| blob | ⏳ 待归档（interview-v1、data-cases 原样搬入） |
| tabular | ⏳ 待生成（从 blob 提取字段 + 来源/去向） |
| graph | ⏳ 待建（主体节点 + 关系边） |

---

## 6 · 与身份/出处模型对应 + 现有缺口（2026-08-24 增补）

> 完整设计见 `DATA-IDENTITY-PROVENANCE.md`（身份与 provenance 模型）与 `DATA-SOP.md`（三层职责可执行流程）。
> 本文件（DATA-STORE v1）是"存什么"的架构定义；上两文件是"怎么确定理解、怎么被维护"的设计。

| 新设计 | 本文件对应 | 现有缺口（查证） |
|---|---|---|
| 证据层（Bronze） | §1 blob | 无 `source_record_id` 生成规则；"原话"可信度未标 |
| 结构化层（Silver） | §2 tabular | 缺 `source_record_id`/`derived_by`/`derived_at` 字段；source 是自由文本非 `src:` 引用 |
| 关系层（Graph 投影） | §3 graph | 节点 id 未与 `entity_id` 统一；边无 provenance 字段 |
| 校验 | §4 规则 + models.py | models.py 与 tabular 脱节（dataKind extra_forbidden）；dsc-1 无源码从未运行 |

**结论（2026-08-24）**：三库"存什么"方向与行业一致（证据/事实/关系），但**无共享身份链 + 校验从未运行**——这就是"对数据的理解悬空、数据一团浆糊"的根因。落地改造（生成规则、provenance 字段、校验器修复）需负责人拍板后执行。
