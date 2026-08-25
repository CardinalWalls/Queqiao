# 这里是什么

这个项目已经结束黑客松阶段。当前活动线是 `idea7 书客松/`：为舒克松（书客松）准备路演交付——**《1001 个晚安》**，一本用 Eazo 以"写 APP"方式做的可发布互动书。`idea6 鹊桥agent让异国恋可以说晚安/`、`idea5 鹊桥协议/`、`idea1–4` 都停在历史备选，不再当主线。

# 找东西

- 做 Idea 7 时先读 `idea7 书客松/AGENTS.md`，再读 `idea7 书客松/PITCH.md`（PPT 讲稿）与 `idea7 书客松/proposal.md`。
- **想知道"整套系统在跑什么、怎么跑、怎么审"**：读 `idea7 书客松/RUNBOOK.md`（自然语言说明书，唯一入口）。
- **Cursor 上跑 Idea 7 工作（访谈 / 三库 / 书页 / 路演卡 / 工单）**：加载 skill `idea7-work-loop`，开工先跑 `python3 idea7-data/db/schema/work-loop-status.py`。不要 `cordis_define`。
- **交付定义**：见 `idea7 书客松/PITCH.md`（路演讲稿）、`RELATIONSHIP-MODEL.md`（关系模型）、`INTERACTION-MODEL.md`（交互模型+状态机）、`SIDEWRITE-PLAN.md`（侧写评估闭环）。本地交付 = 一份完整文档交给 Eazo 一次成书。
- Idea 7 当前可执行形态：`idea7 书客松/one-thousand-goodnights.zip` 解压后的 Eazo starter 骨架（`idea7 书客松/_extracted/`）。`README.md` 和 `AGENTS.md` 是 Eazo 平台自身的代码生成规范，与 idea7 的产品设计无关——只作平台能力参考。`src/**` 的 demo 代码信息层级没理清，不当最终形态。
- Idea 7 的设计输入目前只有 `idea7 书客松/proposal.md`（18 行草稿）+ 项目负责人口头校正（2026-08-22，权威）。正式 plan 已整理为 PITCH / RELATIONSHIP-MODEL / INTERACTION-MODEL / SIDEWRITE-PLAN。
- 只有追溯基线/验收时才读 `idea6 鹊桥agent让异国恋可以说晚安/`（活动线收尾于 M0 PASS 2026-08-19，M1 待定）。
- 只有追溯协议探索时才读 `idea5 鹊桥协议/`。
- Idea 1–4 都不是当前方案。
- 比赛期 OpenSpec 在仓库根 `openspec/changes/archive/`，不能当产品规格。

# 能跑的东西

- Idea 7 的 Eazo starter：在 `idea7 书客松/_extracted/` 下 `bun install && bun dev`，跑在 `http://localhost:3000`。注意：跑通不等于 idea7 的产品形态被认可，demo 代码待重写。
- Idea 6 的 OpenSpec：在 `idea6 鹊桥agent让异国恋可以说晚安/` 下跑 `openspec list --json`（仅追溯）。
- Idea 6 产品：`idea6 鹊桥agent让异国恋可以说晚安/` 下 `pnpm bootstrap` / `pnpm start`，打开 `http://127.0.0.1:8787/`（仅追溯）。

# 路演证据机制（2026-08-23 确立，跨 session 持久）

- **大纲与进度由沟通插件 pitch-comm v10（焦点讨论卡）维护**，不是分散文档：源码 `idea7 书客松/plugins/pitch-comm.cordis.js`（当前运行版 v10），行为契约 `plugins/pitch-comm-BEHAVIOR.md`，状态存储 `idea7-data/pitch/cards.json`（机器）+ `discussion.md`（人读状态文档）+ `progress.json`（大纲证据轴）`communication.md`（沟通日志）。
- **v10 机制 = 每页一张讨论卡**：PPT 每一页（PITCH.md P1–P9）一张卡，插件强制单点聚焦、负责人原话落卡（statements 只增不减）、标准逐行讨论、内容+证据齐了才流转（discussing→draft→pending_review→done），done 后写进 PITCH.md 对应节并切下一张卡。
- **Cursor session**：不注册 Cordis 插件（本环境没有 `cordis_define` / `cordis_run`）。工作环由 skill `idea7-work-loop` 接管：账本文件仍是 `cards.json` / `tasks.json` / `interview/requests/`；机械层用 python 脚本。
- **DSH session**（仅当工具列表里真有 cordis_* 时）：按 `pitch-comm-BEHAVIOR.md` 把 `pitch-comm.cordis.js` 函数体 `cordis_define` + `cordis_run`。动态插件随 DSH session 消失，与 Cursor 无关。
- **原始数据与侧写数据分开存**；书页/PPT 只允许侧写后数据（"罗马"是侧写化名，"西班牙 7h"作废不认，P1 卡 openQuestions 待负责人拍板）；Eazo 只是 View，只渲染。
- **PPT 制作系统（位置与纪律，2026-08-23 确立）**：
  - **文档系统（唯一内容源）**：`idea7-data/ppt/ppt-pages.json`（10 页六问字段：title/core/content/evidence/state）。**改内容 = 改这份文档，不手改 HTML。**
  - **渲染器**：`idea7 书客松/ppt-scripts/render-ppt.py`（HTML 只从 ppt-pages.json 渲染 → `idea7 书客松/ppt-build/1001-goodnights-8min.html`）。
  - **设计系统（唯一排版权威）**：`idea7 书客松/ppt-scripts/PPT-DESIGN-SYSTEM.md`（每页开工前五项设计合同：观众任务/页面类型/唯一核心判断/主视觉/内容预算；色板/字体/边距/禁卡片堆叠禁阴影）。
  - **把关插件**：`ppt-qa`（动态插件，跨 session 需重注册；源码契约 `idea7 书客松/ppt-scripts/ppt-qa-BEHAVIOR.md`）——每轮检查六问字段/状态/侧写合规/无旧PPT冒充/设计系统；报告 `idea7-data/ppt/qa-report.json`。
  - **流程**：改 ppt-pages.json → `python3 idea7 书客松/ppt-scripts/render-ppt.py` → 重渲染 → ppt-qa 校验 consistent: True 才算过。任何 session 不得绕过文档系统直接手改 HTML。
