# 《1001 个晚安》整体工作流（WORKFLOW）· v2

> 这份文档把所有东西串成一个整体：**所有部件、所有工序、所有数据流、谁是谁的上游下游、缺什么、下一步做什么**。新 session 读它一份就够。
> 状态：2026-08-22 整体版 v2（把访谈/三库/建模/侧写/页面设计/预览/审定/Eazo/她回流全部纳入）。
> 配套整体图：`OVERALL-DESIGN.md`（一页图）；细节文档见 §3 部件表。

---

## 1 · 一句话

**我们把自己的关系做成一本可发布的互动书**：我的解释（口述为主 + 聊天底稿）经访谈采集 → 三库结构化 → 关系建模 → 侧写去隐私 → 页面内容设计 → 投影预览 → 审定 → 交给 Eazo 成书；她打开看到现状、Remix 她的理解，一来一回让书继续长。

---

## 2 · 整体流程（一图到底，全部串起来）

```
┌────────────────────────────────────────────────────────────────────────┐
│ 上游输入                                                               │
│   我的口述解释 + 聊天记录底稿（约 3–8 月）+ Eazo 归档素材                │
└──────────────┬─────────────────────────────────────────────────────────┘
               ↓
┌────────────────────────────────────────────────────────────────────────┐
│ ① 访谈工序（interview Agent）       → idea7-data/runs/<session>/        │
│   封闭子 Agent，Plugin 在 apply 直接驱动；child 自主落盘                │
│   产物：data-case.json（来源+状态+隐私）/ turn-N.json / method-case.md  │
│   方法：interview-method skill 八原则（具体提问/顺推进/记忆切口/留原话） │
└──────────────┬─────────────────────────────────────────────────────────┘
               ↓
┌────────────────────────────────────────────────────────────────────────┐
│ ② 数据三库（DATA-STORE.md）         → idea7-data/db/{blob,tabular,graph}│
│   blob    原始来源（原样只读，不改不删）                                │
│   tabular 结构化字段（source + destination + level + state）            │
│   graph   主体识别（节点 + 关系边）                                     │
└──────────────┬─────────────────────────────────────────────────────────┘
               ↓
┌────────────────────────────────────────────────────────────────────────┐
│ ③ 关系建模（RELATIONSHIP-MODEL + SAMPLE-DATA）                          │
│   8 维度（people/situation/timeline/topics/events/challenges/          │
│            interpretations/feelings/content）+ ID + Zod + 隐私四级      │
│   SAMPLE-DATA.md = 真实信息填出的实例（供审定）                         │
└──────────────┬─────────────────────────────────────────────────────────┘
               ↓
┌────────────────────────────────────────────────────────────────────────┐
│ ④ 解释设计工序（独立于访谈）         → idea7-data/explanations/<单元>-vN.md│
│   把素材组织成"对这段关系的解释"（draft/approved 两级）                  │
│   界线：访谈只采集数据；解释负责意义；解释不冒充访谈                     │
└──────────────┬─────────────────────────────────────────────────────────┘
               ↓
┌────────────────────────────────────────────────────────────────────────┐
│ ⑤ 侧写工序（SIDEWRITE-PLAN）        → idea7-data/sidewrite/            │
│   素材 → 提炼处境情感 → 脱敏 → 成文 → 读者校验（评估闭环）               │
│   侧写是书的文字唯一合法来源；未审定不得进书（INTERACTION-MODEL 不变量） │
└──────────────┬─────────────────────────────────────────────────────────┘
               ↓
┌────────────────────────────────────────────────────────────────────────┐
│ ⑥ 页面内容设计（三块各有专门工序，见 §6）                               │
│   P1 封面 = 项目描述（非侧写）→ COVER-DESIGN.md                         │
│   P2 我们 = 结构精炼侧写（动线）→ WE-DYNAMIC-WORKFLOW.md                │
│   P3 交互入口 = 照 PITCH 落实 → PITCH + INTERACTION-MODEL               │
│   每页渲染前跑 reader-guide（读者问题清单）                             │
└──────────────┬─────────────────────────────────────────────────────────┘
               ↓
┌────────────────────────────────────────────────────────────────────────┐
│ ⑦ 投影 + 一致性检查（dsc-1 Plugin）→ idea7-data/book-preview.json       │
│   apply 直接执行：读 pages-content.json（每字段带 source）               │
│   → 检查：字段溯源 / tabular 完整 / graph 边引用 / blob 存在            │
│   → 投影成页面 Schema（View，不编造）                                   │
└──────────────┬─────────────────────────────────────────────────────────┘
               ↓
┌────────────────────────────────────────────────────────────────────────┐
│ ⑧ 书预览 + 审定                                                       │
│   preview/index.html（localhost:8111）渲染 book-preview.json            │
│   负责人审 → 纠正 → 反馈进 OWNER-FEEDBACK-LOG.md（唯一权威存储）         │
│   → 改数据 → 重投影 → 重渲染（book-preview-consistency skill 守门）      │
└──────────────┬─────────────────────────────────────────────────────────┘
               ↓
┌────────────────────────────────────────────────────────────────────────┐
│ ⑨ 交付 Eazo（本地交付 = 一份完整文档一次成书）                          │
│   关系模型 + 侧写结果 + 交互设计 + 主题（PITCH.md 是路演讲稿）           │
└──────────────┬─────────────────────────────────────────────────────────┘
               ↓
┌────────────────────────────────────────────────────────────────────────┐
│ ⑩ 她回流（书的生命循环，INTERACTION-MODEL 状态机）                      │
│   她打开看现状 → Remix 她的理解 → 再经侧写 → 回写模型 → 书继续长        │
│   状态：draft→structured→sidewritten→pending_review→approved→          │
│         published→sent_to_her→awaiting_response→her_remixed→(回侧写)    │
└────────────────────────────────────────────────────────────────────────┘
```

