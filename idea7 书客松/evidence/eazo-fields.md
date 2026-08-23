# E3.4 · EAZO 字段清单（本地交付的每页字段要求）

> 对应大纲：§3.4「Eazo 里面有关于这个项目的具体的需要的字段」。
> **边界（负责人裁定）**：本地只交付"侧写后数据 + 每页字段要求"；**Eazo 只是 View**——在侧写数据之后，面向每一页的要求做解读与渲染设计。本清单是本地交付物的字段视图，不是 Eazo 实现文档。
> 状态：**待负责人审定**。数据源：`idea7-data/db/schema/page-slots.json`（23 槽位）+ `db/tabular/fields.json`（15 字段）。

---

## 1 · 字段总览（23 个页面槽位，按页）

| 页 | 必填槽位 | 可选槽位 | 说明 |
|---|---|---|---|
| **cover 封面** | title / subtitle / situation / gameplay | — | 书名、副标题、处境（项目描述非侧写）、玩法（bullet，每条带 source） |
| **we 我们** | people[0].alias/city、people[1].alias/city、period | timezone×2、profile×2、timeOffset、impressions | 化名与城市是必填；时差/作息/印象可展开为细节 |
| **tonight 今晚** | goal | timezone / calendar / state / words / interaction | 目标必填；状态与想说的话边界（不追问） |
| **timeline 时间轴** | — | periods | 宏观时期（重庆→陪申→异地→丽江→现在） |
| **topics 话题** | — | list | 正在讨论的话题（解释层，待访谈采集） |

**每条字段的来源纪律**（tabular）：`id + value + source（blob:xxx 或 creator-stated）+ destination（命中槽位）+ level + state`——文案渲染只读这里。

## 2 · 每条必填字段的当前状态（能不能交付）

| 槽位 | 数据 | 来源 | 状态 |
|---|---|---|---|
| cover.title | 《一千零一个晚安》 | 设计确认 | ✅ |
| cover.subtitle | 让时差变成一种呼吸 | 设计确认 | ✅ |
| cover.situation | 一对异国恋人，隔着时差。连一句晚安，都很难说出口。 | creator-stated | ✅ |
| cover.gameplay | 你写一封信进来…她补上她那一面…一来一回书继续长 | 设计文档 | ✅ |
| we.people[0/1].alias | 夏纳 / 英扎 | creator-stated（identity-and-now） | ✅ |
| we.people[0/1].city | 上海 / 杭州 · 罗马（意大利） | creator-stated | ✅ |
| we.period | 异地第二年·现在 | creator-stated | ✅ |
| tonight.goal | 案例演练 + 交互入口 | PITCH + INTERACTION-MODEL | ✅ |
| tonight.timezone | 占位符 | — | 🔴 **需补**（closed-loop 报告标出） |
| tonight.words | 边界（不追问） | — | 🔴 缺（负责人明确不追问，保持留白） |

## 3 · 字段 → 侧写后数据 → Eazo 渲染（链路示例）

```
tabular: people.me.alias=夏纳（source: creator-stated）
  → 侧写层：化名本身即脱敏层（"罗马"也是侧写化名，原始数据另行存）
  → Eazo(View)：we 页把「夏纳 · 上海/杭州」渲染成读者可读的"数字游民"身份卡
```

**铁律**：Eazo 只读侧写后数据；blob 原始（聊天原话、访谈原声）不交给 Eazo；原始与侧写分开存。

## 4 · 审定要点
1. 字段清单（23 槽位）是否就是"Eazo 需要的字段"的本地视图？
2. tonight.timezone 占位符要补成什么（数据来源）？tonight.words 保持留白（边界）？
3. 是否需要把字段清单做成 PPT 一页（"我们真的把书的字段建成了可校验结构"）？
