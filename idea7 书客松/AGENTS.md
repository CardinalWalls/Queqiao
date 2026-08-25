# Idea 7 — 书客松准备

当前活动线。**终交付**：在书客松（舒克松）提交一份「让人们能够在变化的条件下相爱」的可读形态作品——**由 Eazo 落地实现**。

# 本地工作空间的角色

本地（这个工作空间）的角色是**与 Eazo 合作时维护一份自己的、最新的理解文档**。

- **不**替 Eazo 维护它的产品/架构/工单文档（00/01/04/05 等）。Eazo 漂移、复杂度失控是 Eazo 的事，不是本地的修复对象。
- **不**把 Eazo 文档当作 contract 来修订或整合。本地不在 Eazo 的文档链里扮演编辑/校对角色。
- **维护自己的理解文档**（`NOTES.md`）——记的是"我当前对项目怎么理解"，与 Eazo 文档脱钩。每次会话更新我对产品/架构/漂移/待决项的理解时，改这份文档。

**为什么这样**：Eazo 在 chat 里讨论这类产品话题已经变得非常困难（噪音 / 上下文消耗 / 反复讨论成本高、文档漂移、复杂度失控）。把"我当前怎么理解这件事"留在本地一个稳定的文件里——不依赖 Eazo 的会话历史、不混在 Eazo 的文档里——是更可控的合作方式。

# 文件结构

- `AGENTS.md` —— 这份文档。工作空间的规则与边界。
- `OVERALL-DESIGN.md` —— **整体设计（第一份要读）**：这个项目有哪些部件、各干嘛、谁是谁的上下游、当前状态。**新部件先在这里有位置再创建**——停止反复发明。读它之前不要读别的。
- `READER-GUIDE-OUTPUT.md` —— **读者问题清单**：`reader-guide` skill 对每页产出的读者问题（第一眼/停留/感受/下一步）。设计/渲染任何页面前先读它；页面必须回答这些问题。
- `.agents/skills/reader-guide/SKILL.md` —— **读者引导 skill**：站在读者角度为每页产出问题清单，引导信息层级。每次设计页面都跑。
- `BOOK-DESIGN-PRINCIPLES.md` —— **书的设计原则（信息层级）**：回答"一本书怎么才算一本书"——信息层级、读者旅程、每页存在理由、三原则（克制/诚实/show-don't-tell）、检查清单。设计任何页面/任何呈现前先读它。
- `PAGES-DESIGN.md` —— **书页面设计**：每一页是什么、为什么、数据来源、Schema 映射、对齐状态。由"书预览 Agent"负责维护。
- `PITCH.md` —— **书客松路演 PPT 讲稿**。前三页已确认；P4–P9 为本次组织：我们做了什么 / 关系模型 / 侧写 / 交互（有/无消息分开）/ Eazo 展示清单 / 收尾。路演人照着讲。
- `RELATIONSHIP-MODEL.md` —— **关系模型草案**（8 维度 + ID 规则 + Zod 校验草案）。严肃建模，待审定。
- `INTERACTION-MODEL.md` —— **交互模型与状态机草案**（有消息/无消息两条路径 + 单元生命周期状态机 + Remix 数据可见性）。
- `SIDEWRITE-PLAN.md` —— **侧写 skill 与评估闭环计划**（五步 + 评估检查 + 正反例积累；负责人正在调查侧写方法，调查结论出来后回填）。
- `SAMPLE-DATA.md` —— **样例数据（MD 版，供审定）**：用真实信息（上海/杭州 vs 罗马、东八区 vs 欧洲中部时间、化名体系）填出的关系模型实例 + 缺什么清单 + 「三个计划」完整单元样例。提交 Eazo 前先审这个。
- `.agents/skills/book-preview-consistency/SKILL.md` —— **书预览一致性 skill**：保证"前端展示的每一块背后都有数据"。数据是唯一真源（`idea7-data/book-preview.json`），渲染只是视图；改数据 → 校验 → 重渲染。避免"展示有、数据没有"的漂移。修改书预览/数据前先加载它。
- `.agents/skills/idea7-work-loop/SKILL.md` —— **Cursor 工作环**（接管 DSH 插件）。做访谈/三库/书页/路演/工单时先读；开工跑 `python3 idea7-data/db/schema/work-loop-status.py`。
- `.agents/skills/book2skills/SKILL.md` —— **book2skills 入口**：要把某本书的判断框架用上、或要把一本新书蒸馏成 skill 时读它。37 本上游书的快照在 `.agents/vendor/book2skills/`，按需读一本，不要一次灌进对话。不是 idea7 的第 6 个工序。
- `NOTES.md` —— **本地自己的、由本地 agent 维护的最新理解文档**。活的文件，每次有新理解都更新。
- `CREATOR-BRIEF.md` —— **DSH Standard Mode 起草、给 Creator mode 启动用的 brief**。包含工序图（动态、不定稿）、DSH 工具用法、当前 working assumption、Dynamic feedback loop 规则。Creator mode 第一轮对话以这份为起点。
- `proposal.md` —— 设计起源（18 行草稿）。是 idea7 的起点文本，不属于 Eazo 文档链。
- `_eazo-pastes/` —— 用户从 Eazo 内部贴过来的文档。**输入素材**，归档保留供对照，不视作权威、也不当作 contract。归档后不再修订；要修订理解就在 `NOTES.md` 写"我的版本"。当前归档：
  - `00-product.md` —— 早期产品定义
  - `01-architecture.md` —— 早期技术路线
  - `04-book.md` —— 产品思想（书是什么 / 愿景 / 侧写工序 / 一夜的最小单位）
  - `05-expression.md` —— 表达方案（5 部分骨架 / 三原则 / scrollytelling 节奏 / 文字铁律）
