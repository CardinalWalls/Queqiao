# 闭环与文档 · 当前系统总览（CLOSED LOOP）· v2

> 2026-08-22 整理：停止膨胀，理清"哪些是活的、哪些是过程产物、闭环怎么走"。
> 原则：**闭环 = Plugin（执行体，机器跑）；设计 = 文档（规则，人读可改）**。

---

## 1 · 闭环（Plugin，运行中）

| Plugin | 执行什么 | 产物 |
|---|---|---|
| **dsc-1** | 校验三库 + 投影 + 内容审查（禁词/占位符净化） | `book-preview.json` / `apply-debug.json` |
| **bkl-7** | 整本书布局检查 + 每页数据完备（5 条就绪标准） | `pages/layout-report.json` / `pages/page-process-report.json` |
| **clp-9** | 闭环驱动：每页问题 → 自动映射到应修层 | `pages/closed-loop-report.json` |
| **cmm-8** | 沟通：生成给负责人看的内容 | `communications/last.json` |

**一条链**：数据 → dsc-1（校验+投影）→ bkl-7（每页检查）→ clp-9（问题→应修层）→ cmm-8（沟通）。

---

## 2 · 设计文档（规则，人读可改）

| 文档 | 管什么 | 状态 |
|---|---|---|
| `CLOSED-LOOP.md`（本文件） | 闭环分工 + 当前状态 | v2 本次整理 |
| `OVERALL-DESIGN.md` | 整体图（部件/上下游） | 已更新 |
| `WORKFLOW.md` | 整体流程（10 步闭环） | 已建立 |
| `PAGES-DESIGN.md` | 每页设计 + 整本书 beats | 已更新 |
| `PAGES-SCHEMA.md` | 每页字段级 Schema | draft |
| `COVER-DESIGN.md` | P1 封面设计（含表达意图 2b） | draft |
| `WE-DYNAMIC-WORKFLOW.md` | P2 设计（读者意义/解读/表达意图 4a） | draft |
| `EXPRESSION 规则` | 插件配置 `db/schema/expression-rules.json`（E/Q，机器读） | ✅ |
| `BOOK-DESIGN-PRINCIPLES.md` | 一页内信息层级 | draft |
| `READER-GUIDE-OUTPUT.md` | 每页读者问题 | v1 |
| `DATA-STORE.md` | 三库权威定义 | v1 |
| `SIDEWRITE-PLAN.md` | 侧写方法 + 评估闭环 | 计划 |
| `OWNER-FEEDBACK-LOG.md` | 反馈唯一权威存储 | #1–#15 |
| `NOTES.md` | 活的理解文档 | v4.x |

---

## 3 · 闭环怎么走（接手人照这个）

```
1. 读设计文档（每页规则：读者意义/解读/表达意图/逻辑）
2. 跑 Plugin（dsc-1 校验投影 → bkl-7 每页检查 → clp-9 映射 → cmm-8 沟通）
3. 看闭环报告（closed-loop-report.json：每页问题 → 应修层）
4. 按应修层改：数据层（改数据）/ 内容审查（dsc-1 已处理）/ 表现层（按设计文档调）
5. 重跑 → 再检查 → 通过 → 交付
```

**反馈回流**：问题不靠人脑归类——clp-9 自动映射（空→数据层、占位符→数据层、禁词→内容审查、其他→表现层）。

---

## 4 · 当前状态（诚实）

**活的（可用）**：
- ✅ 数据层：三库 + 校验引擎（Pydantic）+ canonical schema，`consistent: true`
- ✅ 闭环：4 个 Plugin 运行中，闭环报告工作
- ✅ 封面：标题/副标题/处境/玩法已定（数据层）
- ✅ 书稿 v4：整本书 beats + 严格 ground 素材

**未定/卡点**：
- ⚠️ **每页表现方法未定案**——P2 被多次否决（"很烂"），cover 也被否过；表现方法需要负责人读感定夺，闭环已就绪但"表现"本身没通过
- ⚠️ 数据部分为合理推算（作息时刻），非 confirmed——待真实值替换
- ⚠️ 今晚页 state/words 缺（边界）

**过程产物（已归档到 _archive 或可忽略）**：ADJUDICATED.md / SETTLE-LIST.md / P2-candidates.md / BOOK-DRAFT.md（迭代稿）/ EXPRESSION-CONTRACT-WRONG.md

---

## 5 · 下一步（唯一卡点）

**定表现方法**（负责人读感）→ 写进各页设计文档 → 实现 → reader-sim 审核 → 通过 → 交付。
闭环已就绪；缺的是"表现"本身被认可。
