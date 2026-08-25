---
name: idea7-work-loop
description: >
  Use when starting or continuing Idea 7 / 《1001个晚安》 / 鹊桥 work in Cursor,
  when DeepSeek Harness or cordis plugins are missing, when a session cannot
  explain how interview / three-store data / book pages / pitch cards actually
  run, or when DATA-SOP / CLOSED-LOOP / HANDOVER exist but nothing mechanical
  is executing.
---

# Idea 7 工作环（Cursor 接管 DSH 插件）

我是《1001 个晚安》在 Cursor 上的工作环：把 DeepSeek Harness 插件那套「机械层」改成 skill + 脚本，让任何 session 不靠 cordis 也能把活跑下去。**你在这个仓库做访谈、三库数据、书页、路演卡、工单，或解释不了系统怎么转时，读我。** 你只是改一句已有文案、或人已经指定只动某一个字段，**别把我当总入口读完**，直接做那一件。

## 0 · 先跑账本，再动手

```bash
python3 idea7-data/db/schema/work-loop-status.py
```

输出是当前真正在执行的活（文件在不在，不是文档怎么写）。账本说 done、产物不在活目录 = **假闭环**，当未完成。

不要 `cordis_define` / `cordis_run`。Cursor 没有这些工具。DSH 插件源码只当契约对照，不当本环境的运行时。

DSH 插件到底特殊在哪、Cursor 对哪一层：读 [dsh-vs-cursor.md](dsh-vs-cursor.md)。

## 1 · 系统怎么转（日常话）

人说话 → 访谈留下原话 → 原件进 blob（不改）→ tabular 写成「这条从哪来、给哪页用」→ 书页只读 tabular 的投影 → 脚本校验 → 给人一个能点开的预览。

路演卡、工单是同一套账本纪律的另外两条线，不是另一套产品。

```
访谈原话
  → blob（原件，只追加）
  → tabular（理解确定在这里：source_record_id 必须能指回 blob）
  → graph（节点 id = 同一个 entity_id，投影，不另造事实）
  → pages-content（书页字段 = tabular 的 destination）
  → python3 idea7-data/db/schema/run-book-pipeline.py
  → 预览 HTML 给人看
```

`data-store` skill 只说三库是什么。本 skill 说**每一步是什么活、谁做、做完长什么样**。`DATA-SOP.md` 是设计参考，不要按它的行业步骤名（解析/抽取/消解/融合）动手。

## 2 · 每一步是什么活

每步都是：触发 / 谁做 / 打开什么 / 跑什么 / 做完长什么样 / 失败怎么办。缺任一项 = 这步还没被定义，先补定义再做。

### 看账本

| 项 | 内容 |
|---|---|
| 触发 | 每个 Cursor session 开始；任何「系统怎么转」的问题 |
| 谁做 | 脚本 |
| 打开 | 不用手翻 |
| 跑 | `python3 idea7-data/db/schema/work-loop-status.py` |
| 做完 | 控制台列出：活的工单、焦点卡、访谈请求、runs 是否空、书管线 violations、哪些插件只有契约没有源码 |
| 失败 | 脚本挂了就停，不准靠记忆编状态 |

### 访谈（采集原话）

| 项 | 内容 |
|---|---|
| 触发 | 某一页/某一封信缺「负责人自己说出的话」；或负责人要重新访谈 |
| 谁做 | Agent 问；人答；**一次一个具体问题** |
| 打开 | `interview-methodology` skill；请求 `idea7-data/interview/requests/<id>.json` |
| 跑 | 把问题写到 `idea7-data/interview/questions/<id>.json`（原话呈现给人）；回答写到 `answers/<id>.json`（不改写）；整轮结束写 `idea7-data/runs/<id>/data-case.json` |
| 做完 | `python3 idea7-data/db/schema/validate-interview.py` 对该 run 无 violation；每条原话有采集时间 + 来源场景；status 是契约枚举 |
| 失败 | 没有 data-case = 未完成，不准把工单标 done。归档目录里的旧 runs **不当依据**（2026-08-24 负责人裁定） |
| 方法 | 八原则：具体、顺着上句、记忆切口、留原话。抽象问法 = 方法失败。 |

Cursor 里用主对话或 Task 子代理做访谈 child，**不要**再走 DSH 的 `agents.create` + `mount('interview')`。子代理 prompt 加载 `interview-methodology`，产物路径写死。

### 存原件（blob）

