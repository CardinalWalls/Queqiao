# 关系模型（Relationship Model）· 草案 v1

> 状态：**draft，待项目负责人审定**。这是《1001 个晚安》背后数据结构的严肃建模——不是随笔，不是比喻，是可校验的数据模型。
> 配套：`INTERACTION-MODEL.md`（交互/状态机）、`PITCH.md`（PPT 讲稿）、`SIDEWRITE-PLAN.md`（侧写）。

---

## 0b · 模型层约束（负责人 2026-08-23 定，原话 verbatim + 提炼）

> 来源：pitch-comm 焦点讨论卡 P1-hook 落卡原话（idea7-data/pitch/cards.json，P1-hook.statements）。
> 状态：**约束已记录，逐条落实中**。任何建模改动不得违反本节。

1. **模型有名字**；它**在访谈层有一个状态**，**在最终的书籍里有一个状态**——两个状态都是"我反复会调整的"。
   - 提炼：模型 = 命名实体；同一份关系数据，在**访谈层**与**书籍层**各有一个可见状态，两者都会被反复调整，不是一次成型。
2. **中间有数据流转的关系链条**。
   - 提炼：访谈 → 结构化 → 侧写 → 书籍，每一站是可追踪的链条（对应三库 + 状态机）。
3. **访谈是授权的唯一入口**。
   - 提炼：数据只能经访谈（interview Agent 采集）进入模型；聊天底稿、Eazo 归档等只是素材，不直接成为模型数据。
4. **单元唯一 —— 已更正（2026-08-23，原误读作废）**：落卡原话"没有其他单元，这是唯一我认同的"经负责人当面澄清，**不作"唯一单元"理解**——单元是集合，《1001 个晚安》由多单元组成；M12「一夜」是单元的一种（每晚对齐），不是唯一形态。
   - 更正记录：负责人 2026-08-23 答复 §1.5 待确认 3："这个完全不是啊……你怎么可能说就一个单元呢？"——原"单元唯一"提炼作废。
5. **丽江缺口**："丽江为什么没有注册到这个模型里"
   - 现状核对：interpretations 有 `int-lijiang-memory`（confirmed，dest: timeline.periods）；graph 有 `period-lijiang` / `event-farewell` / `entrust-words` 节点；book-preview 有"丽江，一个月"时期。**但模型/书层是否完整注册（ID、解释过程、单元、可见性）待逐层核对。**
6. **模型生命周期待定**："这个模型怎么才算建立过，建立好了？我之后我怎么建立下一个模型？我们的书籍和访谈怎么继续？"
   - 提炼：需要定义"模型建立成功"的标准、下一个模型如何建立、书籍与访谈如何持续——生命周期未闭环。
   - **落实（2026-08-24）**：**模型/一封信完成 = 闭环一次跑完（WORKFLOW ① 访谈 → ②③ 建模 → ④ 解释 → ⑤ 侧写 → ⑥⑦ 书规格对齐 → ⑧ 审定）+ validate-book-spec 过 + 负责人审定**；下一个模型 = 再来一次闭环（访谈是唯一入口）。
7. **层间隔离（防瞎改）**："从访谈层、从数据层，我能不能看到这个模型？如果我从书籍层改了，我要进行它优化，那它会不会瞎改？"
   - 提炼：模型必须可从访谈层/数据层**查看**；书籍层是 View，对其改动（她 Remix / 优化）必须**可追溯、可校验、不反向污染源数据**——防"瞎改"。

**落实清单**（本节约束 → 文档位置）：
| 约束 | 落实处 |
|---|---|
| 模型有名字 + 双状态 | §1 模型总览（新增 name + 双状态视图） |
| 数据流转链条 | §0 建模原则 + DATA-STORE §4 |
| 访谈唯一入口 | §0 建模原则 + INTERACTION-MODEL §2 路径 B |
| 单元集合（非唯一，已更正） | §2.3 Unit + §1.5 M12（单元是集合，M12 是「一夜」一种） |
| 丽江缺口 | §6 待审定项 + 数据层逐层核对 |
| 生命周期 | §6 待审定项（新增） |
| 层间隔离 | §0 建模原则 + INTERACTION-MODEL §3 状态机 |