**循环**：⑩ 产生的她的新理解回到 ②/③/⑤ → ⑧ 你审定 → ⑨ 更新书。整个 Workflow 是活环，不是一次性的。

**一封信 = ①–⑧ 跑一次的产物（2026-08-24 对齐标注）**：信（letter）不是独立体系——一次闭环（访谈① → 建模②③ → 解释④ → 侧写⑤ → 书规格对齐⑥⑦ → 审定⑧）产出/更新一封（或一页）内容；访谈产出"最大印象 + 互动方式 + 素材"，信的各字段绑定闭环各站（interviewRef↔①，titleImpression/interaction↔①，content↔②③④⑤，state↔双状态）。没有访谈产出 = 不写信，先跑访谈（§0b 约束③ 访谈唯一入口）。

---

## 3 · 部件表（谁是什么 / 上游 / 下游 / 状态）

### 3.1 文档（设计 / 组织）

| 文档 | 是什么 | 上游 | 下游 | 状态 |
|---|---|---|---|---|
| `proposal.md` | 设计起源（18 行草稿） | — | 一切产品判断起点 | 已存在 |
| `PITCH.md` | 路演讲稿（P1–P9，前三页已确认） | 全部 | 路演 + P3 交互入口依据 | 已建立 |
| `OVERALL-DESIGN.md` | **一页整体图**：部件、上下游、边界 | 全部 | 新部件先来这里有位置 | 已更新 |
| 本文件 `WORKFLOW.md` | **完整整体工作流**（所有事情串起来） | 全部 | 新 session 第一份要读 | v2 本次 |
| `RELATIONSHIP-MODEL.md` | 关系模型结构（8 维 + ID + Zod + 隐私） | proposal + 访谈 | SAMPLE-DATA 实例 | draft |
| `SAMPLE-DATA.md` | 模型实例（真实信息 + 缺什么清单） | RELATIONSHIP-MODEL + 访谈 | 侧写输入 + 给 Eazo | draft |
| `INTERACTION-MODEL.md` | 交互路径 + 状态机（有/无消息 + Remix） | RELATIONSHIP-MODEL | Eazo 交互实现 | draft |
| `SIDEWRITE-PLAN.md` | 侧写 skill + 评估闭环 | SAMPLE-DATA | 侧写成品 → 进书 | 计划 |
| `PAGES-DESIGN.md` | 每页设计（目标/数据来源/Schema/状态） | 各页设计文档 | 预览对齐 | draft |
| `BOOK-DESIGN-PRINCIPLES.md` | 一页内信息层级（主体/字号/留白/对齐） | 设计通识 + 05 | 渲染每页 | draft |
| `READER-GUIDE-OUTPUT.md` | 每页读者问题清单（缺口进访谈） | reader-guide skill | 页面设计 | v1 |
| `DATA-STORE.md` | 三库架构权威定义 | 反馈 #7 | 数据存/读/投影 | v1 |
| `COVER-DESIGN.md` | **P1 封面专门设计**（项目描述非侧写） | PITCH + proposal + 经验 | cover.premise/whyGoodnight | v1 draft |
| `WE-DYNAMIC-WORKFLOW.md` | **P2 动线 Workflow**（结构精炼侧写） | runs 素材 | we.situation | v1 draft |
| `OWNER-FEEDBACK-LOG.md` | 负责人反馈唯一权威存储 | 每次反馈 | 动书/数据/设计前必读 | #1–#10 |
| `NOTES.md` | 活的理解文档（版本日志 + 校正） | 全部 | 跨 session 记忆 | v4.2 |
| `AGENTS.md` | 项目规则/边界/工序/工具纪律 | — | 每次 session | v3 |
| `CREATOR-BRIEF.md` | 给 Creator mode 的启动 brief | — | Creator 第一轮 | 已有 |