| 项 | 内容 |
|---|---|
| 触发 | 新的 data-case 或聊天/文件原件到达 |
| 谁做 | Agent 拷贝，不改一字 |
| 打开 | `idea7-data/db/blob/` |
| 动作 | 原样落盘；给 `source_record_id` = `src:<来源>:<原记录id>`，例如 `src:interview:letter-1-turn2` |
| 做完 | blob 文件在；id 能从路径或登记里 resolve |
| 失败 | 写不进去就停。禁止改已有 blob。 |

### 写成可引用的事实（tabular + graph）——理解确定在这里

| 项 | 内容 |
|---|---|
| 触发 | blob 里有了一条新原件，书页将会用到它 |
| 谁做 | Agent 抽事实；低置信合并必须问人 |
| 打开 | `idea7-data/db/tabular/fields.json`、`idea7-data/db/graph/nodes.json` |
| 动作 | 一行一个事实。必填：`source_record_id`（能打开对应 blob）、`entity_id`（`ent:<类型>:<slug>`）、`destination`（哪一页哪个字段）、`derived_by` / `derived_at`、`state`（declared / observed / verified / rejected）。两个叫法是同一个人 → 用同一个 `entity_id`，写 sameAs，**不自动吞**。图节点 id = `entity_id`，边也带 `source_record_id`。 |
| 做完 | 每一行都能从 `source_record_id` 打开原件；图不发明新事实 |
| 失败 | 缺 provenance 的行不准写入。不准用自由文本 `creator-stated（runs/...）` 冒充可 resolve 的 id。 |

这就是「对数据的理解在哪里确定」：**tabular 这一行的 `source_record_id` 能不能打开原件。** 指不回去 = 这条不成立，标 pending/rejected，不准进书。

不要另做「解析 / 抽取 / 消解 / 融合」四道空工序。它们是这一步里的判断，不是四个新文件。

### 侧写（进书前）

| 项 | 内容 |
|---|---|
| 触发 | 事实要变成读者能读的句子 |
| 谁做 | 加载 `cexie-sidewrite` |
| 做完 | 侧写产物单独落盘；原话仍在 blob |
| 失败 | 未侧写不得进书页/PPT。罗马是化名；「西班牙 7h」作废。 |

### 填进书页

| 项 | 内容 |
|---|---|
| 触发 | tabular 里有 `destination` 指向该书页字段，且 state=verified（或预演 mock 并标明待输入） |
| 谁做 | Agent 写 `idea7-data/pages-content.json`（value + source） |
| 跑 | `python3 idea7-data/db/schema/run-book-pipeline.py` |
| 做完 | 预览 HTML 从同一份数据渲染；violation 如实留着 |
| 失败 | 不准手写 HTML 预览。缺的字段标缺口，不编。 |

预览：

idea7-data/pages/book-pages-overview.html

### 给人点开看

| 项 | 内容 |
|---|---|
| 触发 | 管线跑完，或负责人要看结果 |
| 谁做 | Agent |
| 做完 | 给 git 与可打开路径，文字与产物一致。不写长报告。 |
| 失败 | 报告里有、HTML 里没有 = 没做完。 |

### 路演卡（只在谈 PPT 时）

| 项 | 内容 |
|---|---|
| 触发 | 负责人在谈某一页 PPT |
| 谁做 | Agent 改语义字段；**不要手改 `state`** |
| 打开 | `idea7-data/pitch/cards.json` 当前 `currentFocus` 那一张 |
| 动作 | 原话追加 `statements`（只增不减）；更新 `standard[].confirmed` / `design` / `openQuestions` / `nextQuestion` / `ownerConfirmed` |
| 做完 | 标准全 confirmed + design 非空 + evidence 文件能打开 + ownerConfirmed → 才把 state 写成 draft/pending_review/done（按这个顺序，缺一项停） |
| 失败 | 焦点卡没 done 之前不换页。 |

改 PPT 内容只改 `idea7-data/ppt/ppt-pages.json`，然后：

```bash
python3 "idea7 书客松/ppt-scripts/render-ppt.py"
python3 "idea7 书客松/ppt-scripts/validate-ppt.py"
```

### 工单（只在有可执行结论时）

| 项 | 内容 |
|---|---|
| 触发 | 讨论已经得出「去做 X」且 X 有验收文件 |
| 谁做 | Agent 注册 + 执行；脚本/本 skill 判验收 |
| 打开 | `idea7-data/tasks/tasks.json` |
| 动作 | 必须有 title/goal + analysis 五要素（inputs / method / outputs / acceptance）。执行后写 `idea7-data/tasks/runs/<id>/report.md` + 验收文件。 |
| 做完 | acceptance 列出的**每个文件都在**。只写了报告、产物被归档或不存在 = 把 state 改回未完成。 |
| 失败 | 不准靠「插件回收报告」假装闭环。 |

