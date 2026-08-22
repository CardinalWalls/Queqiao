# SKILLS & AGENTS INVENTORY — `haowjy/creative-writing-skills` @ `fd7a3ad` (v0.5.9)

> 抓取时间 2026-08-22。每行一句话用途 + Idea 7 决策标签。完整决策矩阵见 `../INTEGRATION-MAP.md`。

---

## 上游 Skills（24 项，`cw/skills/` 分布 = Claude.ai / plugin 通用形态）

> `skills/` 源分布 = 11 项（Mars/Meridian 专用），与 `cw/skills/` 24 项有 13 项的差集——`cw/skills/` 是面向无 Meridian 环境的扩展版，多出 `llm-writing` / `shared-dao` / `information-hierarchy` / `kb-management` / `structured-artifact` / `reflect` / `grill-with-docs` / `md-validation` / `qi-layer` / `zoom-out` / `intent-modeling` / `knowledge-layers` / `project-setup`。Idea 7 借鉴时优先看 `cw/skills/` 24 项（方法论更全）。

| # | Skill | 一句话用途 | Idea 7 决策 |
|---|---|---|---|
| 1 | `creative-writing-craft` | 通用 craft references：prose / scenes / style / voice / genre 技法 | **Skip** — Idea 7 不写虚构散文 |
| 2 | `creative-writing-modes` | 笔在纸上的五种模式：fresh draft / revision / bridge / alternate take / line polish | **Adapt** → 映射 Idea 7 单元生命周期"五态"副状态 |
| 3 | `creative-writing-muse` | 单 agent 协调者（muse 模式），为 skills-only 环境设计 | **Skip** — Idea 7 已有 WORKFLOW.md 协调 |
| 4 | `creative-research` | 世界观 / 背景 / 设定研究 | **Skip** — Idea 7 是真实关系，非虚构世界 |
| 5 | `writing-principles` | Reader reward channels + AI failure modes + 虚构品味纪律 | **Adapt** → 整合进 BOOK-DESIGN-PRINCIPLES.md §三原则 后"上游参照"段 |
| 6 | `writing-staffing` | Agent composition for writing workflows | **Adapt** → 写进 WORKFLOW.md §3.3-3.4 |
| 7 | `story-memory` | 上下文 + 事实提取 + reference writing + artifact layout + 持久 issue 跟踪 | **Adapt** → 方法论整合进 data-store；不引入自动 fact extraction |
| 8 | `story-planning` | 方向 / brainstorm / outline / story architecture | **Adapt** → 映射 Idea 7 timeline/calendar/unit 三层粒度 |
| 9 | `story-review` | 七档评审：editorial / developmental / line / copyedit / proofreading / craft critique / reader-signal | **Adopt** → 落 `.agents/skills/sidewrite-review/SKILL.md` |
| 10 | `reader-sim` | skill-only 首次读者模拟（指定 persona） | **Adapt** → 整合进 reader-guide §Workflow |
| 11 | `character-sim` | skill-only 角色对话（声音 / 关系测试） | **Skip** — Idea 7 用真实数据，不模拟虚构角色 |
| 12 | `llm-writing` | 有意语言纪律：拦截非刻意的 LLM 默认；保留刻意的留白 / 省略 / 重复 / 节奏 | **Adopt** → 落 `.agents/skills/llm-writing/SKILL.md` |
| 13 | `shared-dao` | 共享词典：canonical 故事术语 / aliases / 歧义消解 | **Adapt** → 写进 `DATA-STORE.md` §主体识别（**v2 调整**：不必单独成 skill，是约定不是工作流） |
| 14 | `information-hierarchy` | 信息层级方法 | **Adapt** → 融进 `reader-guide` + `BOOK-DESIGN-PRINCIPLES.md`（**v2 调整**：不必单独成 skill，是方法不是工作流） |
| 15 | `kb-management` | 知识库目录结构管理 | **Adapt** → 概念借鉴（Idea 7 三库已成型） |
| 16 | `structured-artifact` | 结构化产物（事实-方法分离模式） | **Adapt** → 写进 idea7-data/runs/README.md |
| 17 | `reflect` | 反思 / 复盘 | **Adapt** → 写进 OWNER-FEEDBACK-LOG.md 反馈分类 |
| 18 | `grill-with-docs` | 对照文档 grill（苏格拉底式反诘） | **Skip** — 与 Idea 7 当前阶段不相关 |
| 19 | `md-validation` | Markdown 验证 | **Skip** — Idea 7 文档不需此 skill |
| 20 | `qi-layer` | "气层"——氛围 / 情绪 / 质地层 | **Skip** — 暂不引入；未来如 Idea 7 进入情感表达细化可回头看 |
| 21 | `zoom-out` | 拉远视角 | **Skip** — 与 Idea 7 当前阶段不相关 |
| 22 | `intent-modeling` | 意图建模 | **Skip** — 与 Idea 7 当前阶段不相关 |
| 23 | `knowledge-layers` | 知识分层 | **Skip** — Idea 7 三库 = 知识层；不重复 |
| 24 | `project-setup` | 一次性 setup：创建 CLAUDE.md + kb 结构 | **Skip** — Idea 7 已建立结构 |

---

## 上游 Agents（12 项 = 11 + 1 author-variant）