---

## 0 · 建模原则

1. **每个实体 / 事件 / 内容有 ID**——可引用、可校验、可被 Remix 指向。
2. **有解释过程**——这条数据怎么来的：来源、状态、确认/校正。区分"事实 / 我的解释 / 假设 / 待确认 / 被校正"。
3. **Zod 严格校验**——不变量：ID 唯一、refs 不悬空、隐私合法。**JSON 不够**，运行时必须校验。
4. **数据分开**（对应 P2 insight 3）：**已解释 vs 未解释/说不出口**——只有已解释的部分能进书。
5. **她可参与**：她看到表象，Remix 时看到背后数据。
6. **隐私是机制**：per-item 四级（open / alias / mask / redact），渲染层展开，源数据始终脱敏。
7. **访谈是唯一授权入口**（模型层约束 ③）：数据只能经访谈进入模型；聊天底稿/Eazo 归档只是素材，不经访谈不得成为模型数据。
8. **层间隔离**（模型层约束 ⑦）：书籍层是 View——她 Remix / 优化只改 View 与解释版本，不反向污染 blob/tabular 源数据；每次改动记入 history。
9. **模型有名字 + 双状态**（模型层约束 ①）：模型是命名实体；同一份关系数据在访谈层与书籍层各有一个可见状态，均反复调整。

---

## 1 · 模型总览

```
RelationshipModel（命名实体，如 "鹊桥 · 1001 个晚安"）
├── meta          版本 / schemaVersion / 最后更新 / 模型名字
├── people        参与者（化名）
├── situation     当前处境（时差 / 城市 / 工作生活）
├── timeline      时期与结算单位
├── topics        正在讨论的话题
├── events        正在讨论的经历的事件（带 ID）
├── challenges    正在面临的课题
├── interpretations  对整段关系的解释（我的解释方式）
├── feelings      正在面临的问题和感受
└── content       书的元件条目（引用以上实体）

双状态视图（模型层约束 ①）：
  访谈层状态（Interview State）——素材经访谈采集、结构化、确认/校正的状态；
  书籍层状态（Book State）——内容经侧写、审定、发布、发送、她 Remix 的状态；
  中间 = 数据流转链条（访谈 → 结构化 → 侧写 → 书籍 → 她 Remix → 回写），每一站可追踪。
```

---

## 1.5 · 模型目录：从这段关系能诞生出的全部模型（新增层 · 负责人 2026-08-23 原话驱动）

> 负责人原话（verbatim，2026-08-23 09:15 落卡）："现在这整本书还是没有在做的状态，就是我们缺乏一个根本性的设计，是说从我们这段关系里，到底能够诞生出哪些模型出来，就很不清楚。我们已经有的说是我们要对齐我们每一天的关系，但是呢，我没有，我看不到我们的时差数据，看不到我们的作息数据，看不到日历数据，没有两个人的生理周期的这种数据模型哈。然后两个人最近的重大的事件也都没有对齐，完全缺乏这种设计。"
>
> 提炼：书的核心承诺是「对齐每一天的关系」。要对齐，必须先有"每一天"的数据模型——时差、作息、日历、生理周期、重大事件。本节目录把**从这段关系里能诞生出的全部模型**枚举出来；每条含：字段草案 / 来源（访谈是唯一入口，§0 约束 ③）/ 访谈层状态 / 书籍层状态 / 书里怎么表现。

### 分层：模型按"服务什么"分四层

```
时空层（每天的物理现实）→ 事件层（正在发生的事）→ 关系层（两人之间的结构）→ 每晚层（书的单元）
书页从这些模型投影，不另造模型（§0 建模原则 8：书籍层是 View）。
```

### 目录总表（M1–M12）