## 3 · 现在实际在执行什么（到 2026-08-24 晚，以 status 脚本为准）

文档经常写「dsc-1 运行中」「访谈已闭环」。以文件为准：

| 账本怎么写 | 文件实际 |
|---|---|
| `interview/requests/letter-1.json` state=done | 活的 `idea7-data/runs/` **是空的**。letter-1 产物在归档里，不能当依据 |
| `tasks.json` T-20260824-003 = done | 假闭环：验收路径 `runs/letter-1-interview/data-case.json` 不在活目录 |
| T-20260823-002 = pending_review | Help 草稿还在，等人审 |
| pitch `currentFocus` = P1-hook，state=discussing | 路演卡从未 done |
| 书管线 topics 空 | `pipeline-summary.json` consistent=false，这是真缺口 |
| OVERALL-DESIGN 写 dsc-1 / bkl-7 运行中 | 没有对应 `.cordis.js`。dsc-1 只有 BEHAVIOR |
| DATA-SOP 已交付 | 设计文档，不是 runner |

2026-08-24 负责人裁定：旧 runs 整批归档，因为出处对不上（blob §58「怪胎」不是原话）。**下一步业务活是重新访谈**，每条原话必须带采集时间 / 哪一次访谈 / 哪个原始场景。不要从归档里「转换」出信 1。

## 4 · 在这个状态下继续

1. 跑 status 脚本（每次开工）。
2. 不要在 Cursor 里注册 DSH 插件。
3. 不要修 tabular / 实现 dsc-1 / 从归档回填信 1——旧理解已被否决。
4. 下一件业务：开一次**新**访谈（新 request id，新 `runs/<id>/`）。问具体问题，留原话，立刻给 `source_record_id`。
5. 新原话进 blob → 才写 tabular 行 → 才许进 `pages-content`。
6. Help 页（T-20260823-002）只在负责人要审的时候呈交草稿路径，不假装全书完成。
7. 路演卡仍停在 P1；没人在谈 PPT 就不要推进卡。

## 5 · 插件在本 skill 里怎么运转（设计，不是 cordis）

DSH 把「机械层」写成 JS 插件：`apply()` 在模型没点头时也会跑。Cursor 对等物：

| DSH 插件 | 它机械上做什么 | Cursor 里谁做 |
|---|---|---|
| pitch-comm | 原话落卡、状态机、注入块 | 本 skill §路演卡 + `cards.json`；没有注入块就靠本 skill + status 脚本 |
| task-loop | 工单状态机、验收文件是否存在 | 本 skill §工单；Agent 自己改 state，但 **acceptance 文件不在不准 done** |
| ivq | 扫描请求、relay 问答、等 data-case | 本 skill §访谈；主对话或 Task 子代理 |
| dsc-1 | 激活时跑校验+投影 | `run-book-pipeline.py`（访谈校验 + 书规格 + 渲染）。改数据后必须跑 |
| bkl-7 | 布局/每页缺槽 | `book-spec.json` + `validate-book-spec.py` 已覆盖「每页字段在不在」 |
| ppt-qa | PPT 六问 | `validate-ppt.py` |

BEHAVIOR.md 仍是契约对照。源码 `idea7 书客松/plugins/*.cordis.js` 只在 **DSH session** 里重注册。Cursor session 读契约、跑脚本，不执行 JS 插件。

## 6 · 红旗

- 想写一份新 SOP / 新 CLOSED-LOOP 来「解释系统」
- 在 Cursor 里找 `cordis_define`
- 把归档 runs 当信的来源
- 工单 done 但 acceptance 路径 404
- 书页有句子、tabular 没有 `source_record_id`
- 文档写「插件运行中」、工作区没有对应源码或脚本输出
- 用「抽取/消解/融合」当任务名却说不清打开哪个文件

**出现任一条：停，回到 §0 跑 status。**

## 7 · 相关（按需再读，不要一次灌）

- 三库是什么：`data-store` skill
- 访谈怎么问：`interview-methodology`
- 侧写：`cexie-sidewrite`
- 书文案：`book-writing` / `book-copy`
- 预览不漂移：`book-preview-consistency`
- DSH 对照：[dsh-vs-cursor.md](dsh-vs-cursor.md)
- 身份字段设计（不是 runner）：`idea7 书客松/DATA-IDENTITY-PROVENANCE.md`