| # | Agent | 一句话用途 | Idea 7 决策 |
|---|---|---|---|
| 1 | `muse` | 作者侧创意合伙人（plan → production handoff 全程） | **Skip** — Idea 7 已有 WORKFLOW.md 协调 |
| 2 | `writer` | 生产散文（drafts / revisions / bridges / alts / polish） | **Skip** — Idea 7 book-writing skill 更严格；本地不写最终散文 |
| 3 | `critic` | 深度对抗式评审，一次一个 focus area | **方法论借鉴** → 化为 `sidewrite-review` skill 的 focused criticism 子流程 |
| 4 | `editor` | 全局书本编辑 pass：structure / voice / line / copy / proof 五优先级 | **方法论借鉴** → 化为 `sidewrite-review` 的 composite review 流程 |
| 5 | `reader-sim` | 体验型读者反馈，moment by moment | **方法论借鉴** → 整合进 reader-guide §reader stay 段 |
| 6 | `character-sim` | 角色扮演对话（声音 / 关系测试） | **Skip** — 真实数据 vs 虚构角色冲突 |
| 7 | `character-sim.author-variant` | character-sim 的 author 视角变体 | **Skip** — 同上 |
| 8 | `continuity-checker` | 对照 canon 检查跨内容矛盾 | **方法论借鉴 → 化为 Cordis plugin** → `cont-check` plugin |
| 9 | `brainstormer` | 创意选项生成（限定问题 / 角度） | **方法论借鉴** → 写进 WE-DYNAMIC-WORKFLOW.md §P2 动线候选生成 |
| 10 | `outliner` | 排序方向为 arc / chapter / beat 层级大纲 | **方法论借鉴** → 对应 idea7-data/db/graph/ 的 periods → units |
| 11 | `style-creator` | 分析散文样本 → 生成项目风格参考文件 | **Skip** — Idea 7 不发明风格 |
| 12 | `web-researcher` | 网络研究 helper | **Skip** — 不需要 |

> 上游无独立 `kb-lead` agent；kb 导出由 `story-memory` skill 触发 muse → kb-lead 路径（kb-lead 来自上游依赖 `meridian-base`，非本仓库自带）。

---

## 决策分布

| 决策 | skills | agents | 合计 |
|---|---|---|---|
| **Adopt（落 Idea 7 独立 skill）** | **2**（`sidewrite-review` + `llm-writing`，v2 缩减） | 0 | **2** |
| **Adapt（整合进现有 Idea 7 文档 / 文档章节）** | **10**（v2 扩展：含 runs/README、DATA-STORE 主体识别、reader-guide 信息层级、INTERACTION-MODEL 五态、WE-DYNAMIC brainstorm+outliner、OWNER-FEEDBACK 分类、book-preview-consistency 引用等） | **5**（方法论借鉴：critic / editor / reader-sim / brainstormer / outliner） | **15** |
| 方法论 → Cordis plugin | 0 | 1（continuity-checker → `cont-check`；新增 `crit-loop` 综合 critic+editor） | 1-2 |
| Skip（不引入） | 12 | 6 | **18** |

**v2 关键**：Phase 1 由 4 个 Adopt skill 减为 **2 个**（避免 skill 膨胀）；Phase 2 由 3 处 Adapt 扩展为 **6 处 Adapt**。

完整决策矩阵见 `../INTEGRATION-MAP.md`（v2 权威）。

---

## 与 Idea 7 现有 skill 的对应

| 上游 skill | Idea 7 现有 skill | 关系 |
|---|---|---|
| `story-memory` | `data-store` | 上游方法论来源；Idea 7 三库更具体 |
| `story-review` | （无；`SIDEWRITE-PLAN.md` 是计划，不是 skill） | **补缺**：落 `.agents/skills/sidewrite-review/SKILL.md` |
| `writing-principles` | `BOOK-DESIGN-PRINCIPLES.md`（不是 skill） | 整合进现有文档 |
| `reader-sim` | `reader-guide`（更针对页面） | 上游补细化为"moment-by-moment"模式 |
| `llm-writing` | `book-writing`（部分覆盖：R1–R6） | 补缺：拦截 LLM 默认 + 隐私等级纪律 |
| `shared-dao` | `RELATIONSHIP-MODEL.md` ID 体系 + 化名（部分覆盖） | 补缺：化为 skill，明确歧义消解流程 |
| `information-hierarchy` | `BOOK-DESIGN-PRINCIPLES.md` §三原则（部分覆盖） | 补缺：单独成 skill，配合 reader-guide |
| `writing-staffing` | `WORKFLOW.md` §3（不是 skill） | 写进现有文档 |
| `structured-artifact` | `data-case.json` + `method-case.md`（隐含；无 README） | 补缺：写 `idea7-data/runs/README.md` |
| `reflect` | `OWNER-FEEDBACK-LOG.md`（隐含；无 skill） | 写进现有文档 |

---

## 备注

- 上游 `skills/` 源 = 11 项，`cw/skills/` 通用 = 24 项。Idea 7 借鉴时**统一看 24 项版本**（更全），不区分源。
- 上游 AGENTS.md 强调："skills 是 self-contained，无 cross-skill dependencies"——Idea 7 借鉴时也保持单 skill 自包含。
- 上游 mars.toml 中 `[package]` 字段管 version（v0.5.9）；本地不依赖上游版本管理，commit SHA 锁定即可。
- 上游项目结构（CLAUDE.md + story/ + work/ + kb/）— Idea 7 **不**照搬；Idea 7 的结构 = `proposal.md` + `AGENTS.md` + 设计文档 + `idea7-data/`（blob/tabular/graph + runs/ + pages/ + cases/）。