| # | 模型 | 一句话 | 字段核心 | 书里表现 |
|---|------|--------|---------|---------|
| M1 | 时差模型 Timezone | 两个人分别在几点 | 时区×2 / 偏移 6h·7h / DST 切换 / 重合清醒窗 | 封面处境；今晚页「此刻各自几点」 |
| M2 | 作息模型 Rhythm | 两个人几点睡几点醒 | 起床/入睡/工时/周内周末差异 | 我们页「作息错开」；今晚页「谁还醒着」 |
| M3 | 日历模型 Calendar | 两个人今天在做什么 | 各自日历事件 / 纪念日 / 重合空闲窗 | 今晚页「今天各自在做什么」 |
| M4 | 生物周期模型 BioCycle | 两个人的身体状态 | 她的生理周期相位 / 睡眠节律 / 精力曲线 | 今晚页「今天的状态」（mask/redact，只呈现状态） |
| M5 | 重大事件模型 MajorEvent | 两个人最近的大事，对齐 | 各自近期大事 / 时间对齐 / 知晓状态 | 今晚页、话题页、时间轴页 |
| M6 | 事件模型 Event | 带 ID 的事件 | 见 §2.5 | 时间轴页 |
| M7 | 课题模型 Challenge | 正在面对的课题 | 见 §2.6 | 今晚页 |
| M8 | 话题模型 Topic | 正在讨论的话题 | 见 §2.4 | 话题页 |
| M9 | 时间轴模型 Timeline | 一路怎么走来 | 见 §2.3 | 时间轴页 |
| M10 | 解释模型 Interpretation | 对关系的解释 | 见 §2.7 | 元件（多对多引用） |
| M11 | 感受模型 Feeling | 问题与感受 | 见 §2.8 | 元件（多对多引用） |
| M12 | 一夜模型 NightUnit | 每晚的对齐单元 | 当日各自发生了什么 / 要对齐什么 / 晚安 / 她的回应 | 今晚页（书的单元） |

### 新增模型字段草案（M1–M5 + M12 骨架；M6–M11 见 §2）

> schema 草案；Zod 校验规则沿用 §0/§5；隐私与来源强制标注（§0 建模原则 6/7）。

```ts
// M1 · 时差模型 Timezone
TimezoneModel {
  id: "timezone-now"
  mine:  { timezone: "Asia/Shanghai", utcOffset: "+08:00" }
  hers:  { timezone: "Europe/Rome",   utcOffset: "+01:00/+02:00 (夏令时)" }
  offsetHours: 6 | 7          // 夏令时 6、冬令时 7（2026-08 为 6）
  dstTransitions: string[]    // 切换日期
  overlapWindows: [{ start, end, note }]   // 两人都清醒的重合窗
  source: "interview"         // 访谈确认（§0 约束 ③）
  state: { interview: "confirmed", book: "published" }
}

// M2 · 作息模型 Rhythm（每人一份）
RhythmModel {
  id, person: "me" | "her"
  wakeTime: string; sleepTime: string      // 可模糊
  workHours: string
  weekdayVsWeekend: string
  note: string                             // 侧写后的一句话
}

// M3 · 日历模型 Calendar
CalendarModel {
  id, weekOf: string
  me:  CalendarDay[]   // { day, time, what, timezone }
  her: CalendarDay[]
  sharedWindows: []    // 重合空闲窗
  upcoming: []         // 即将到来的事件/纪念日
}

// M4 · 生物周期模型 BioCycle（高隐私，负责人 2026-08-23 裁决：经侧写规则过滤，不显示具体周期，只显示最终结果，体面呈现）
BioCycleModel {
  id
  hers: { phase: string, state: string }   // 相位仅存数据层；书籍层只显示侧写后「最终结果」
  mine: { sleepRhythm: string, energyCurve: string }
  note: string
  privacy: "mask" | "redact"   // 经侧写规则过滤：不显示具体周期，只显示最终结果，体面方式呈现
}

// M5 · 重大事件模型 MajorEvent（对齐）
MajorEventModel {
  id
  mine: MajorEvent[]   // { id, label, when, status, note }
  hers: MajorEvent[]
  aligned: [{ mineEventId, hersEventId, sharedWhen, note }]  // 时间对齐
  awareness: { mineKnows: boolean, sheKnows: boolean }       // 知晓/对齐状态
}

// M12 · 一夜模型 NightUnit（书的单元 = 每晚对齐；对应负责人「单元唯一」的候选）
NightUnitModel {
  id, date
  mineToday: string      // 我今天发生了什么（侧写后）
  hersToday: string      // 她那边今天发生了什么（侧写后）
  toAlign: string        // 今晚要对齐的事
  goodnight: string      // 晚安（书页主视觉）
  herResponse?: string   // 她的回应位（可选，INTERACTION-MODEL）
  state: UnitState       // INTERACTION-MODEL §3 状态机
}
```

