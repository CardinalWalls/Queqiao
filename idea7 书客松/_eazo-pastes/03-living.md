---
name: 一千零一个晚安 · Living Architecture
summary: 描述本项目实际结构的活文档（非规则）——Module Map/Data Flow/Data Model/Constraints/Tech Debt/Hotspots，采用 Living Architecture 模板 L2 深度。未实现部分标 [planned]，随开工持续更新。Agent 每次开工先读此文件，不靠猜架构。配套：00-product.md、01-architecture.md、02-tickets.md。
change_suggestions:
  - label: 某处结构要改
    message: Living Architecture 里某个模块/数据模型/数据流我想调整，我来说说。
  - label: 加深到 L3
    message: 请把某一节（如 Data Model 或 Data Flow）加深到 L3（文件级/字段级/边界情况）。
  - label: 补一个模块
    message: 有个实际结构没写进 Module Map / Data Model（我来指出），请补上并标 [planned] 或已实现。
  - label: 架构对齐，进设计
    message: Living Architecture 对齐了，可以进入设计阶段。
---

<!-- plan:overview -->

# 一千零一个晚安 · Architecture

一本无后端的静态交互式关系之书：内容以内置数据文件承载、由 TypeScript + Zod 守护，入口是"活的第 0 章「今晚」"，可被 Eazo Remix 复用续写。

<!-- Living Architecture Template v1.0 · Source: github.com/ceaksan/living-architecture · Depth: L2 · Last verified: 2026-08-22 -->
<!-- 说明：本项目尚未开工，未实现结构以 [planned] 标注；随施工持续更新，Agent 每次开工先读此文件。 -->

> 这份文档描述**实际（将有的）结构**，不是规则或需求清单。产品意图见 00-product.md，路线取舍背景见 01-architecture.md，开工工单见 02-tickets.md。

<!-- plan:overview 结束 -->

<!-- plan:details -->

## Stack & Dependencies <!-- L2 -->

| Package       | Version       | Purpose                                         |
| ------------- | ------------- | ----------------------------------------------- |
| next / react  | Eazo 模板既定 | 静态 App 壳、路由、渲染                         |
| typescript    | 模板既定      | 内容数据与组件的静态类型守护                    |
| zod           | latest        | 运行期整份内容数据的 schema 校验 + 不变量检查   |
| react-i18next | 模板既定      | UI 文案 i18n（en-US / zh-CN）                   |
| @eazo/sdk     | 模板既定      | 品牌/预览桥接（本项目不使用其数据库/登录/支付） |

### Infrastructure

| Layer    | Technology              | Detail                                            |
| -------- | ----------------------- | ------------------------------------------------- |
| 运行形态 | 纯静态前端              | 无后端、无数据库、无登录                          |
| 数据     | 内置数据文件（TS 模块） | 随代码发布；Remix 时一并被带走                    |
| AI       | 无（开放选项）          | 当前不用运行时 AI；若需要经 Eazo 内置 AI 增量接入 |

## Module Map <!-- L2 · 全部 [planned] -->