- `_extracted/` —— Eazo 平台 starter 骨架（解压自 `one-thousand-goodnights.zip`）。**不动**。`src/**` 已被 Eazo 用来跑产品首页。

# 与 Eazo 的合作方式

- 我**不**改 Eazo 的 00/01/04/05 等文档——那是 Eazo 的领地。
- 我**不**替 Eazo 收敛或精修它的文档。Eazo 自己决定它的文档怎么演进。
- Eazo 文档里看到漂移/冲突/缺口时：**不修复、不整合**。把"我怎么理解这件事"记在 `NOTES.md`。
- 给 Eazo 的执行依据可以基于 `NOTES.md` 在对话中整理，但**那份执行文档不是本地的常驻产物**——随对话产生、随对话走。

# 硬规矩

- 活动线裁定（2026-08-22）：Idea 7 是当前主线；Idea 1–6 都是历史备选。
- **本地不做最终实现**：不写最终 React 组件、不提交可发布的 `src/**` 代码、不替 Eazo 做完整的作品实现。**中间产物允许 Demo**（小型原型 / schema 草图 / 样例数据 / 视觉 mock）——用来验证我对项目的理解、暴露 Eazo 文档的漂移、收敛范围。
- **理解必须尊重 Eazo 执行环境约束**：Eazo 是施工队、也是运行环境——单线程无 subagent / raw 素材永不整体进对话 / 大素材必须分批落盘 / 中间产物落文件且单步可重做。我在 `NOTES.md` 写理解时不能假设并行消化大素材之类的理想条件。
- **贴来素材 ≠ 权威**：用户贴来的内容归档到 `_eazo-pastes/`，不视作 contract、也不照搬。本地文档基于我的消化与思考，不是搬运。
- **NOTES.md 漂移检测**：每次更新 `NOTES.md` 时，简短对比上次版本，标注哪些条目新增 / 修改 / 废弃，避免 `NOTES.md` 自己漂移。
- 平台规范参考：若需要参照平台能力（data-el / providers / i18n / MCP / 文件大小信号等），看 `_extracted/AGENTS.md`。
- 舒克松提交形态优先：终交付要可被读懂、可被分享，可跑是手段不是目的。
- **Cursor vs DSH（2026-08-24）**：在 Cursor 里禁止 `cordis_define` / 假装插件在跑。工作环走 `idea7-work-loop`。下面 DSH 纪律只在工具列表里真有 cordis_* 时有效。
- **DSH 工具使用纪律（防死循环，2026-08-22 血泪教训）**：
  1. **动态注册的工具（`harness.registerTool`）不会进入我（模型）的函数列表**。即使 `Tool.listTools` 显示"对当前 Agent 可见"，我可能依然无法在对话里真正调用它。**绝不假装调用**——绝不用 bash echo 或任何中间动作冒充一次工具调用。
  2. **正确做法是"Plugin 在 apply 里直接执行"**：需要驱动子 Agent 时，在 Plugin 的 `apply(ctx)` 里直接 `agents.create` + `setup → mount('interview')` + `followup` + `whenIdle`，让子 Agent 自己落盘到 `idea7-data/runs/<session>/`。**不需要也不依赖"模型调用某个工具"这层。**
  3. **子 Agent 的 preset 挂载**：用 `agents.create` 的 `setup`（async）里 `agentPresets.mount(agentCtx, 'interview')`，并传 `agentOptions: { provider, model }`（来自 `agentDefaultModel.currentSelection()`）和 `meta.cwd: parent.session.header.cwd`。这三点缺一不可（否则 child 无模型 / 无 cwd / 挂错 preset）。
  4. **先查实际 API，不猜**：写任何 Plugin / 工具 / 服务调用前，先 `cordis_inspect_list` / `cordis_inspect_query` 或读部署源码（`dsh-cordis-host-runner` / `dsh-agent-loop` / `dsh-subagent` / `dsh-tool-cordis` 的 `lib`），确认真实签名和错误信息语义。连续两次同类报错 = 停止猜测，回到源码。
  5. **诚实上报**：如果某件事我没做成，直接说"没做成、卡在哪"，绝不声称成功。宁可停下问用户，不可用假动作掩盖。