### 与已有文档的关系

- M6–M11 = 本文件 §2 已有实体（events/challenges/topics/timeline/interpretations/feelings），此处补全目录位置；
- M12 = INTERACTION-MODEL 的 Unit——「一夜」是书的最小结算单位（proposal.md：每次晚安是一个截断式横截面）；
- book-model-pages.md 的 5 页从 M1–M12 投影：封面 ← M1+M10；我们 ← M1/M2/化名；今晚 ← M3/M4/M5/M12；时间轴 ← M9/M6；话题 ← M8/M5；
- 每个模型都满足 §0 建模原则 9（模型有名字 + 访谈层/书籍层双状态 + 数据流转链条）。

### 待确认（2026-08-23 三项已裁决）

1. **M1–M12 完整性**：✅ 负责人 2026-08-23 拍板"完整，就是这些"——目录定案。
2. **M4 生物周期的呈现粒度**：✅ 已裁决——数据层存相位；**经侧写规则过滤，不显示具体周期，只显示最终结果，体面方式呈现**（mask/redact 强制）。
3. **M12「一夜」与单元集合**：✅ 已裁决——「没有其他单元，这是唯一我认同的」**不作"唯一单元"理解**（负责人 2026-08-23 澄清：此句误读作废）；单元是集合，M12 是「一夜」单元的一种，书由多单元组成。§2.3 Unit 按集合定稿。

---

## 1.6 · 元件注册：状态页（我们页 v2 · 负责人 2026-08-23 原话驱动）

> 负责人原话（verbatim，2026-08-23 09:18 落卡）："从用户使用的角度来说，我们这个书籍可以让对方一眼就看到对方目前的状态。那么我现在想的是在书的第二页，或者是有一个这么整体的界面，是可以做到这个事情的……我这里有一个元件，是一个时间轴，是一个小游戏，就是通过拖动时间轴，可以看到目前两个人的状态。而且是根据双方的日程来生成的。这个东西现在 Eazo 上已经有了……第一个是两个人的身份卡……第二个是两个人的作息……展示两个人的作息差距，然后显示出来现在在哪，然后早安是什么时候？晚安是什么时候？……我们微信聊天记录经常有的吃了什么，然后今天一天的都经历了什么……如果是状态报告的话，其实要更详细些……然后是我们的这种感受，比如疲劳的感受，今天想不想上班？今天的心情如何？这样子的状态也要对齐。"
> 配套原话（09:19 落卡）："它需要交互，那么它就需要一个一个详细的模型，就是我们单方面的有了，另外一方面缺了，它是一个什么展示的方式？然后两个人都有了共同的这样状态之后，我们怎么把它一页书的方式来展示出来？它是需要有状态的，需要有展示思路的。" + "每个元件应该是一个什么样状态，应该有这么一个严谨的测试的背后。"

**元件 = 书页级单元，引用多个关系模型（多对多）**——这是「三句话印象元件引用 3 个模型」同一规则的又一实例。

### 状态页元件 · 四个区块