### 3.2 数据层（idea7-data/）

| 部件 | 干嘛 | 位置 | 状态 |
|---|---|---|---|
| **blob** | 原始来源，原样只读 | `db/blob/` | ✅ 已建（identity/now、core-understanding、interview-turn1、interview-v1） |
| **tabular** | 结构化字段（source+destination+level+state） | `db/tabular/fields.json` | ✅ 已建（15 字段） |
| **graph** | 主体识别（节点+边） | `db/graph/nodes.json` | ✅ 已建（14 节点 13 边） |
| **runs/** | 访谈运行产物 | `runs/<session>/` | ✅ 已有多次访谈 |
| **pages-content.json** | 页面内容唯一数据源（每字段带 source） | `idea7-data/` | ✅ 已建 |
| **book-preview.json** | 页面投影（View，dsc-1 生成） | `idea7-data/` | ✅ 插件生成 |
| **apply-debug.json** | dsc-1 运行诊断 | `idea7-data/` | ✅ 插件生成 |
| **explanations/** | 解释设计产物（draft/approved） | `explanations/` | ⚠️ 一个样本（三个计划-v1） |
| **sidewrite/** | 侧写产物（含评估案例） | `sidewrite/cases/` | ⏳ 待做 |

### 3.3 工序层（skill）

| skill | 干嘛 | 何时用 |
|---|---|---|
| **interview-method** | 访谈八原则 | 访谈时（interview preset 内） |
| **data-store** | 维护三库 + 投影纪律 | 存/读/投影数据时 |
| **reader-guide** | 每页读者问题清单 | 设计/渲染每页前 |
| **book-writing** | 写文案（数据→方法→审查→案例，禁凭空） | 写任何书文字前 |
| **book-preview-consistency** | 展示的每块背后有数据，不漂移 | 改预览/数据后 |

### 3.4 运行层（Plugin）

| Plugin | 干嘛 | 状态 |
|---|---|---|
| **interview 驱动**（ivq） | apply 直接创建 interview child，child 自主落盘 | ⚠️ 需重建（重启丢） |
| **dsc-1** | apply 直接执行投影 + 一致性检查 → book-preview.json | ✅ 运行中（pkg-21） |
| **bkl-7 book-layout** | 第一层：整本书布局持续审视 → pages/layout-report.json | ✅ 运行中（pkg-22） |
| **bkl-7 page-process** | 第二层：每页数据完备性 → pages/page-process-report.json | ✅ 运行中（pkg-23） |

### 3.5 页面层（定义集 → 两层闭环 → Schema）

| 页 | 目标 | 性质 | 设计文档 | 数据字段 | 第二层状态 |
|---|---|---|---|---|---|
| P1 封面 | 立住书：hook 读者 + 项目总结 | 项目描述（**非侧写**） | `COVER-DESIGN.md` | cover.title/subtitle/premise/whyGoodnight | done |
| P2 我们 | 让读者感到"关系里有他感兴趣的事" | 结构精炼侧写（**动线**） | `WE-DYNAMIC-WORKFLOW.md` | we.people/situation | done |
| P3 今晚 | 案例演练 + 交互入口 | 访谈层 + **照 PITCH 落实** | PITCH + INTERACTION-MODEL | tonight.* | in-progress |
| 时间轴 | 一路怎么走来 | 访谈层 | — | timeline | defined |
| 话题 | 正在讨论的话题 | 访谈层 | — | topics | defined |

> 页面定义集：`idea7-data/pages/page-definitions.json`（5 页，综合七份文档）；布局/每页报告：`pages/layout-report.json` / `pages/page-process-report.json`；行为描述：`pages/LAYER-BEHAVIOR.md`。

---

## 4 · 数据流（一条素材走完全程）

以「今晚做的事」为例：

```
我的口述（2026-08-22：鹊桥/晚安黑客松/学 DSH/申请西班牙/找工作/网站/3000 给英扎买礼物）
  → ① 访谈：interview child 采集 → runs/identity-and-now/data-case.json
  → ② 三库：blob 存原话（identity-and-now.json）
              tabular 字段化（current-actions，source: creator-stated，destination: we.status）
              graph 主体化（action-tonight 节点 + 回应 4 个 plan 边）
  → ③ 建模：challenges（4 课题）+ calendar（虚拟周历）+ timeline（时期）
  → ④ 解释：今晚做的事 = 对三个计划的回应（explanations/三个计划-v1.md draft）
  → ⑤ 侧写：转成"我今晚在回应三个计划"的可读表达（待做）
  → ⑥ 页面：P3 tonight（时区/日历/状态/想说的话）+ 交互入口（照 PITCH）
  → ⑦ 投影：dsc-1 读 pages-content.json → book-preview.json（consistent 检查）
  → ⑧ 预览：localhost:8111 渲染 → 你审
  → ⑨ 交付：进交付文档 → Eazo 今晚页
  → ⑩ 她："你觉得这是不是对那三个计划的回应？" → 她 Remix → 回写 → 书继续长
```

**关键**：每一站都落文件、可重跑、可追溯；素材只进对话一次（访谈 child 落盘后，后续都读文件）。

---

## 5 · 时间粒度分层（两个时间尺度分开）

| 层 | 粒度 | 内容 | 来源 | 用于 |
|---|---|---|---|---|
| **Calendar（周历）** | 天/小时 | 这一周在做什么、作息 | Google Calendar 假设 + 口述 | 「今晚」活逻辑 |
| **Unit（单元/一夜）** | 一夜 | 一次对齐、一个值得留下的时刻 | 访谈 + 聊天 | 时间轴结算单位 |
| **Timeline（宏观时期）** | 时期 | 重庆→陪申→异地第一年→丽江→异地第二年 | 访谈（骨架已确认） | 宏观骨架 |

**区分**：Calendar = 此刻/本周在过什么；Timeline = 一路怎么走来。两者都进模型，不是一回事。

---

## 6 · 页面设计：两层闭环（布局层 + 每页处理层）

> 反馈 #8/#9/#10 + 2026-08-22 讨论确立：页面设计是**两层闭环**，两层各有一个 Plugin 执行体（bkl-7）。

```
第一层 · 整本书布局（book-layout · bkl-7/pkg-22）—— 持续审视，不设完成态
  综合页面定义集（pages/page-definitions.json，归拢 PAGES-DESIGN/PAGES-SCHEMA/
  READER-GUIDE-OUTPUT/BOOK-DESIGN-PRINCIPLES/COVER-DESIGN/WE-DYNAMIC/PITCH）
    → book-layout Plugin 检查：无漏页/每页结构完整(role/goal/读者四问/层级)/
      槽位引用存在/角色不重叠
    → pages/layout-report.json（每页 ok/gap）
    → 你调整 → 再检查（布局随素材演进持续审视，原则待清晰）

第二层 · 每页处理（page-process · bkl-7/pkg-23）—— 可重复闭环，循环到每页 done
  某页定义 → page-process Plugin 解析该页 slots → pages-content.json 实际值
    → pages/page-process-report.json（每页 defined/in-progress/done + 缺什么）
    → 缺数据的进访谈/你提供 → 功能细化/写文案(book-writing) → 你审定
    → 进 pages-content → 投影 → 预览 → 下一页
```

**每页的实质内容（第二层的处理对象，对应反馈 #8/#9/#10）**：

```
P1 封面（项目描述，非侧写）→ COVER-DESIGN.md
   功能：立住/hook 读者/项目总结/引向下一页（页面功能定义 + 合理性检查先行）
   工序：定功能 → 合理性检查 → 写候选 → 你审定
   冲突待裁决：PITCH"西班牙/7h" vs 数据"罗马/6h"——封面用哪个，负责人定

P2 我们（结构精炼的侧写，动线）→ WE-DYNAMIC-WORKFLOW.md
   功能：让读者感到"关系里有他感兴趣的事"（解释层）
   工序：取素材 → 结构精炼 → 侧写五步 → 读者反馈 → 审定 → 演进

P3 今晚（案例演练 + 交互入口，照 PITCH 落实）
   功能：此刻的时区/日历/状态/想说的话 + 从这里开始交互
   工序：照 PITCH P3 + INTERACTION-MODEL 提取交互入口 → 审定 → 落进 tonight.interaction
```

**统一投影**：pages-content.json → dsc-1 检查+投影 → book-preview.json → 预览 → 你审 → 纠正回流。

---

## 7 · 当前缺口（完整清单，诚实标注）

| # | 缺什么 | 属于 | 状态 |
|---|---|---|---|
| 1 | P1 封面方向（A 处境先行/B 命题先行/C 机制先行）未选 | 设计 | ⏳ 待你选方向（COVER-DESIGN §4） |
| 2 | P2 动线第一轮候选未出 | 设计 | ⏳ 待 agent 跑第一轮（WE-DYNAMIC §3） |
| 3 | P3 交互入口未落进 tonight.interaction | 设计 | ⏳ 照 PITCH 提取落实 |
| 4 | P2 处境句（反馈 #1）未侧写翻译 | 侧写 | ⏳ 等侧写方法结论 |
| 5 | cover premise/whyGoodnight 待审定（不再标"待侧写"） | 设计 | ⏳ COVER-DESIGN 出候选后 |
| 6 | P3 tonight.state/words 缺（状态/想说的话） | 数据 | ⏳ 待你提供（边界不追问）或访谈 |
| 7 | 可分享话题具体内容（P2 解释层） | 数据 | ⏳ 待访谈采集 |
| 8 | 她的课题 / 她的身份行 / 她本周作息 | 数据 | ⏳ 待她/你提供 |
| 9 | 聊天记录底稿（3–8 月）未接入 | 素材 | ⏳ 待你提供 |
| 10 | 侧写成品（所有单元） | 侧写 | ⏳ 等侧写方法结论 |
| 11 | SAMPLE-DATA 待审定（化名已改：夏纳/英扎） | 建模 | ⏳ 待你审 |
| 12 | interview 驱动 Plugin 需重建（重启丢） | 运行 | ⏳ 重建 ivq |
| 13 | 她的 Remix | 她 | 未来 |

---

## 8 · 下一步（按 Workflow 顺序）

1. **跑第一层**：book-layout 持续审视整本书布局（已跑通，5 页 ok）；布局演进时重跑；
2. **跑第二层 P1 封面**：COVER-DESIGN 页面功能定义 → 合理性检查 → 候选（A/B/C 已起草）→ 你选方向 → 定稿 → 进 pages-content → page-process 报告 P1 转 done；
3. **跑第二层 P2 动线**：WE-DYNAMIC §3 出 2–3 候选 → 你选 → 审定；
4. **跑第二层 P3 交互**：从 PITCH P3 提取交互入口 → 落进 tonight.interaction → P3 转 done（state/words 仍缺，待你提供或访谈）；
5. **补 timeline/topics 数据**：timeline.periods 从 pages-content 落地（不再由插件硬编码）；topics.list 待访谈采集可分享话题；
6. 重建 interview 驱动 Plugin（ivq）；
7. 你审 SAMPLE-DATA（化名/课题/缺项）；
8. 侧写（等侧写方法结论）；
9. 汇总交付文档给 Eazo；
10. **比赛节点**：8/22 提交 · 8/23 路演 · 8/24 结果。
