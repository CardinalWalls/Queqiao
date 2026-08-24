# 文档闭环地图（CLOSED LOOP · 文档系统）· v3

> 2026-08-22：文档没闭环 = 各写各的、断链、矛盾、无状态。本文是**文档系统的主闭环**：每份文档有角色/状态/上下游，互相引用，改一处联动全部。
> 原则：**文档是规则（人读可改），Plugin 是执行（机器跑）。文档之间必须闭环——没有孤岛。**

---

## 1 · 文档闭环（一张图）

```
                    ┌────────────────────────────┐
                    │  OVERALL-DESIGN（整体图）    │ ← 新部件先来这里有位置
                    │  角色：部件/上下游/边界      │
                    └─────────────┬──────────────┘
                                  ↓
                    ┌────────────────────────────┐
                    │  CLOSED-LOOP（本文：文档地图）│ ← 每份文档角色/状态/上下游
                    └─────────────┬──────────────┘
                                  ↓
        ┌─────────────────────────────────────────────┐
        │  设计规则层（每页/每块）                        │
        │  PAGES-DESIGN（整本书 beats + 每页）           │
        │  PAGES-SCHEMA（字段级）  ←→  pages-content.json│ ← 数据与文档必须一致
        │  COVER-DESIGN（P1）  WE-DYNAMIC（P2）          │
        │  BOOK-DESIGN-PRINCIPLES（层级）                │
        │  READER-GUIDE-OUTPUT（读者问题）               │
        │  SIDEWRITE-PLAN（侧写）  INTERACTION-MODEL     │
        └─────────────┬───────────────────────────────┘
                      ↓ 规则进数据（pages-content 每字段带 source）
        ┌─────────────────────────────────────────────┐
        │  数据层（idea7-data/）                        │
        │  db/（blob/tabular/graph + schema 规则）      │
        │  pages-content.json → book-preview.json       │
        └─────────────┬───────────────────────────────┘
                      ↓ Plugin 执行
        ┌─────────────────────────────────────────────┐
        │  Plugin（dsc-1 校验投影 / bkl-7 每页检查       │
        │          / clp-9 问题→应修层 / cmm-8 沟通）    │
        └─────────────┬───────────────────────────────┘
                      ↓ 反馈
        ┌─────────────────────────────────────────────┐
        │  OWNER-FEEDBACK-LOG（唯一权威）→ 改对应文档     │
        │  → 回到 OVERALL-DESIGN/设计规则层（闭环）       │
        └─────────────────────────────────────────────┘
```

**闭环**：整体图 → 文档地图 → 设计规则 → 数据 → Plugin 执行 → 反馈 → 改文档 → 回到整体图。**没有孤岛。**

---

## 2 · 每份文档的角色 / 状态 / 上下游（闭环核心）

| 文档 | 角色 | 状态 | 上游（读什么） | 下游（喂什么） |
|---|---|---|---|---|
| `OVERALL-DESIGN.md` | 整体图：新部件先有位置 | ✅ 活 | — | 一切 |
| `BOOK-SPEC.md` | **书规格层**：书本身是什么/形态/每页规格/全书要求/完成判定 | draft（2026-08-24 新增，待审定） | OVERALL + 已定案文档 + 负责人校正 | 每页规格 → 页面完成判定 |
| `CLOSED-LOOP.md`（本文） | 文档地图 + 闭环分工 | ✅ 活 | OVERALL | 接手人 |
| `WORKFLOW.md` | 整体流程（10 步） | ✅ 活 | OVERALL | 执行 |
| `PAGES-DESIGN.md` | 整本书 beats + 每页设计 | draft | 各页文档 | 页面定义集 |
| `PAGES-SCHEMA.md` | 每页字段级 | draft | PAGES-DESIGN | pages-content |
| `COVER-DESIGN.md` | P1 封面（含表达意图） | draft | PITCH/素材 | cover 字段 |
| `WE-DYNAMIC-WORKFLOW.md` | P2（读者意义/解读/表达意图） | draft | 素材 | we 字段 |
| `BOOK-DESIGN-PRINCIPLES.md` | 一页内层级 | draft | 设计通识 | 渲染 |
| `READER-GUIDE-OUTPUT.md` | 每页读者问题 | v1 | reader-guide skill | 页面设计 |
| `SIDEWRITE-PLAN.md` | 侧写方法+评估 | 计划 | 素材 | 侧写产物 |
| `INTERACTION-MODEL.md` | 交互+状态机 | draft | RELATIONSHIP | P3/Eazo |
| `RELATIONSHIP-MODEL.md` | 关系模型 | draft | 访谈 | 数据 |
| `DATA-STORE.md` | 三库定义 | v1 | 反馈#7 | 数据层 |
| `OWNER-FEEDBACK-LOG.md` | 反馈唯一权威 | #1–#15 | 每次反馈 | 改文档 |
| `NOTES.md` | 活的理解 | v4.x | 全部 | 跨 session |
| `_eazo-pastes/` | Eazo 归档（不权威） | 归档 | — | 对照 |

**角色不重叠**：每个文档一个职责；改了任何一个，检查它的下游（表里"下游"列）是否要联动。

---

## 3 · 文档联动规则（闭环的机制）

1. **改 Schema 文档 → 检查 pages-content.json 是否一致**（字段增删同步）；
2. **改数据 → 检查 Schema 文档是否还匹配**（PAGES-SCHEMA 等）；
3. **新部件 → 先在 OVERALL-DESIGN 有位置，再创建文档**（防反复发明）；
4. **反馈 → 进 OWNER-FEEDBACK-LOG → 改对应文档 → 重跑 Plugin → 闭环**；
5. **过程产物 → 归档 _archive**（不留在活文档区）。

---

## 4 · 当前状态（诚实）

**活的**：OVERALL / CLOSED-LOOP / WORKFLOW / PAGES-DESIGN / COVER-DESIGN / WE-DYNAMIC / DATA-STORE / OWNER-FEEDBACK / NOTES；Plugin 4 个运行中；数据 `consistent: true`。

**需要检查的（可能断链）**：
- `PAGES-SCHEMA.md`（v1）可能落后于 pages-content 实际结构——待核对；
- `SAMPLE-DATA.md`（v4.1 提及）可能过时（化名/字段已演进）——待核对；
- `INTEGRATION-MAP.md`、`CREATOR-BRIEF.md` 角色未在上表——待归类。

**卡点（不变）**：每页表现方法未定案——闭环就绪，表现本身待负责人读感定夺。

---

## 5 · 接手人（照这个把文档闭环跑起来）

1. 读 OVERALL → CLOSED-LOOP（本文）→ WORKFLOW；
2. 每页：读设计文档（规则）→ 核对 pages-content（数据一致）→ 跑 Plugin → 看报告；
3. 反馈 → OWNER-FEEDBACK-LOG → 改对应文档（联动下游）→ 重跑 → 交付。