| 区块 | 内容 | 引用模型 | 状态 |
|---|---|---|---|
| ① 身份卡 ×2 | 化名 / 身份一行 / 城市 / 爱好 / 个性（"怎么添加都行"） | people | 化名/城市已定；身份/爱好/个性待访谈补 |
| ② 作息时间轴（小游戏） | 拖动 24h 双时区轴看两人此刻位置；作息差距；早安/晚安时刻。无小游戏也可，退化为静态差距图 | M1 时差 + M2 作息 + M3 日历 | Eazo 已有；数据待注册 |
| ③ 状态报告 | 今天各自经历了什么：吃了什么、今天一天发生的事（微信聊天记录常有的）；比小游戏更详细 | M5 重大事件 + 聊天记录（经访谈入口） | 待采集 |
| ④ 感受对齐 | 疲劳感受 / 今天想不想上班 / 今天心情如何——这种状态也要对齐 | M4 生物周期（经侧写，只显示最终结果）+ feelings | 待采集（经侧写） |

### 交互与状态模型（为什么它是软件）

- **单边有 / 另一边缺**：有的一边正常渲染，缺的一边显示"待她补充"占位（留白 + note，不编造、不回填）；
- **双边都有共同状态**：并排 / 时间轴重合呈现，合为一页书；
- **状态机**：沿用 INTERACTION-MODEL §3（draft → structured → sidewritten → pending_review → approved → published → sent_to_her → awaiting_response → her_remixed）；
- **展示思路（层级）**：先"现在在哪"（时差/作息）→ 再"今天经历了什么"（状态报告）→ 再"感受如何"（感受对齐）——先处境后细节；
- **严谨测试（09:19 原话）**：每个元件要有测试模式——输入是什么 → 经过校验 → 反映出一个什么样的状态。状态页元件测试用例：单边缺 / 双边齐 / 数据未侧写 / 已侧写未审定 / 已审定 → 各应显示什么。

### 与已有文档的关系

- 书页落点：book-model-pages.md「我们 we」页 = 状态页（v2 升级）；
- 模型引用：M1 时差 / M2 作息 / M3 日历 / M4 生物周期 / M5 重大事件 / people / feelings——多对多，一个元件引用多个模型；
- 一页书呈现方式：由 §1.5 模型 + 本元件定义投影，不另造模型（§0 建模原则 8）。

---

## 1.7 · 元件测试模式（Component Test Mode · 负责人 2026-08-23 原话驱动）

> 负责人原话（verbatim，2026-08-23 09:19 落卡）："这个事件应该，这个事情应该从这个测试的角度做一个这种测试的模式出来，就是我输入是什么，然后经过校验之后会反映出一个什么样的结果，每个元件应该是一个什么样状态，应该有这么一个严谨的测试的背后。"
> 提炼：**每个元件背后必须有一个严谨的测试**——给定输入（元件引用的模型数据），经过校验规则，断言元件应处于什么状态、应显示什么。不是"写完就算"，是可执行、可回归的测试。

### 测试模式结构（每个元件一份）

```
输入（元件引用的模型数据）→ 校验（规则集）→ 断言（元件状态 + 显示内容）
```

**输入**：元件 refs 的模型数据快照（如状态页 = people + M1 时差 + M2 作息 + M3 日历 + M4 生物周期 + M5 重大事件 + feelings）。
**校验规则集**（通用，每个元件都跑）：
| 规则 | 校验什么 | 通过条件 |
|---|---|---|
| C1 完备性 | 元件引用的模型数据是否齐全 | 单边缺 / 双边齐 明确标记 |
| C2 侧写状态 | 文字是否已侧写 | 书页只允许 sidewritten 及以上 |
| C3 审定状态 | 是否经负责人审定 | approved 才能 published |
| C4 隐私合规 | 隐私档位是否合法（open/alias/mask/redact） | 无 raw 数据进书；mask 有独立旁白 |
| C5 状态机合法 | 元件状态是否在状态机枚举内 | draft→…→her_remixed 合法路径 |
| C6 引用不悬空 | refs 全部可解析 | 无 dangling refs |
**断言**：该输入 + 该校验结果 → 元件应处于什么状态、应显示什么（正常渲染 / 占位 / 留白+note / 打码）。

### 状态页元件 · 测试矩阵（示例，§1.6 元件的用例表）

