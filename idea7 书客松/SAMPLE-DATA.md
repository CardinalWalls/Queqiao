# 《1001 个晚安》样例数据（SAMPLE DATA）· 供审定

> 状态：**draft，供项目负责人审定**。这是提交 Eazo 之前，负责人会审的"MD 版界面"——用真实信息填出关系模型的一版具体数据。
> 配套：`RELATIONSHIP-MODEL.md`（结构定义）、`INTERACTION-MODEL.md`（交互/状态机）、`PITCH.md`（PPT 讲稿）。
> 原则：**已确认的填真实值；未确认的明确标"缺/待定"，不编造**。

---

## 1 · 关系模型实例

### 1.1 people（参与者）

```ts
{
  id: "me",
  kind: "person",
  alias: "夏纳",               // 2026-08-22 你确认的化名
  city: "上海 / 杭州",
  timezone: "Asia/Shanghai (UTC+8)",
  identityLine: "（缺：一行身份，待定）",
  privacy: "alias"
},
{
  id: "her",
  kind: "person",
  alias: "英扎",               // 2026-08-22 你确认的化名（此前 "黎萍" 为旧素材里的名字，以英扎为准）
  city: "罗马（意大利）",
  timezone: "Europe/Rome (CET UTC+1 / 夏令时 CEST UTC+2)",
  identityLine: "（缺：她的身份一行，待定）",
  privacy: "alias"
}
```

### 1.2 situation（当前处境）

```ts
{
  id: "situation-now",
  timezone: {
    mine: "Asia/Shanghai (UTC+8)",
    theirs: "Europe/Rome (CET/CEST)",
    offsetHours: 6   // 夏令时（当前 8 月）；冬令时 7
  },
  status: "我现在正在做的事（2026-08-22 原述）：做鹊桥、一千零一晚安黑客松、学 DSH Harness、申请西班牙（学校/工作）、找工作、做个人网站、三个月存 3000 给英扎买礼物",
  updatedAt: "2026-08-22"
}
```

### 1.2b calendar（本周/作息 · 新增层）

> **假设**：我们已上传各自的 Google Calendar，本地存虚拟实例。
> 粒度：天/小时——**这一周正在做什么、作息**。与宏观 Timeline 分开（见 §1.3b）。

```ts
CalendarWeek {
  id: "calendar-2026-08-22-week",
  weekOf: "2026-08-22",
  me: [
    { day: "周一",  time: "9:00-18:00", what: "（虚拟）工作/求职投递",  timezone: "UTC+8" },
    { day: "周二",  time: "晚上",       what: "（虚拟）鹊桥 + 晚安黑客松", timezone: "UTC+8" },
    { day: "周三",  time: "9:00-18:00", what: "（虚拟）工作 + 学 DSH Harness", timezone: "UTC+8" },
    { day: "周四",  time: "晚上",       what: "（虚拟）个人网站 + 西班牙申请材料", timezone: "UTC+8" },
    { day: "周五",  time: "9:00-18:00", what: "（虚拟）工作", timezone: "UTC+8" },
    { day: "周六",  time: "白天",       what: "（虚拟）鹊桥 + 给英扎的礼物计划", timezone: "UTC+8" },
    { day: "周日",  time: "休息",       what: "（虚拟）", timezone: "UTC+8" }
  ],
  her: [
    // （缺：英扎的本周作息——待她上传 / 待你提供）
    // 虚拟示例占位：罗马，CEST，作息与我的时差 6h
    { day: "周一", time: "（缺）", what: "（缺）", timezone: "UTC+2" }
  ],
  shared: {
    // 我们重合的时间窗（虚拟）：我的晚上 ≈ 她的下午（6h 时差）
  }
}
```

### 1.3 timeline（宏观时间轴：时期）

```ts
// 宏观：整段关系的分期（不是周历）。粒度=时期。
Periods（已确认的时期骨架，来自 interview-v1 §1）:
  { id: "chongqing",          label: "重庆·相恋", order: 1 }
  { id: "study-application",  label: "陪申请留学 → 差点分手却更好 → 她出发", order: 2 }
  { id: "long-distance-1",    label: "异地第一年", order: 3 }
  { id: "lijiang",            label: "丽江一个月", order: 4 }
  { id: "long-distance-2",    label: "异地第二年·现在", order: 5 }

Units（结算单位）:
  已有素材：丽江分别 + 嘱托 + 三个计划（→ lijiang 时期，单元 id 见 §3）

  其余：缺，待访谈补
```

### 1.4 topics（正在讨论的话题）

```ts
缺：待访谈采集。
（已知候选线索：申请西班牙 / 找工作 / 个人网站 / 三个月存 3000 给黎萍买礼物——但"正在讨论的话题"需确认，不是自动等同）
```

### 1.5 events（事件，带 ID）

```ts
已有：
  { id: "event-lijiang-farewell",
    label: "丽江·分别",
    what: "（待侧写）",
    interpretation: "她对我的嘱托，对「我们未来」的期待",
    source: "oral-interview",
    privacy: "alias" }
  { id: "event-three-plans",   // 与嘱托同一时刻
    label: "她为我定下三个计划",
    what: "（缺：三个计划具体是什么——按校正，不要求补成事实清单）",
    interpretation: "三个计划 = 分别的记忆的一部分 + 对这段关系的一种解释",
    source: "oral-interview",
    privacy: "creator_undecided" }

其余：缺，待访谈/聊天记录补
```

### 1.6 challenges（正在面临的课题）

