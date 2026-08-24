---
name: book-copy
description: The single authority for producing project-level copy for Idea 7's book pages (书名/副标题/处境 hook/玩法/介绍/教程/扉页归属). Copy cannot come out of nowhere — every sentence needs a method, accumulated quality requirements, and a case. Use it for every project-level copy element in a Page Brief; never write cover copy by intuition.
---

# Book Copy — 项目层文案（封面/玩法/介绍/教程）

## Why this skill exists

The owner rejected cover copy that was not plain human speech: 「翻开这本书，你可以读，也可以写」「她的那一面，还空着」「写下去，书就不会结束」are not how people talk, and 「让时差变成一种呼吸」does not say who it is for or what value it delivers. **项目层文案（非访谈素材文案）不能凭空来**——每句必须有：给谁用、价值是什么、前因后果写清楚、可溯源到字段或负责人原话。

分工：访谈素材文案（我们/今晚/时间轴等 data-derived copy）归 `book-writing` skill；**项目层文案归本 skill**。

## 1 · 范围

书名 / 副标题 / 处境 hook / 玩法（gameplay）/ 介绍 / 教程步骤 / 扉页归属与状态线——一切面向读者的"项目说话"的文案。权威 source：`idea7-data/pages-content.json` 带 source 字段 + 负责人原话（定位校正等）。

## 2 · 方法（每句先过四问）

1. **给谁用？**（读者是谁——远方的人 / 对象 / 陌生人）
2. **价值是什么？**（他得到什么——好好说晚安 / 能说出口 / 一封情书）
3. **前因后果是什么？**（因为…所以…——不许只有后果、不许省略中间步骤）
4. **从哪来的？**（字段 / 原话 / 因果推理——无源不写）

然后按因果链写：**前因 → 做法 → 后果**，老老实实写清楚。

## 3 · 质量要求（积累区，每条来自负责人反馈，带案例）

| # | 要求 | 反例（不合格） | 案例 |
|---|---|---|---|
| Q1 | **副标题 = 给谁 + 价值** | 「让时差变成一种呼吸」（只有意象，没说给谁、什么价值） | `idea7-data/cases/book-copy/subtitle-2026-08-23.md` |
| Q2 | **玩法文案必须前因后果完整** | 「写下去，书就不会结束」（只有后果无前因）；「翻开这本书，你可以读，也可以写」（无因果、像标语） | `idea7-data/cases/book-copy/gameplay-2026-08-23.md` |
| Q3 | **人话**：像跟朋友解释，不堆术语、不喊口号、不用悬念空转 | 「她的那一面，还空着」（有状态无因果、不像人话） | 同上 |
| Q4 | **每句可溯源**（R1） | 凭空编造 | book-writing R1 |
| Q5 | **克制/诚实/show-don't-tell** | 金句堆叠、下结论 | BOOK-DESIGN-PRINCIPLES |
| Q6 | **不重复**：同一信息不跨页/跨段重复 | 定位句与玩法句重复讲"解释状态→情书" | R5 |
| Q7 | **机制类文案必须附机制化呈现**：玩法/参与类"会发生什么"不能只给文字——要给出按钮（可点击=真的发生）、Help 页（点开解释**整个背后的机制**：访谈→模型→侧写→书页→她回应→回写）、图标（1-2-3 展示），否则读者以为"只是说一说"；**区分"APP 内交互"与"平台功能"**（如 Remix 是 EAZO 平台的功能，不当作按钮名） | 玩法只给因果文字没有可点击载体；把按钮标成"Remix 入口" | `idea7-data/cases/book-copy/gameplay-presentation-2026-08-23.md` |

## 4 · 工作流

```
页目标 → 四问（给谁/价值/因果/来源）
  → 因果链成稿（前因→做法→后果，人话）
  → 过质量清单 Q1–Q7
  → 落案例 idea7-data/cases/book-copy/<id>.md（接受/拒绝句）
  → 进 Page Brief（cover-v2 等）元素表，标注"产出 skill: book-copy"
  → ★ 读者审阅（reader-sim：指定 persona 通读，报告体感与问题）→ 通过才呈交负责人
```

**呈交审核制度（2026-08-23 强制）**：任何文案在呈交负责人前**必须过独立读者审阅**；未审阅 = 不得呈交；不得在未审阅的情况下向负责人呈交任何新增句子（引导语/编号/页脚也算）。审阅发现问题 → 修改 → 再审。审阅报告随 Brief 存档（案例 `idea7-data/cases/book-copy/review-gate-2026-08-23.md`）。

**通过标准（PASS，防死循环）**：P1 陌生 persona 能用一句话说清"这是什么+能做什么"；P2 本轮零阻塞级问题（非阻塞级记"已知取舍"，不要求修）；P3 无新增阻塞级问题。**终止**：连续两轮全过 → 通过；每页最多 2 轮修复，之后仍有阻塞级 → 升级负责人裁决，审阅停止。详见 `book-model-pages.md` §六。

## 5 · 案例积累

- `idea7-data/cases/book-copy/`——每次负责人对项目层文案的反馈 = 一个案例；反例升级本 skill 的质量清单（只增不减）。
- 新反馈进来时：先记案例，再改文案，再升级规则——**不许静默改文案**。
