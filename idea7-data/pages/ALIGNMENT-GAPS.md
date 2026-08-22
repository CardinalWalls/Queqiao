# 未对齐问题盘点（ALIGNMENT GAPS）· 2026-08-22

> 目的：把"积压的未对齐内容"**全部找出来**——禁词只是其中一个症状。所有占位符、待侧写/待访谈/待审定内容、硬编码、数据层未就绪状态，凡可能漏进渲染产物（book-preview.json / 预览页）的，全部列在这里。
> 原则：**数据/反馈记录层保留原样（可追溯），渲染层必须干净**。每条问题标注：位置、是什么、为什么不对齐、怎么修、卡在哪。

---

## A · 禁词（反馈 #1，最严重——已直接漏进渲染产物）

| # | 位置 | 内容 | 状态 |
|---|---|---|---|
| A1 | `book-preview.json` we.situation | 处境句原文『我们没法在一起、在面前没有见证』（**被 preview 直接渲染**） | ✅ **已修**（pkg-24 内容审查入闭环，投影时自动净化禁词，注入测试通过） |
| A2 | `pages-content.json` we.situation | 已改为"（待侧写）" | ✅ 已改 + 已重投影 |

**根因**：数据层占位符直接当正文投影，渲染层无内容审查。**修法**：内容审查成为闭环一部分（投影时自动净化禁词），不是手动改一处。

---

## B · 占位符（渲染产物里仍是占位文字，不是成品内容）

| # | 位置 | 占位符 | 属于 |
|---|---|---|---|
| B1 | `book-preview.json` cover.sources.premise | （待侧写审定） | P1 封面 premise 未审定（COVER-DESIGN 候选待选方向） |
| B2 | `book-preview.json` cover.sources.whyGoodnight | （待侧写审定） | P1 封面 whyGoodnight 未审定 |
| B3 | `book-preview.json` tonight.timezone | （投影自 blob:identity-and-now） | **占位符文字当正文**——应投影成真实时差（6h/7h），不是把这句提示写进页面 |
| B4 | `book-preview.json` tonight.calendar | （投影自 blob:identity-and-now） | 同上——应投影成"此刻各自在做什么"的真实内容 |
| B5 | `pages-content.json` tonight.timezone.value | （投影自 blob:identity-and-now） | 数据层占位 |
| B6 | `pages-content.json` tonight.calendar.value | （投影自 blob:identity-and-now） | 数据层占位 |

**根因**：投影时把"提示文字"当成了"内容"。**修法**：B3/B4 应真正投影 blob 数据（identity-and-now 有城市/时区/现状），或明确标"缺"。

---

## C · 数据层未就绪状态（tabular state 非 confirmed）

| # | 字段 | state | 内容 | 是否该上页面 |
|---|---|---|---|---|
| C1 | period.chongqing 等 5 个时期 | reference | 重庆·相恋 等 | ⚠️ 时期骨架已确认，但标 reference——渲染前需确认 |
| C2 | candidate-theme | candidate-only | "我们各自都觉得自己是个怪胎…"（**含"得不到外部见证"变体**） | ❌ 禁止上页面（candidate-only + 与 A 同类处境句） |

**根因**：数据层状态与页面就绪判定脱节。**修法**：渲染只消费 confirmed；candidate/reference 需先确认或明确不进书。

---

## D · pages-content 字段为空（null，页面缺口）

| # | 字段 | note | 属于 |
|---|---|---|---|
| D1 | tonight.state | 缺：两个人的状态（待访谈/待提供） | P3 主体——**页面最大缺口** |
| D2 | tonight.words | 缺：想对对方说的话（边界，不追问） | P3——边界，等你给 |
| D3 | tonight.interaction | 缺：从这里开始交互（待定义） | P3——照 PITCH 落实 |

---

## E · 每页状态（page-process 报告）

| 页 | 状态 | 缺什么 |
|---|---|---|
| cover | done | 无（但 B1/B2 表明 source 未审定——**done 是假象**，page-process 只查值非空，不查值是否"成品"） |
| we | done | 无（但 A1 禁词就在这页——**done 是假象**） |
| tonight | in-progress | state/words/interaction（D1–D3） |
| timeline | defined | timeline.periods（F1 硬编码，数据层没有） |
| topics | defined | topics.list（待访谈） |

**关键发现**：**page-process 的 "done" 不可信**——它只检查值非空，不检查"值是否是成品内容/是否含禁词/是否占位符"。A1 在 we（标 done）、B1/B2 在 cover（标 done）就是证据。

---

## F · 硬编码（渲染产物里不是来自数据）

| # | 位置 | 内容 | 问题 |
|---|---|---|---|
| F1 | `book-preview.json` timeline.periods | 7 个时期硬编码在插件投影里 | **数据层 pages-content 没有 timeline.periods**，是 dsc-1 代码里写死的——违反"渲染只读数据" |
| F2 | `preview/index.html` 各兜底 | "（缺）""（缺：各自在做什么）"等 | 兜底文字本身 OK（空值显示），但有的兜底在替数据说话（如"（缺：想对对方说的话）"）——应统一为"（缺）" |

---

## G · 禁词关联变体（扫描时发现的同类）

| # | 位置 | 内容 | 说明 |
|---|---|---|---|
| G1 | `tabular` candidate-theme | "得不到外部见证" | 与 A 同类（处境句变体），candidate-only 保护中，但需确认不会泄漏 |
| G2 | `WE-DYNAMIC-WORKFLOW.md` | 文档里引用禁词原文（说明性） | 文档层可保留（方法说明），不进渲染 |
| G3 | `OWNER-FEEDBACK-LOG.md` | 反馈原文含禁词 | **必须保留**（反馈权威存储，可追溯） |

---

## 汇总：按"会漏进预览"排序的修复优先级

| 优先级 | 问题 | 一句话 |
|---|---|---|
| **P0** | A1 禁词在 book-preview 被渲染 | ✅ 已修（pkg-24 内容审查，注入测试通过） |
| **P0** | E 的 "done" 是假象 | ✅ 已修（pkg-25 渲染就绪五条标准：非空/无禁词/非占位符/来源confirmed/来自数据层） |
| **P1** | B3/B4 占位符文字当正文 | ✅ 部分修（闭环净化占位符为"（缺）"并报告；真实数据仍待投影） |
| **P1** | F1 timeline 硬编码 | ✅ 已修（timeline.periods 落进 pages-content，dsc-1 从数据层读） |
| **P2** | B1/B2 封面未审定 | COVER-DESIGN 选方向（你裁决） |
| **P2** | D1–D3 P3 缺口 | 你提供/访谈/照 PITCH 落实 |
| **P2** | C1/C2 未确认状态 | 渲染只消费 confirmed，其余显式"缺" |
| **P3** | F2 兜底文字统一 | ✅ 已修（preview/index.html 兜底统一为"（缺）"） |