# 当前思路（v3）

> v1（基于 00/01）→ v2（基于 04/05）见 `NOTES.md` 版本日志。v3 起基于 `interview-v1.md`（已归档）+ 用户口头校正。
> v3 重写了"产品层面的核心认识"、"工序节点化的工作模型"、"Creator Mode 工具映射"、"仍未定的几个问题"、"推进顺序"五节。

## 实际有什么 / 要交付什么

- **手里的实际材料**：
  - 一本书前三页的成品（封面 / 大纲 / 第一个晚上的交互模型）
  - 不全面的聊天记录（约 3–8 月）
  - `_eazo-pastes/` 下归档的 Eazo 文档：`00-product.md` `01-architecture.md` `04-book.md` `05-expression.md` `interview-v1.md`（**均不视作权威**，仅供对照）
- **要交付**：Eazo 可执行的文档。**本地不替 Eazo 做实现**。
- **执行环境在外侧**：Eazo 是同事，本地不抢它的活，只维护自己的理解并按需给执行依据。

## 产品层面的核心认识（v3 校正后）

来自 `interview-v1.md` + 用户 2026-08-22 口头校正：

- **访谈本身就是产品**——不是"先定书、再做访谈填充"
- **三层结构是预存的产品框架**：封面（化名 + 基本信息 + 情感记忆点/关系定性）→ 时间轴（从记忆点下沉到某夜）→ 今晚（具体此刻）。访谈是用来**补充数据、组织数据**进这个框架的——**不是访谈长出结构**
- **访谈模式是灵活的**：可以是基于明确时空延伸的访谈，也可以是开放式的访谈。**不是硬结构的两条路径**（v2 / interview-v1 里把它读成"路径 A / 路径 B"的硬切是错的）
- **两个人来回交换是产品核心**：她的回应位是**每单元的具体设计选择**，不是默认压制
- **隐私是机制**：执行时强制 per-item 隐私等级（open / alias / mask / redact），不是写在那里等人遵守的规则
- **情感在呈现里**：剪裁 / 布局 / 色彩 / 时间空间本身承载情感——**结论由呈现承担**

## 工序节点化的工作模型

每道工序 = 一个明确的输入 → 输出节点：

- **输入**：从明确指定的素材库取（不临时编、原始素材不进对话）
- **输出**：落到明确路径的产物，便于重读、重跑、被下一道工序引用
- **可重跑**：换数据或换规则时，能从节点中间任意位置接续
- **每步留痕**：跑出来什么、哪里不对、规则要不要改——这些是案例，沉淀下来

每道工序的"规则"本身是**可改的对象**，不是定稿。改了 = 改文件 = 留痕 = 后续能看到的历史。这是用 Creator Mode 的原因——DSH 这边承载"工序可演化、可积累"的能力。

## 两道分开的工序（2026-08-22 确立）

**访谈工序**与**解释设计工序**是两件不同的事，分开跑，不混：