| 用例 | 输入 | 校验结果 | 断言：元件状态 | 断言：显示 |
|---|---|---|---|---|
| T1 单边缺 | 只有我的数据，她的缺 | C1=她的缺 | structured（我）/ draft（她） | 我的正常渲染；她侧"待她补充"占位+note |
| T2 双边齐 | 双方数据齐 | C1=齐 | sidewritten | 并排 / 时间轴重合，合为一页书 |
| T3 未侧写 | 有 raw 聊天文字 | C2=未侧写 | draft | 显示"待侧写"占位，raw 不进书 |
| T4 已侧写未审定 | 侧写完成未审定 | C3=未审定 | sidewritten | 显示草稿态（不 published） |
| T5 已审定 | 审定通过 | C1–C6 全过 | published | 正式渲染进书 |
| T6 隐私越界 | 含 raw 姓名/周期数据 | C4=违规 | blocked（不流转） | 校验失败报告，不渲染 |

### 落地方式

- **测试是元件的属性**：每个元件注册时带 `tests: TestCase[]`（输入 / 校验 / 断言），随元件定义落盘；
- **可执行**：后续由插件（如 dsc-1 / 新的元件 QA）跑测试矩阵——输入模型数据快照 → 跑校验规则 → 断言元件状态与显示，结果写报告（同 ppt-qa 模式）；
- **防瞎改**（对应 §0b 约束 ⑦）：她 Remix / 优化只改 View，跑测试回归——测试全绿才允许变更合入，防"瞎改"；
- **回归**：模型数据变化 → 重跑元件测试 → 断言更新后的元件状态。

### 与已有文档的关系

- §1.6 状态页元件是第一个带测试矩阵的元件实例（T1–T6）；
- 校验规则 C1–C6 对应 INTERACTION-MODEL §3 状态机 + §0 建模原则（ID 唯一 / refs 不悬空 / 隐私合法）；
- 后续每个元件（封面 / 今晚 / 时间轴 / 话题 / 尾页）注册时同样带测试矩阵。

---

## 2 · 实体定义（草案）

### 2.1 people（参与者）

```ts
Person {
  id: string            // 唯一，如 "her" | "me"
  kind: 'person'
  alias: string         // 化名，如 "黎萍"（下游用化名，不写真名）
  city: string          // 城市
  identityLine: string  // 一行身份
  privacy: 'open' | 'alias'
}
```

### 2.2 situation（当前处境）

```ts
Situation {
  id: string
  timezone: { mine: string; theirs: string; offsetHours: number }
  status: string        // 当前工作/生活状态（一句话）
  updatedAt: string
}
```

### 2.3 timeline（时间轴：时期与结算单位）

```ts
Period {
  id: string            // 如 "chongqing" | "study-application" | "long-distance-1" | "lijiang" | "long-distance-2"
  label: string         // 时期名
  order: number
  summary: string       // 概览（经侧写）
  units: Unit[]         // 结算单位（"一夜"）
}

Unit {
  id: string
  periodId: string      // ref → Period
  theme: string
  when: string          // 可模糊时间
  alignment: string     // 我们如何对齐（侧写后）
  meaning: string       // 一句诚实的理解（侧写后）
  herResponse?: string  // 她的回应位（可选，非默认）
  privacy: Privacy
}
```

### 2.4 topics（正在讨论的话题）

```ts
Topic {
  id: string
  label: string
  status: 'active' | 'resolved' | 'parked'
  relatedUnitIds: string[]   // refs → Unit
}
```

### 2.5 events（正在讨论的事件，带 ID）

```ts
Event {
  id: string
  label: string
  when: string            // 可模糊
  what: string            // 发生了什么（事实层，侧写后）
  interpretation: string  // 我的解释（解释层）
  source: 'chat' | 'oral-interview' | 'her-remix'
  privacy: Privacy
}
```

### 2.6 challenges（正在面临的课题）

```ts
Challenge {
  id: string
  label: string               // 如 "申请西班牙" / "找工作" / "个人网站" / "三个月存 3000 给黎萍买礼物"
  owner: 'me' | 'her' | 'both'
  status: 'in-progress' | 'planned' | 'done'
  progress: string            // 走到哪一步（侧写后）
  relatedToUnitId?: string    // ref → Unit
}
```

