# 数据 SOP · 三层职责可执行流程（DATA SOP）· v1

> 我是身份/层职责的设计参考。**运行请走 skill `idea7-work-loop`，不要按本文行业步骤名动手。** 你要对照 Bronze/Silver/Graph 概念时读我；你要实际访谈/写 tabular/出预览时别读我。
> 对齐：行业主流水线（接入 → 落原始 → 解析 → 抽取 → 消解 → 融合 → 结构化 → 关系 → 校验 → 消费）。
> 身份与出处字段见 `DATA-IDENTITY-PROVENANCE.md`。
> 状态：设计层（2026-08-24）。每步 = 触发条件 / 执行者 / 输入 / 动作 / 输出 / 校验 / 失败处理。

---

## 总览

```
①接入 → ②落blob → ③解析 → ④抽取 → ⑤消解 → ⑥融合 → ⑦tabular → ⑧graph → ⑨校验 → ⑩消费
（②不可变；⑨失败 = 数据不消费；任何一步的产物带 provenance）
```

---

## ① 接入（Ingest）

| 项 | 内容 |
|---|---|
| 触发 | 新原始记录到达（访谈原话 / 聊天记录 / 文件 / 归档文档） |
| 执行者 | 人工 / Agent |
| 输入 | 原始记录（原话、文件、截图、会话记录） |
| 动作 | 生成 `source_record_id`（`src:<来源系统>:<原记录id>`）；记录摄入元数据（时间 / 来源系统 / 校验和） |
| 输出 | 摄入登记（source_record_id → 原件位置 + 元数据） |
| 校验 | 元数据齐全；校验和可重放 |
| 失败处理 | 无法生成唯一 id → 不接入，记录原因 |

## ② 落原始层（Blob / Bronze）—— 不可变

| 项 | 内容 |
|---|---|
| 触发 | ①完成后 |
| 执行者 | Agent |
| 输入 | 原件 + 摄入元数据 |
| 动作 | 原样落 blob；**只追加，不改写、不加工、不删除** |
| 输出 | `blob/<source_record_id>.ext` |
| 校验 | blob 只读；任何处理产生新文件，不碰 blob |
| 失败处理 | 写入失败 → 记录，不静默 |

## ③ 解析与规范化（Parse / Clean）

| 项 | 内容 |
|---|---|
| 触发 | ②完成后（源为非结构化文本） |
| 执行者 | Agent |
| 输入 | blob 记录 |
| 动作 | 切段、类型识别、去空、统一编码；**保留指回 blob 的指针** |
| 输出 | 中间文本（可落 processed/） |
| 校验 | 每段保留 `source_record_id` + 段定位 |
| 失败处理 | 解析失败 → 记录，原 blob 不动 |

## ④ 知识抽取（Extract）

| 项 | 内容 |
|---|---|
| 触发 | ③完成后（非结构化源才做） |
| 执行者 | Agent / 模型 |
| 动作 | 候选实体 + 候选边（NER / 关系抽取 / 共指）；**不做完整图** |
| 输出 | 候选三元组（带 source_record_id） |
| 校验 | 每条候选带出处指针 |
| 失败处理 | 低置信候选单独标记，不混入确定 |

## ⑤ 实体消解（Entity Resolution）—— 关键步

| 项 | 内容 |
|---|---|
| 触发 | ④产出候选实体后 |
| 执行者 | Agent + 人工复核 |
| 动作 | 去重、合并"同一现实对象的多种叫法" → 生成 `entity_id`；写 sameAs 链 |
| 输出 | entity_id 注册表 + sameAs |
| 校验 | **低置信合并进人审队列（不自动）** |
| 失败处理 | 无法消解 → 标 pending，不强行合并 |

## ⑥ 融合与冲突处理（Entity Fusion）

| 项 | 内容 |
|---|---|
| 触发 | ⑤注册表就绪后 |
| 执行者 | Agent + 人工 |
| 动作 | 属性冲突规则、置信度评估、复核队列 |
| 输出 | golden 属性集（带 state：declared/observed/verified） |
| 校验 | 冲突裁决记录（谁判的、何时） |
| 失败处理 | 低置信 → 人审，不自动裁决 |

## ⑦ 写入结构化层（Silver / Tabular）

| 项 | 内容 |
|---|---|
| 触发 | ⑥ golden 集就绪后 |
| 执行者 | Agent |
| 动作 | 实体表 + 属性 + state + **source_record_id**（全粒度，少聚合） |
| 输出 | tabular 数据（完整 provenance 字段） |
| 校验 | 每行有 source_record_id / entity_id / derived_by / derived_at / state |
| 失败处理 | 缺 provenance → 行不写入，记录 violation |

## ⑧ 物化关系层（Graph）

| 项 | 内容 |
|---|---|
| 触发 | ⑦ tabular 就绪后 |
| 执行者 | Agent |
| 动作 | 用**同一套 entity_id** 建节点/边；边带 provenance（source_record_id + 可选 valid_at） |
| 输出 | graph 数据（节点 id = entity_id） |
| 校验 | 节点 ∈ entity 注册表；边带 provenance |
| 失败处理 | 孤立节点/无出处边 → 不写入，记录 |

## ⑨ 校验与对账

| 项 | 内容 |
|---|---|
| 触发 | 每次数据变更后（⑦⑧ 之后） |
| 执行者 | 脚本 / 插件（机械，不靠记忆） |
| 动作 | 行数/实体数对账、必填 provenance、约束校验（source resolve / entity 存在 / 边出处） |
| 输出 | 校验报告（violations 列表） |
| 失败处理 | **violations 列出，不静默；违规数据不可消费（进不了书）** |

## ⑩ 消费

| 项 | 内容 |
|---|---|
| 触发 | ⑨ 通过后 |
| 执行者 | 页面工序 |
| 动作 | tabular 字段（带 source）→ 页面 Schema → 渲染 |
| 校验 | 只读 tabular（带 source），不直接读 blob |
| 失败处理 | 缺数据 → 页面标缺口，不假装 |

---

## 不变量（SOP 全程）

1. **blob 不可变**——原始证据不默默改写
2. **每条派生事实可回溯**——source_record_id 指回 blob（PROV：谁/何时/何活动）
3. **图是投影**——能从 tabular + 规则/抽取重放
4. **层间用契约与对账**——⑨ 机器跑，不靠对话记忆
5. **低置信进人审**——消解/融合不自动吞

## 现有工程对应（2026-08-24 诚实状态）

| SOP 步 | 现有对应 | 状态 |
|---|---|---|
| ①② | `idea7-data/db/blob/` | ⚠️ 已建但无 source_record_id 生成规则 |
| ③④⑤⑥ | （无独立实现） | ❌ 未实现——这是"从零梳理案例"要做的 |
| ⑦ | `idea7-data/db/tabular/fields.json` | ⚠️ 已建但缺 provenance 字段、8/22 后未维护 |
| ⑧ | `idea7-data/db/graph/nodes.json` | ⚠️ 已建但节点 id 未统一 entity_id |
| ⑨ | `models.py` + validate-*.py | ❌ models.py 与 tabular 脱节（dataKind extra_forbidden）；dsc-1 无源码 |
| ⑩ | pages-content → validate → render | ✅ 链路存在 |

**结论**：SOP 把"数据怎么被正确维护"写成可执行步骤；现有工程的缺口（抽取/消解/校验从未运行）如实标注，落地改造需负责人单独拍板。
