# DSH 插件 vs Cursor：特殊性只在「谁在模型外面跑」

我是对照表。**你要回答「DeepSeek Harness 在鹊桥上的插件有何特殊、Cursor 怎么用或怎么更好」时读我。** 你已经在跑工作环、只想知道下一步打开哪个文件，**别读我**，回 SKILL.md 第 2 节。

## DSH 在这个项目上实际装过什么

Idea 7 把 DSH 当 Creator 运行时。插件是 Cordis 包：`apply(ctx)` 在挂载时执行，并订阅 `agent/inbox/inserted`、`agent/turn-stopping`、`workflow/start|end`、`goal/changed`。

| 插件 | 源码 | 契约 | 机械层职责 |
|---|---|---|---|
| pitch-comm | `idea7 书客松/plugins/pitch-comm.cordis.js` | `pitch-comm-BEHAVIOR.md` | 原话落卡、卡状态机、每轮注入块 |
| task-loop | `idea7 书客松/plugins/task-loop.cordis.js` | `task-loop-BEHAVIOR.md` | 工单状态机、验收文件、可 spawn 子代理 |
| ivq | `idea7 书客松/plugins/ivq.cordis.js` | `ivq-BEHAVIOR.md` | 扫描访谈请求、问答 relay、等 data-case |
| dsc-1 | **无 .cordis.js** | `idea7-data/db/schema/dsc1-BEHAVIOR.md` | 设计上：激活即校验+投影 |
| bkl-7 | **无源码** | `idea7-data/pages/LAYER-BEHAVIOR.md` | 设计上：布局 + 每页缺槽 |
| ppt-qa | 无独立 .cordis.js | `ppt-scripts/ppt-qa-BEHAVIOR.md` | 实际能跑的是 `validate-ppt.py` |

Idea 6 另有一套产品运行时：DSH custom profile `queqiao` + overlay。那是异国恋 Agent 产品，不是书客松工作环。不要混。

## 真正特殊的只有一条

**`apply()` 在模型外面跑。** 人说话、一轮结束，插件自己改账本、自己写注入块。模型可以不配合，机械层仍执行。

这是 DSH「Everything is a Plugin」相对 Cursor skill 的唯一不可翻译点。Skill 是塞进模型的说明书：模型不读，就不跑。

其余都可以搬，而且本来就该搬：

- 账本文件（`cards.json` / `tasks.json` / `requests/*.json`）
- 状态机规则（文件在不在、字段齐不齐）
- 校验脚本（python）
- 「插件改机械字段、Agent 改语义字段」的分工

## DSH 在这个项目上踩过的坑（不要在 Cursor 再踩）

1. `harness.registerTool` 注册的工具**进不了模型函数列表**。Agent 会假装调用。正确（DSH）做法是 `apply()` 里直接 `agents.create`。Cursor 里直接用 Task / 主对话，不要再注册假工具。
2. 动态插件**随 session 消失**，每个 DSH session 都要 `cordis_define` + `cordis_run`。Cursor 没有这套工具；本仓库多份交接把「必须重注册」写成全局纪律，导致 Cursor session 一上来就空转。
3. `sandboxPolicy.workspaceRoot` 是 harness 主目录，不是会话工作区。插件里写死了本机绝对路径。
4. agentless 写工作区要 `danger-full-access`。
5. 文档写「dsc-1 运行中」，工作区没有源码。OVERALL-DESIGN / CLOSED-LOOP 按 DSH session 记忆更新，换环境即假。

## Cursor 怎么用（不要模仿 cordis）

| 你想要的 | 不要做 | 做这个 |
|---|---|---|
| 每 session 知道现在在干什么 | sessionStart hook 注入块（IDE 里 `additional_context` 经常进不了 Agent 窗口） | 跑 `work-loop-status.py`；AGENTS.md 要求开工先跑 |
| 访谈 child | `cordis` spawn + interview preset | Task 子代理，prompt 加载 `interview-methodology`，产物路径写死 |
| 改数据后校验 | 等 dsc-1 apply | `run-book-pipeline.py` |
| 路演卡聚焦 | 等注入块 | 读 `cards.json` 的 `currentFocus`，只改那一张 |
| 工单闭环 | 等 turn-stopping 推进 state | acceptance 文件都在才许 done |
| 跨 session 不丢 | 重注册插件 | 账本文件在 git 里，本来就不丢 |

**Cursor 能更好的地方：**

1. 机械层用 python，不依赖 Cordis / 绝对路径 / sandboxPolicy。
2. Skill 持久，不用每个 session 把 JS 函数体贴进 `cordis_define`。
3. 假运行无所遁形：没有 apply 偷偷写 `book-preview.json`，必须跑脚本，stdout 就是证据。
4. 子代理是一等工具，不必绕 `registerTool` 死循环。

**Cursor 做不到、也不该硬做的：** 模型没读 skill 时，仍自动改 `cards.json`。那是 DSH 注入块的能力。补偿是：开工强制跑 status；改数据强制跑 pipeline；done 只认文件。

## 插件「如何运转」的最小设计（任何 runner 都要满足）

一份 BEHAVIOR 或 skill 必须能填这张表，否则插件/步骤不存在：

| 字段 | 含义 |
|---|---|
| 触发 | 哪个事件或哪条命令 |
| 机械动作 | 不经过模型判断就会发生的事（查文件、写报告、拒收） |
| 语义动作 | 必须模型/人做的事（提问、抽事实、写文案） |
| 账本 | 唯一内容源路径 |
| 做完谓词 | 可打开的文件 + 脚本退出/consistent |
| 失败 | 不静默；不准标 done |

DATA-SOP 列了行业步骤名，但没填这张表（没命令、没做完谓词、没「插件若实现则如何触发」）。所以它解释不了运转。本工作环 skill 补的就是这张表。