```
src/
├── app/
│   └── page.tsx                # [planned] 路由壳：渲染 <Book/>，thin shell
├── content/                    # [planned] 内置内容数据（Remix 作业面，三区物理隔离）
│   ├── structure.ts            #   时期骨架、结算单位顺序、元件类型集合（Remix 基本不动）
│   ├── entities.ts             #   实体表：人/地/事 + 化名 display + privacy 级别
│   ├── content.ts              #   元件条目：文字/日期/注解，用 refs 引用实体
│   └── sample/                 #   样例数据（无真实隐私，驱动开发与体验）
├── lib/
│   ├── schema.ts               # [planned] Zod schema + TS 类型（三区）+「章节完成定义」
│   ├── validate.ts             #   加载期全量校验 + 不变量检查（refs 不悬空/结构完整）→ 也是 Remix 守门员
│   ├── resolve.ts              #   实体引用展开：{{entity}} × privacy → 渲染文本/占位（纯函数，可测）
│   └── now.ts                  #   第0章「今晚」活逻辑：此刻时间、双时区/时差、内置日程推算
├── components/
│   ├── Book.tsx                # [planned] 顶层：封面(化名+记忆点) → 时间轴 → 今晚 的编排
│   ├── Cover.tsx               #   封面：化名+基本信息 + 情感记忆点/关系定性（最高层级，含她的补充位）
│   ├── ChapterNow.tsx          #   今晚：活的这一夜（此刻/时区时差/下一步）+ 自解释 + 章节样板/schema 教程
│   ├── Timeline.tsx            #   时间轴：夹在记忆点与今晚之间，从定性下沉到具体某夜；按 type 分发元件
│   └── elements/               #   六类元件（对应 content.type）
│       ├── MomentCard.tsx      #     瞬间卡片（翻面）
│       ├── RecurringStat.tsx   #     统计时间线
│       ├── UnfoldEssay.tsx     #     展开长文
│       ├── AnnotatedExcerpt.tsx#     注释片段（打码气泡 + 注解）
│       ├── InterviewPair.tsx   #     访谈对照（标注"回忆"）
│       └── HerResponse.tsx     #     她的回应（预留位）
├── i18n/locales/{en-US,zh-CN}.json  # [planned] UI 文案
└── ErrorReport.tsx             # [planned] 校验失败页：明确指出哪条/哪字段错，不白屏
```

## Data Flow <!-- L2 · [planned] -->

主渲染流（打开即执行，无网络）：

```
内置 content/*.ts
  → lib/schema.ts (Zod parse)
  → lib/validate.ts (不变量：refs 非悬空 / 结构完整 / privacy 合法)
      ├─ 失败 → ErrorReport（定位到条目+字段）
      └─ 通过 → Book
                → Cover(化名+记忆点) / Timeline / ChapterNow(今晚)
                → elements/*  （渲染时对每个 ref 调 resolve()）
```

第0章「今晚」活逻辑流：

```
lib/now.ts: Date.now() + 内置时区/日程配置
  → 计算 {本地时间, 对方本地时间, 时差, 下一个共同日程}
  → ChapterNow 展示（每次打开重算，数据本身内置不变）
```

隐私渲染流（贯穿所有 element）：

```
content 条目.privacy ⊕ 被引用 entity.privacy
  → resolve(): open→原文 / alias→化名 / mask→模糊气泡 / redact→占位
```

## Route / API Structure <!-- L1 · [planned] -->

```
/            # 单页应用：Book 内部以滚动锚点在 封面/今晚/地图/时间轴 间导航
```

无 API 路由、无服务端端点（纯静态）。

## Data Model <!-- L2 · [planned]，非数据库，是内置数据结构 -->

| 结构区    | Purpose                                        | Remix 边界                      |
| --------- | ---------------------------------------------- | ------------------------------- |
| structure | 时期骨架、结算单位顺序、允许的元件类型集合     | 基本不动                        |
| entities  | 实体单一事实来源（人/地/事 + 化名 + 隐私级别） | 可改内容/调隐私，不可删被引用者 |
| content   | 元件条目，引用实体                             | 可改可增（含"她的回应"位）      |

关键字段：

- `Entity { id, kind: person|place|event, display, privacy }`
- `ContentItem { id, type: moment|recurring|essay|excerpt|interview|response, period, privacy, refs[], text, annotation }`
- `privacy ∈ { open, alias, mask, redact }`
- **章节完成定义（Chapter DoD）**：一个"有意义的单元"需满足的最小字段与关系约束（如：至少一个 element、必要的 period 归属、refs 均可解析）——由 schema 表达，第0章现场演示。

## Configuration & Environment <!-- L1 · [planned] -->

| Variable                   | Purpose                                  | Secret |
| -------------------------- | ---------------------------------------- | ------ |
| （无自定义运行时环境变量） | 静态 App，配置写在 content/ 与 now.ts 内 | —      |