### 2.7 interpretations（对整段关系的解释）

```ts
Interpretation {
  id: string
  text: string            // 我的解释方式（侧写后，可被对方回应的表达）
  evidenceRefs: string[]  // refs → Event/Unit/Challenge
  state: 'hypothesis' | 'confirmed' | 'corrected'
  history: Correction[]   // 解释过程：来源、确认、校正
}
```

### 2.8 feelings（问题与感受）

```ts
Feeling {
  id: string
  label: string
  note: string            // 感受（侧写后）
  privacy: Privacy
}
```

### 2.9 content（书的元件条目）

```ts
ContentItem {
  id: string
  type: 'moment' | 'recurring' | 'essay' | 'excerpt' | 'interview' | 'response'
  periodId?: string       // ref → Period
  privacy: Privacy
  refs: string[]          // refs → 以上实体
  text: string            // 侧写后的文字（唯一合法来源）
  annotation?: string     // 注解/旁白
  source: 'chat' | 'oral-interview' | 'her-remix'
}
```

---

## 3 · 隐私（Privacy）

```ts
type Privacy = 'open' | 'alias' | 'mask' | 'redact'
```

- `open`：原文可显示；
- `alias`：化名/中性描述；
- `mask`：模糊/打码气泡，可见部分来自**独立授权的旁白注解**，不从源数据反推；
- `redact`：占位，不显示。
- 渲染层展开（resolve 纯函数），源数据始终脱敏。

---

## 4 · 解释过程（provenance / evidence state）

每条"解释"类数据带：

```ts
type EvidenceState = 'source_material' | 'creator_stated' | 'confirmed' | 'hypothesis' | 'corrected' | 'unresolved'
```

- `source_material`：原始素材（未解释）；
- `creator_stated`：我说出的理解（未确认）；
- `confirmed`：已确认；
- `hypothesis`：有依据但未确认；
- `corrected`：被校正（保留历史）；
- `unresolved`：未知 / 待她确认。

**假设不会被静默提升为事实**。

---

## 5 · 校验（Zod，草案）

```ts
// 不变量：
// 1. 所有 id 全局唯一
// 2. refs 全部可解析（不悬空）
// 3. privacy ∈ {open, alias, mask, redact}
// 4. 被引用实体不可删除（Remix 守门）
// 5. 已解释 vs 未解释分开：content.text 必须来自侧写产物
```

示例 schema（草案，非最终）：

```ts
const Privacy = z.enum(['open', 'alias', 'mask', 'redact'])
const Ref = z.string().regex(/^[a-z][a-z0-9-]*$/)

const Person = z.object({
  id: Ref,
  kind: z.literal('person'),
  alias: z.string(),
  city: z.string(),
  identityLine: z.string(),
  privacy: Privacy,
})
// …（其余实体同理）
```

**说明**：这份是结构草案，供审定。定稿后由 Eazo 用 TypeScript + Zod 落地（对应 Eazo 侧 `lib/schema.ts`）。

---

## 6 · 待审定项

0. **模型目录（§1.5 M1–M12）完整性**：✅ 已裁决（2026-08-23，负责人拍板"完整，就是这些"）。
1. 8 个维度是否完整？缺哪维、多哪维？
2. ID 命名规则（`her` / `chongqing` / `event-001` 这种可读 ID 是否合适）？
3. 解释过程的证据状态枚举是否够？
4. 隐私四级是否够（还是需要别的档）？
5. `content` 的六类元件是否还是你想要的（还是形态由内容自然决定，不预设）？
6. **实例样例见 `SAMPLE-DATA.md`**——用真实信息（上海/杭州 vs 罗马、时差、化名）填出的关系模型实例 + 缺什么清单 + 「三个计划」单元样例。结构定稿前先审实例。
7. ~~M12「一夜」是否就是「没有其他单元，这是唯一我认同的」所指的单元？~~ **已裁决（2026-08-23）**：「单元唯一」为误读作废；单元是集合，M12 是「一夜」单元的一种，书由多单元组成。