### 1. 访谈工序（采集与积累）
- 负责人：`interview` preset 的访谈 Agent（封闭子 Agent，由 Host Plugin 在 `apply` 里直接驱动）。
- 职责：把用户提供的素材和校正转成**可追溯的关系数据**；基于已有材料自然追问。
- 落盘：每轮写 `idea7-data/runs/<childSessionId>/turn-N.json` + `data-case.json` + `method-case.md`（数据与方法分离）。
- **不做**：解释设计、侧写、封面文案、Eazo 实现。

### 2. 解释设计工序（把素材组织成"对这段关系的解释"）
- 负责人：独立工序（可由当前对话 / Creator 起草，但**必须经项目负责人审定**）。
- 输入：从 `idea7-data/runs/` 取素材。
- 职责：把素材组织成解释——例如"三个计划 = 分别时刻的记忆 + 对这段关系的解释（托付与期待）；今晚在做的事是对它的回应；呈现方式是问她'你觉得这是不是回应'"。
- 落盘：`idea7-data/explanations/<单元>-vN.md`，标注 `draft` / `approved`。
- **不做**：代替访谈、擅自当成品。

**界线**：访谈只保证数据足够；解释设计负责意义。访谈 Agent 不写解释，解释工序不冒充访谈。第一个样本：`idea7-data/explanations/三个计划-v1.md`（draft，待审定）。

## DSH Creator Mode 的工具映射

| 需求 | DSH 对应物 | 实际位置 |
|---|---|---|
| 工序规则的当前活版本 | 一个**用户级 agent preset**（承担 idea7 全部访谈 / 内容组织工作） | `${DSH_HOME}/.agent-presets/interview/agent.cordis.yml`（本机为 `~/.minke/harness/.agent-presets/interview/`；从 shipped `standard` preset fork；改这个文件，下次 session 自动拿新版。**以 `agentPresets.list()` 返回的实际路径为准**） |
| 访谈方法的当前活版本 | preset 自带的 `skills/interview-method/SKILL.md` | `${DSH_HOME}/.agent-presets/interview/skills/interview-method/SKILL.md`，按需 `skill` tool 加载 |
| **隐私作为机制（per-item 强制）** | preset 注册的**动态 Cordis Plugin**（不是 skill——必须是执行的工具） | 通过 preset 的 `tool-cordis` 注册的 Plugin，每次访谈输出前自动按 4 档（open / alias / mask / redact）强制处理 |
| 访谈案例积累 | 工作空间文件 | `idea7-data/interview-log/<period>/<session>.md`（schema 不预设，按真实访谈演进） |
| 素材存储（raw / 中间产物） | 工作空间文件 | `idea7-data/raw/` / `idea7-data/processed/` |
| 终交付（给 Eazo 的执行依据） | 普通对话整理出的临时文档 | **不是常驻产物**——随对话产生随对话走 |

## 仍未定的几个问题

明确写出来"还不懂"，不假装懂：

- **`interview` preset 的具体内容**：到底装什么 persona / 哪个 skill / 注册哪个 privacy plugin——还没动手做，需要第一份真实访谈跑过后再决定
- **隐私机制的具体形态**：per-item 4 档如何强制——是 pre-step 拦截（每个输出前自动走隐私化）还是别的接入点？还没定
- **interview-log 的 schema**：每次访谈 log 下来什么——问题 / 回答 / 提炼 / 被拒 / 修正——的具体格式未确定，需要跑几份真实访谈后再收敛
- **「她的回应位」的具体设计**：每单元怎么决定要不要留回应位、怎么留——是单元级别的具体设计选择，不是默认规则

# 推进顺序

1. **第一步（已完成 2026-08-22）**：归档 `interview-v1.md` 到 `_eazo-pastes/`，文件头加归档说明
2. **第二步（已完成 2026-08-22）**：更新 `AGENTS.md` v3 + `NOTES.md` v3 反映校正后认识
3. **第三步（待做）**：用真实访谈跑一遍——按 v3 认识操作一次访谈，把过程 log 到 `idea7-data/interview-log/v1.md`，看哪里规则还不够清楚
4. **第四步（待做）**：基于第三步的真实案例，决定 `interview` preset 的具体内容（是否需要 fork cordis、persona 写什么、装哪个 skill、注册哪个 privacy plugin）