第0章时区/日程等"配置"以内置数据形式存在（如 `content/structure.ts` 或专用配置模块），非环境变量。

## Constraints & Trade-offs <!-- L2 -->

| Decision                  | Reason                                           | Trade-off / 被否方案                                                            |
| ------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------- |
| 无后端，内容内置          | 发布即成品、可 Remix 带走、零隐私泄露面          | 否掉数据库（其数据 Remix 带不走、且多泄露面）；代价：改内容要改文件、无在线查询 |
| TS + Zod 守护数据         | 裸 JSON 易错难查；构建期+加载期双拦              | 增少量依赖与校验代码；换取"改坏当场报错"、Remix 守门员                          |
| 实体表 + 引用             | 多位置替换改一次全书联动；单条隐私可控           | 内容需先抽实体，写作时多一层间接                                                |
| 三区物理隔离              | 内容/结构分离靠文件隔离强制，非口头约束          | Remixer 需理解三文件职责（第0章 schema 教程承担讲解）                           |
| 隐私在渲染层展开          | 源数据始终脱敏，呈现按级别变                     | resolve 逻辑需覆盖所有 element                                                  |
| 第0章为活入口而非实时后端 | 交互感来自本地计算（时区/时差/日程），无需服务端 | "活"仅限可本地推算的量；真正实时协作交给 Remix                                  |
| 共编走 Remix              | 保持每份都是静态成品、数据各自自管               | 非在线实时协作；对方补充需 Remix 再发布                                         |

## Known Tech Debt <!-- L1 · 开工前的已知待办/风险，随实现更新 -->

- [planned] `lib/now.ts` 时区/DST 边界需用可靠方式处理（避免手算时差在夏令时出错）。
- [planned] 大体量真实内容需按时期分片 + 图片懒加载，防首屏过重。
- [planned] `schemaVersion` + 迁移约定尚未定；schema 演进会牵动已填数据。
- [planned] "章节完成定义"目前是概念，需在 schema.ts 里落成可校验规则。
- [planned] Remix 守门员的错误提示文案需覆盖越界改结构、悬空引用等场景。
- [planned] 第0章"自解释/教程"与正文的信息重复需控制，避免啰嗦。

## Code Hotspots <!-- L1 · [planned] 预判高频改动/高风险文件 -->

| File                   | 预期改动频率             | Risk                          |
| ---------------------- | ------------------------ | ----------------------------- |
| content/\*.ts          | 高（内容持续填充/Remix） | 中：靠 schema+校验兜底        |
| lib/schema.ts          | 中（结构演进）           | 高：改动牵动全量数据与校验    |
| lib/resolve.ts         | 中                       | 高：隐私展开出错=隐私泄露风险 |
| lib/now.ts             | 低-中                    | 中：时区/DST 边界易错         |
| components/elements/\* | 中（打磨呈现）           | 低                            |

---

## Optional Modules（仅保留适用的）

### i18n <!-- L1 -->

- Locales：`en-US`、`zh-CN`；默认 `zh-CN`。UI 文案走 react-i18next `t()`，不硬编码。
- 说明：**书的正文内容**属于 content 数据（作者/Remixer 自填），不走 i18n；i18n 只管产品外壳 UI 文案。

### Content Collections <!-- L2 · 本项目的核心 -->

- 三区内置数据即"内容集合"：structure / entities / content。
- Schema 与 frontmatter 约束由 `lib/schema.ts`（Zod）表达；校验在加载期执行。
- 生命周期：样例数据驱动开发 → 真实脱敏内容分批填入 → Remix 派生续写。

### Design System <!-- L1 · [planned]，设计阶段产出 -->

- 视觉语言（字体/配色/间距/动效）在设计阶段确定，届时回填本节至 L2。
- 已知约束：移动端优先；轻量进入动效不喧宾夺主；脱敏呈现（模糊气泡/占位）是视觉的一部分。
