# 书页面 Schema（PAGES SCHEMA）· v2（与 pages-content 对齐）

> 每页字段的权威定义，**与 `idea7-data/pages-content.json` 实际结构一致**。改字段 → 同时改这里和 pages-content（文档闭环）。
> 数据来源：项目层（书定位，非访谈）vs 访谈层（我们的关系，访谈）。

---

## 每页总览

| 页 | 目标 | 数据来源 |
|---|---|---|
| cover | 立住书：项目描述（处境+玩法），hook | 项目层 |
| we | 认识我们 + 感到特别 | 访谈层 |
| tonight | 此刻演练 + 交互入口 | 访谈层 |
| timeline | 一路怎么走来 | 访谈层 |

---

## cover（封面）—— 目标：立住书

| 字段 | 类型 | 含义 | 来源 |
|---|---|---|---|
| title | string | 书名《一千零一个晚安》 | 项目层 |
| subtitle | string | 副标题（让时差变成一种呼吸） | 项目层 |
| situation | string | 处境（一对异国恋人，隔着时差，连晚安都难说） | 项目层 |
| gameplay | list | 玩法（写信进入/她补/一来一回） | 项目层 |

## we（我们）—— 目标：认识 + 特别

| 字段 | 类型 | 含义 | 来源 |
|---|---|---|---|
| people[].alias/city/timezone | string | 化名/城市/时区 | 已定 |
| people[].profile | obj | 身份（数字游民/留学生） | 反馈#13 |
| period | string | 异地第几年（独立状态字段） | 已确认 |
| timeOffset | obj | 时差/作息四时刻 | 推算 |
| impressions | list | 两句原话+场景（侧写） | 访谈 |

## tonight（今晚）—— 目标：演练 + 交互

| 字段 | 类型 | 含义 | 来源 |
|---|---|---|---|
| goal | string | 页目标 | 项目定义 |
| timezone/calendar | string | 此刻时区/日历 | 投影自数据 |
| state/words | string/null | 状态/想说的话（缺口） | 待提供 |
| interaction | string | 交互问题（对三计划的回应） | PITCH |

## timeline（时间轴）—— 目标：一路走来

| 字段 | 类型 | 含义 | 来源 |
|---|---|---|---|
| periods | list | 七段时期 | eazo-archived |

---

## 文档闭环约定

- **改 Schema → 必须同步 `pages-content.json`**；改数据 → 必须核对本文件；
- 字段增删 → 更新 `page-slots.json` + 投影 Plugin（dsc-1）；
- 本文件与 pages-content 一致 = 文档闭环通过。