- 证据机器校验：`python3 "idea7 书客松/evidence/scripts/validate-evidence.py"` → `idea7-data/pitch/evidence-report.json`（与 dsc-1 报告同模式）。

# 硬规矩

- 当前主线是 Idea 7（书客松准备）；Idea 1–6 都停在历史备选。（出处：用户 2026-08-22 裁定「idea7就是主线」）
- Idea 7 的 zip 是 Eazo 平台官方 starter 骨架，不是 idea7 的产品设计；产品设计以 `proposal.md` 为唯一输入。
- Idea 7 解压产物中的 demo 代码信息层级没理清，不当最终形态；正式 plan 落地之前不基于 demo 做产品决策。
- 不继续实现、修补或扩写 Idea 1–6；它们只保留为可追溯历史。
- 常驻说明保持短小，只记录已确认边界。

# 输出纪律（全局，2026-08-24 确立）

- 给出链接（URL、文件路径等任何可点开内容）时，链接行尾不得紧跟任何括号、句号或其它字符——链接之后必须留空/换行，否则无法点开。（出处：用户 2026-08-24 原话）
- **交付文档必须打开，禁止只给路径**（2026-08-25 确立）：交付任何文档/文件时，必须同时让负责人直接看到内容——在 IDE 里打开该文件（open_resource），或在回复里贴出内容。只给一个路径让他自己找 = 违规。（出处：用户 2026-08-25 原话"禁止这种只给一个文档而不打开的行为，我根本看不到里面的内容"）
- **链接不是交付，必须打开或贴出内容**（2026-08-25 确立）：给出链接（URL/路径）时，必须同时做到至少一项：①直接打开该文件（open_resource / `open` 命令）；②在回复里贴出内容本身。只给链接不打开 = 无效交付，负责人找不到文件。（出处：用户 2026-08-25 原话"你这种给出一个链接也不打开的方式是毫无意义的，我根本就找不到这些文件"）
- **todo 必须落在负责人可见的地方**（2026-08-25 确立）：todo 不只注册在会话内的 todo 列表（负责人看不到），必须同时落在仓库里的可见文件（如 PROBLEMS.md 的 Todo 登记节），文件为准。（出处：用户 2026-08-25 原话"todo 注册在哪里？我并不能看到呀"）
- **向负责人报告 = 直接给 git + 可打开的产物，不写长篇文字报告**（2026-08-24 确立）：汇报时给 commit / `git show` / `git diff`，加上实际产物（预览 URL、文件路径）让负责人自己点开看；**文字描述必须与实际产物一致**（"文字报告有错"教训：报告与产物脱节 = 错误报告）；已审定的结果必须已进产物（HTML/数据），不能只写在报告里。（出处：用户 2026-08-24 原话"你应该直接给我 GIT 没有报告"、"这个 HTML 是没有更新的，刚才我们审查的那结果你都没有用起来"）
- **预演先行（2026-08-24 确立）**：页面推进**不等待负责人填数据**——直接用现有 truth/侧写后数据产出**预演/预览 mock**（缺口标注"待你输入"，不假装完成），给负责人看可点开的预览再讨论；讨论效率优先。（出处：用户 2026-08-24 原话"你不需要我等填数据，你就应该给我一个预演，一个预览了"）
- **Schema 工作流（2026-08-24 确立，以后都这样）**：所有页面/内容一律走"**规格 Schema → 内容 → 程序检验 → 从数据渲染预览**"——规格进 `idea7-data/db/schema/book-spec.json`（每字段 类型/必填/含义），内容进 `idea7-data/pages-content.json`（value+source），`validate-book-spec.py` 程序检验（必填非空/source/类型/跨页机制如往来目录），`render-book-overview.py` 从同一数据渲染预览。**禁止**：prose/bullet 页面清单、手写 HTML 预览、脱离 Schema 讨论页面。（出处：用户 2026-08-24 原话"规格和内容应该是一个 Schema……每个字段都是有含义的，语义化的……它也没有办法经过程序检验"、"这个东西要成为机制哈，以后都要这样"）

# 文件操作纪律（全局，2026-08-22 确立）

1. **禁止 `rm`、禁止硬删除**。任何要移除的内容必须**软删除 / 归档**：移到 `archive/` 或 `_eazo-pastes/` 等归档区，或标记为 `deprecated` / `archived`，保留原文可追溯。绝不直接删除文件或内容。
2. **禁止直接 rewrite（覆盖写）**。修改现有文件时：
   - 优先 `edit`（局部替换，保留其余内容）；
   - 必须整文件替换时，先归档旧版本（备份到 `archive/` 或保留 git 历史），再写新版本；
   - 绝不无备份地覆盖一个已存在文件。
3. **所有东西都在 Git 管理之下**。工作空间内的文档、数据、配置、产物，一律纳入 Git；每次变更可追溯（`git status` / `git diff` / `git log`）。不在 Git 之外散落无法追溯的文件。
4. 违规操作（rm / 硬删 / 无备份 rewrite）即使"看起来更快"，也一律禁止——可追溯性优先于速度。