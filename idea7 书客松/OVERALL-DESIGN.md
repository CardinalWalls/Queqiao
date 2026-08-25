# 《1001 个晚安》整体设计（OVERALL DESIGN）· 一页图

> 这份文档回答一个简单问题：**这个项目到底有哪些部件、它们各干嘛、谁是谁的上下游。** 读它之前不要读别的文档。
> 状态：2026-08-22 整理。目的：停止"反复创建东西"，先看清整体。

---

## 〇、主闭环（先读这个）

**`CLOSED-LOOP.md` = 主闭环定义**：数据 → 解读 → 表现 → 读者审核 → 反馈回流，一条可执行链，每步输入/规则/输出/执行者。**接手重做整套 = 照 CLOSED-LOOP.md 走**（不依赖任何 agent 的对话记忆）。本文件（OVERALL-DESIGN）是一页图，CLOSED-LOOP 是执行链。

---

## 一、最终交付物（唯一）

**一本书《1001 个晚安》**——用 Eazo 做成的互动书，交给书客松路演。

```
数据（我们的真实关系） → 书（读者能读、她能回应）
```

---

## 二、整体流程（一条线）

```
① 访谈（interview Agent）——采集你的解释，保留原话
   ↓ 产物：data-case（来源+状态+隐私）
② 数据三库（blob / tabular / graph）——存、结构化、识别主体
   ↓ 投影：tabular 字段 → 页面 Schema
③ 书页面（P1封面 / P2我们 / P3今晚 / 时间轴…）——读者视角，每页有目标
   ↓ 渲染
④ 书预览（preview/index.html + localhost:8111）——你审，你纠正
   ↓ 纠正回流
数据更新 → 书更新（一致性由 skill 守）
```

---

## 三、部件清单（各干嘛）

### 数据层（idea7-data/）

| 部件 | 干嘛 | 位置 |
|---|---|---|
| **blob** | 原始来源，原样只读 | `idea7-data/db/blob/` |
| **tabular** | 结构化字段：source + destination + level + state | `idea7-data/db/tabular/fields.json` |
| **graph** | 主体识别：节点 + 关系边 | `idea7-data/db/graph/nodes.json` |
| **runs/** | 访谈运行产物（data-case / turn / method-case） | `idea7-data/runs/` |

### 工序层（skill）

| skill | 干嘛 | 何时用 |
|---|---|---|
| **idea7-work-loop** | **运行层（Cursor）**：接管 DSH 插件，定义每步是什么活 | 任何 Idea 7 访谈/数据/书页/路演/工单；解释不了系统怎么转时 |
| **data-store** | 三库是什么：blob→tabular→graph，书 View 是投影 | 只问存储角色时 |
| **interview-method** | 访谈八原则（提问具体、顺着推进、记忆切口、留原话） | 访谈时（interview preset 内） |
| **reader-guide** | 每页产出"读者会想什么"，引导信息层级 | 设计/渲染每页前 |
| **book-writing** | 写文案：数据→方法→审查→案例，禁止凭空写 | 写任何书文字前 |
| **book-preview-consistency** | 保证展示的每块背后有数据，不漂移 | 改预览/数据后 |

### 方法库（按需加载，不是新工序）

| 库 | 干嘛 | 何时读 | 何时别读 |
|---|---|---|---|
| **book2skills** | 上游把经典书蒸馏成可执行 skill 的快照 + 入口 | 要用 StoryBrand / Kleon / Pressfield / 投资框架等现成判断，或要把一本新书蒸馏成 skill | 不要当 idea7 的第 6 个工序；不要把 37 个 skill 一次灌进对话。投资类默认不加载 |

### 运行层

| 部件 | 干嘛 | 状态 |
|---|---|---|
| **idea7-work-loop**（Cursor 工作环） | skill + `work-loop-status.py` + `run-book-pipeline.py`：每步有触发/命令/做完谓词 | ✅ 2026-08-24 接管；Cursor 默认走这里 |
| **pitch-comm / task-loop / ivq**（DSH 插件） | Cordis `apply()` 在模型外改账本 | 源码在 `plugins/`；仅 DSH session 重注册。Cursor 不跑 |
| **dsc-1 / bkl-7** | 设计上的校验/布局插件 | ❌ 无 `.cordis.js`；书页校验已由 `validate-book-spec.py` 承担 |

### 页面层（定义集 → 两层闭环）

| 页 | 目标 | 来源 | 设计文档 |
|---|---|---|---|
| P1 封面 | 立住书：项目描述，hook 读者（非侧写） | 项目层（PITCH+proposal+经验） | `COVER-DESIGN.md` |
| P2 我们 | 结构精炼侧写：让读者感到"关系里有他感兴趣的事"（动线） | 访谈层（结构精炼） | `WE-DYNAMIC-WORKFLOW.md` |
| P3 今晚 | 案例演练 + 交互入口（照 PITCH 落实） | 访谈层 + PITCH | PITCH / INTERACTION-MODEL |
| 时间轴 | 一路怎么走来 | 访谈层 | — |
| 话题 | 正在讨论的话题 | 访谈层 | — |

> 页面定义集：`idea7-data/pages/page-definitions.json`（5 页，综合七份文档）；两层闭环由 bkl-7 执行（行为描述 `pages/LAYER-BEHAVIOR.md`）。

### 书规格层（BOOK-SPEC · 2026-08-24 新增，页面层之上）

| 部件 | 干嘛 | 位置 |
|---|---|---|
| **书规格层** | 书本身"是什么 / 形态 / 每页规格 / 全书要求 / 完成判定"的权威文档——**页写完由它判定，不是数据字段数**（数据层只是素材） | `idea7 书客松/BOOK-SPEC.md` |

---

## 四、职责边界（谁不干嘛）

- **数据层不写文案**；**工序层不存数据**；
- **书预览 Plugin**：投影数据→页面（不编造）；若要做，就是 `datastore-check` 的"投影"职责扩展，**不是新东西**；
- 每个 skill / Plugin 必须先有存在理由，否则不创建。

---

## 五、当前状态（诚实）

| 项 | 状态 |
|---|---|
| 数据三库 | 目录已建；tabular 无共享 provenance；旧 runs 已归档 |
| skill | idea7-work-loop = Cursor 运行层；其余为方法 |
| 访谈 | 方法在；活的 `runs/` 为空；须重新访谈 |
| 书预览 | `run-book-pipeline.py` 可跑；topics 缺口如实 |
| DSH 插件 | pitch-comm / task-loop / ivq 有源码（仅 DSH）；dsc-1 / bkl-7 无源码 |

---

## 六、为什么之前乱

1. **没有一份"整体图"**——我反复创建（book-view / datastore-check / 多个 skill），彼此关系没写清；
2. **AGENTS.md 列文件清单**，但没讲"这些是一套系统的部件"；
3. **职责重叠**：book-view 和 datastore-check 都碰"投影/一致性"，没定义谁负责什么。

**修正**：本文件是唯一权威的整体图；新部件先在这里有位置，再创建。

---

## 七、下一步（按整体图，不新增部件）

1. Cursor 走 `idea7-work-loop`（开工跑 `work-loop-status.py`）；不要 cordis。
2. 重新访谈（归档 runs 不当依据），原话带 `source_record_id` 再写 tabular。
3. 书页继续 Schema 管线；缺口如实留。
4. 不新增任何 **工序** skill / Plugin，除非本文件里有它。运行层（idea7-work-loop）不是新工序。方法库（book2skills）只按需加载。