```ts
已有（owner: me，来自 2026-08-22 今晚行动原述）:
  { id: "challenge-spain",       label: "申请西班牙（学校/工作）", owner: "me", status: "in-progress" }
  { id: "challenge-job",         label: "找工作", owner: "me", status: "in-progress" }
  { id: "challenge-site",        label: "做个人网站", owner: "me", status: "in-progress" }
  { id: "challenge-gift",        label: "三个月存 3000 元给英扎买礼物", owner: "me", status: "in-progress", privacy: "undecided（含惊喜可能）" }

缺：她的课题（她求学/工作面临的），待访谈/她提供
```

### 1.7 interpretations（对整段关系的解释）

```ts
已有（draft）:
  { id: "interp-three-plans",
    text: "三个计划不是任务清单，是分别时刻的记忆，也是我对这段关系的一种解释——她离开前托付给我的，是对我们未来的期待",
    evidenceRefs: ["event-lijiang-farewell", "event-three-plans", "challenge-spain", "challenge-job", "challenge-site", "challenge-gift"],
    state: "confirmed_creator_interpretation",
    history: [ { at: "2026-08-22", what: "项目负责人校正：从「事实清单」改为「记忆 + 解释」" } ] }

  其余：缺，待访谈
```

### 1.8 feelings（问题与感受）

```ts
缺：待访谈采集（如：分离焦虑、孤独、亏欠、坚持……需真实确认）
```

### 1.9 content（书的元件条目）

```ts
缺：待侧写（文字唯一合法来源）。§3 给出一个单元的侧写前状态。
```

---

## 2 · 缺什么清单（明确标出）

| # | 缺的项 | 来源 | 状态 |
|---|---|---|---|
| 1 | ~~我的化名~~ | 你 | ✅ 已定：夏纳 |
| 2 | ~~我的现状~~ | 你 | ✅ 已存（2026-08-22 原述：鹊桥/黑客松/学 DSH/申请西班牙/找工作/网站/3000 给英扎买礼物） |
| 3 | 我的一行身份（identityLine） | 你 | 待提供 |
| 4 | 她的身份一行 | 你/访谈 | 待提供 |
| 5 | 她的课题 | 你/访谈 | 待提供 |
| 6 | 英扎的本周作息（calendar.her） | 她上传/你提供 | 待提供（目前是虚拟占位） |
| 7 | 更多事件（带 ID） | 访谈/聊天记录 | 待采集 |
| 8 | 话题列表 | 访谈 | 待采集 |
| 9 | 感受 | 访谈 | 待采集 |
| 10 | 聊天记录底稿（约 3–8 月） | 你提供 | 待接入 |
| 11 | 三个计划的"具体内容"（按校正：不要求补成事实清单，但要决定公开程度） | 你 | 待定 |
| 12 | 侧写成品 | 侧写 skill | 待做 |
| 13 | 她的 Remix | 她 | 未来 |

---

## 3 · 一个完整单元样例：「三个计划」单元

> 用已落盘访谈产物（`runs/idea7-interview-1787408204400/data-case.json`）填充，走通"素材 → 模型 → 交互"全流程的展示。

### 3.1 单元定义（Unit）

```ts
{
  id: "unit-lijiang-farewell-plans",
  periodId: "lijiang",
  theme: "分别时的嘱托与三个计划",
  when: "丽江/贵州行程结束、准备分别时（可模糊）",
  alignment: "（待侧写：我们如何对齐）",
  meaning: "（待侧写：一句诚实的理解）",
  herResponse: "（可选回应位：她可回应，非默认）",
  privacy: "alias"
}
```

### 3.2 背后数据（source / state / refs / privacy）

```ts
{
  source: "oral-interview",
  evidenceState: [
    { item: "今晚行动 = 对三个计划的回应", state: "confirmed_creator_interpretation",
      note: "同时是待她验证的假设" },
    { item: "三个计划 = 记忆 + 解释", state: "confirmed_creator_interpretation" },
    { item: "三个计划具体内容", state: "unresolved（不要求补成事实清单）" },
    { item: "她的回答", state: "unresolved（属于她，未授权）" }
  ],
  refs: ["event-lijiang-farewell", "event-three-plans", "challenge-spain", "challenge-job", "challenge-site", "challenge-gift", "interp-three-plans"],
  privacy: [
    { item: "黎萍名字", tier: "alias" },
    { item: "礼物（3000 元）", tier: "undecided（可见性/时机由我决定）" },
    { item: "她的未来回应", tier: "not_yet_authorized" }
  ]
}
```

### 3.3 交互（今晚层，状态机视角）

```
我今晚在做的事（鹊桥 / 晚安黑客松 / 学 DSH / 申请西班牙 / 找工作 / 网站 / 3000 给黎萍买礼物）
  ↓ 状态: published → sent_to_her
她打开，看到现状
  ↓ 状态: awaiting_response
交互问题："你觉得，这是不是对那三个计划的回应？"
  ↓ 她的回答（Remix / 回应）
  ↓ 状态: her_remixed → 再经侧写 → 合入模型
```

### 3.4 侧写前状态（文字还没做，标注清楚）

本单元**尚未侧写**。alignment / meaning / what 都是"待侧写"，不写成品——等侧写 skill + 你审定向。

---

## 4 · 待审定项

1. **people / situation / timeline** 的基础信息对不对？（化名、时区、时期）
2. **challenges** 的四个课题（我侧）是否准确？要不要补充/删减？
3. **缺什么清单** 还有漏的吗？
4. **「三个计划」单元样例**（§3）是不是你要的形态？
5. 化名：我的化名定什么？（黎萍已确认是她）
