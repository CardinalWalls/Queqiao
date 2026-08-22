# INTEGRATION-MAP — 把 `haowjy/creative-writing-skills` 借鉴进 Idea 7

> 上游来源：<https://github.com/haowjy/creative-writing-skills> @ `fd7a3ad`（v0.5.9，2026-08-08）  
> 镜像：`./_extracted-haowjy-skills/`（只读）  
> 上游清单：`./_extracted-haowjy-skills/SKILLS-INVENTORY.md`  
> 计划开始：2026-08-22  
> 计划 owner：本地 standard agent + 项目负责人审定  
> 计划形态：**借鉴方法 + Idea 7 化**——不 wholesale import；不引入与 Idea 7 硬规矩冲突的 agent（muse / character-sim / web-researcher / style-creator / writer）

---

## 版本日志

| 版本 | 日期 | 改动 |
|---|---|---|
| v1 | 2026-08-22 | 初版。Phase 0 落地后建表。按上游目录正向映射，机械。 |
| **v2** | **2026-08-22** | **反向盘点（owner 反馈触发）**：从 Idea 7 当前真实缺口出发，重新决定采纳/适配形式。**缩减**：Phase 1 由 4 个 Adopt skill 减为 2 个（`information-hierarchy` / `shared-dao` 改为 Adapt 进现有文档，避免 skill 膨胀）；Phase 2 由"3 处 Adapt"扩展为"6 处 Adapt"（覆盖 runs/README、DATA-STORE 主体识别、reader-guide 信息层级、INTERACTION-MODEL 五态、WE-DYNAMIC brainstorm+outliner、OWNER-FEEDBACK 分类）。v1 决策矩阵保留作历史记录；v2 是当前权威。 |

---

## 0. Idea 7 硬规矩（借鉴时必须遵守）

来源：`AGENTS.md` / `idea7 书客松/AGENTS.md` v3

1. **Idea 7 是当前主线**；Idea 1–6 是历史备选。借鉴不破坏主线。
2. **本地不做最终实现**——不写最终 React 组件、不替 Eazo 做完整实现。中间产物允许 demo。
3. **数据 → 方法 → 审查 → 案例**——book-writing skill 的硬纪律。每条借鉴都不发明风格 / 不凭空写文案。
4. **访谈 ≠ 解释**——访谈只采集数据；解释设计是独立工序。本借鉴不混。
5. **隐私是机制**——per-item 4 档（open / alias / mask / redact）必须强制。
6. **文件操作纪律**——无 rm；无备份不 rewrite；全在 git；归档优先于删除。
7. **DSH 工具纪律**——Plugin 在 apply 里直接执行；不假装调用动态注册的工具；写 Plugin 前先查实际 API。

---

## 1. Skills 决策矩阵（上游 24 项）

| # | 上游 skill | Idea 7 落点 | 决策 | 理由（Idea 7 化 + 不冲突的硬规矩） |
|---|---|---|---|---|
| 1 | `creative-writing-craft` | — | **Skip** | Idea 7 不写虚构散文，craft references 不适用 |
| 2 | `creative-writing-modes` | `INTERACTION-MODEL.md` 加 §"五态" | **Adapt** | "draft / revision / bridge / alternate take / line polish"映射成 Idea 7 单元生命周期副状态 |
| 3 | `creative-writing-muse` | — | **Skip** | Idea 7 已有 WORKFLOW.md 当 coordinator；冲突 |
| 4 | `creative-research` | — | **Skip** | Idea 7 是真实关系，不需研究虚构世界观 |
| 5 | `writing-principles` | `BOOK-DESIGN-PRINCIPLES.md` §"上游参照"段 | **Adapt** | reader reward channels / AI failure modes 借鉴；不复制全文，只标注对照 |
| 6 | `writing-staffing` | `WORKFLOW.md` §3.3-3.4 | **Adapt** | agent composition 借鉴；保留 Idea 7 自己的命名（interview driver / dsc-1 / bkl-7） |
| 7 | `story-memory` | `data-store` skill + `idea7-data/runs/README.md` | **Adapt** | 方法论借鉴（fact extraction → 三库字段化；artifact layout → runs/ 子目录规范）；不引入自动 fact extraction（Idea 7 手动提取更稳） |
| 8 | `story-planning` | `WE-DYNAMIC-WORKFLOW.md` §4 + `INTERACTION-MODEL.md` 引用 | **Adapt** | arc / chapter / beat → timeline period / unit / beat 三层粒度 |
| 9 | `story-review` | **新** `.agents/skills/sidewrite-review/SKILL.md` | **Adopt** | **最关键缺口**：补 SIDEWRITE-PLAN.md 评估闭环的 skill 形态；七档评审（editorial / developmental / line / copyedit / proofing / craft / reader-signal）落 Idea 7 化版本 |
| 10 | `reader-sim` | `reader-guide` §Workflow | **Adapt** | moment-by-moment reader reaction 作为可选细化模式 |
| 11 | `character-sim` | — | **Skip** | 真实数据 vs 虚构角色；冲突 |
| 12 | `llm-writing` | **新** `.agents/skills/llm-writing/SKILL.md` | **Adopt** | 拦截 LLM 默认；与 Idea 7 的 level discipline + 隐私 4 档互补 |
| 13 | `shared-dao` | `DATA-STORE.md` §"主体识别 + 别名约定"段 | **Adapt** | **v2 调整**：别名 + 歧义消解是约定不是工作流，**写进 DATA-STORE.md 一段**即可，不必单独成 skill；引用 `RELATIONSHIP-MODEL.md` / `SAMPLE-DATA.md` |
| 14 | `information-hierarchy` | `reader-guide` §Workflow 末段 + `BOOK-DESIGN-PRINCIPLES.md` | **Adapt** | **v2 调整**：信息层级是方法不是工作流，**融进 reader-guide §"层级检查"段** + BOOK-DESIGN-PRINCIPLES.md §三原则 即可，避免 skill 膨胀 |
| 15 | `kb-management` | （不新增 skill） | **Adapt** | Idea 7 三库 = kb 角色，已成型；概念借鉴不引入工具 |
| 16 | `structured-artifact` | **新** `idea7-data/runs/README.md` | **Adapt** | 数据-方法分离模式（data-case.json + method-case.md）规范化为 README |
| 17 | `reflect` | `OWNER-FEEDBACK-LOG.md` §"反馈类型分类" | **Adapt** | 反思模式借鉴；写进现有文档 |
| 18 | `grill-with-docs` | — | **Skip** | 当前阶段不相关 |
| 19 | `md-validation` | — | **Skip** | 当前阶段不相关 |
| 20 | `qi-layer` | — | **Skip** | 当前阶段不相关；未来情感表达细化可回看 |
| 21 | `zoom-out` | — | **Skip** | 当前阶段不相关 |
| 22 | `intent-modeling` | — | **Skip** | 当前阶段不相关 |
| 23 | `knowledge-layers` | — | **Skip** | Idea 7 三库 = 知识层；不重复 |
| 24 | `project-setup` | — | **Skip** | Idea 7 已建立结构 |

---

## 1.5 · 反向盘点（v2 owner 反馈触发）

v1 是"上游有什么 → 怎么对 Idea 7"——**正向机械映射**，导致计划里要单独落 4 个 Adopt skill，其中 2 个（`information-hierarchy` / `shared-dao`）本质上是"方法 / 约定"而不是"工作流"，没必要单独成 skill。

v2 改为**反向盘点**："Idea 7 当前**真实缺口** → 上游哪条方法论能补 → 借鉴形式（Adopt / Adapt / 方法论 / Skip）"。

| Idea 7 当前缺口 | 在哪里 | 上游对应 | 借鉴形式 |
|---|---|---|---|
| 侧写评估闭环无 skill | `SIDEWRITE-PLAN.md` §评估检查（待回填） | `story-review` 七档 + `critic` + `editor` | **Adopt** `sidewrite-review` skill |
| level + 隐私 4 档的"反 LLM 默认"未成 skill | `book-writing` R1-R6 + `DATA-STORE` | `llm-writing` 拦截非刻意默认 | **Adopt** `llm-writing` skill |
| runs/ 子目录命名不一致 | `idea7-data/runs/` | `structured-artifact` 数据-方法分离 | **Adapt** 写 `idea7-data/runs/README.md` |
| 化名 + ID 规则散落 | `DATA-STORE` / `RELATIONSHIP-MODEL` | `shared-dao` 别名 + 歧义消解 | **Adapt** 写进 `DATA-STORE.md` §主体识别 |
| 信息层级方法缺 | `reader-guide` + `BOOK-DESIGN-PRINCIPLES` | `information-hierarchy` | **Adapt** 融进 `reader-guide` + BOOK-DESIGN-PRINCIPLES |
| 解释设计无方法 | `idea7-data/explanations/` | `creative-writing-modes` 五态 | **Adapt** 写进 `INTERACTION-MODEL.md` §五态副状态 |
| brainstorm / outline 流程不规范 | `WE-DYNAMIC-WORKFLOW.md` §3-4 | `brainstormer` + `outliner` | **方法论借鉴** 写进 `WE-DYNAMIC-WORKFLOW.md` |
| 跨内容事实连续性无检查 | dsc-1 投影一致性 vs 事实一致性分离 | `continuity-checker` | **方法论→plugin** 落 `cont-check` |
| reader moment-by-moment 缺 | `reader-guide`（偏整体） | `reader-sim` | **方法论** 加进 `reader-guide` §Workflow 末段 |
| feedback 分类无规范化 | `OWNER-FEEDBACK-LOG.md` | `reflect` | **Adapt** 写进 `OWNER-FEEDBACK-LOG.md` 顶部 |

**v2 关键调整**：
- Phase 1 由 4 个 Adopt skill 减为 **2 个**（只 `sidewrite-review` + `llm-writing` 是真工作流）
- Phase 2 由 3 处 Adapt 扩展为 **6 处 Adapt**（覆盖上表 6 个 Adapt 行）
- Skill 数量净增 = 2（v1 是 4，v2 是 2），prompt context 增量更小

---

## 2. Agents 决策矩阵（上游 12 项）

| # | 上游 agent | Idea 7 落点 | 决策 | 理由 |
|---|---|---|---|---|
| 1 | `muse` | — | **Skip** | 冲突：Idea 7 已有 WORKFLOW.md 协调 |
| 2 | `writer` | — | **Skip** | 冲突：book-writing skill 更严格；本地不写最终散文 |
| 3 | `critic` | `.agents/skills/sidewrite-review/SKILL.md` §"focused criticism" | **方法论借鉴** | "deep adversarial critique, one focus area at a time"→ 化为子流程 |
| 4 | `editor` | `.agents/skills/sidewrite-review/SKILL.md` §"composite review" | **方法论借鉴** | "structure / voice / line / copy / proofing priority"→ 化为子流程，对应 OWNER-FEEDBACK-LOG 五类反馈 |
| 5 | `reader-sim` | `reader-guide` skill §Workflow | **方法论借鉴** | moment-by-moment reader reaction 整合进 reader-guide |
| 6 | `character-sim` | — | **Skip** | 真实数据 vs 虚构角色；冲突 |
| 7 | `character-sim.author-variant` | — | **Skip** | 同上 |
| 8 | `continuity-checker` | **新** Cordis plugin `cont-check` | **方法论借鉴 → 化为 Cordis plugin** | "cross-reference against established canon"→ 对照 idea7-data/db/graph/ + pages-content.json |
| 9 | `brainstormer` | `WE-DYNAMIC-WORKFLOW.md` §3 | **方法论借鉴** | "creative option generation for scoped question"→ P2 动线候选生成 |
| 10 | `outliner` | `WE-DYNAMIC-WORKFLOW.md` §4 + `idea7-data/db/graph/` 结构 | **方法论借鉴** | arc / chapter / beat → periods / units / beats |
| 11 | `style-creator` | — | **Skip** | 冲突：Idea 7 不发明风格 |
| 12 | `web-researcher` | — | **Skip** | 不需要 |

---

## 3. Phase 划分（决策映射到落地阶段）

| Phase | 决策 | 涉及条目（v2 调整后） |
|---|---|---|
| **Phase 0** | 镜像 + 决策表 | `_extracted-haowjy-skills/` + `INTEGRATION-MAP.md` v1 ✅ 已提交（commit `8c46a8f`） |
| **Phase 1** | 跨工序 skill（**2 个 Adopt**） | skills: 9（`sidewrite-review`）, 12（`llm-writing`） |
| **Phase 2** | 工序适配（**6 处 Adapt 进现有文档**） | runs/README + DATA-STORE 主体识别 + reader-guide 信息层级 + INTERACTION-MODEL 五态 + WE-DYNAMIC brainstorm+outliner + OWNER-FEEDBACK 分类 |
| **Phase 3** | Cordis Plugin（**2 个**） | `crit-loop`（综合 critic + editor）+ `cont-check`（continuity-checker） |
| **Phase 4** | 端到端 round-trip 验证 | 整套整合 |

---

## 4. 不破坏的现有 Idea 7 部件（每个 phase 必须遵守）

| 部件 | 状态 | 不动的原因 |
|---|---|---|
| 现有 5 个 skill（`book-writing` / `reader-guide` / `data-store` / `book-preview-consistency` + 计划中的 `interview-method`） | 已有 / 计划 | frontmatter 与正文不改；只通过 edit 在尾部追加引用 |
| 现有 4 个 plugin（`dsc-1` / `bkl-7/book-layout` / `bkl-7/page-process` / `interview-driver`） | 运行中 / 重建 | 源不动；新 plugin 职责与现有职责分离（不重叠） |
| `idea7-data/db/`（blob/tabular/graph） | 已建 | 三库 schema 已定；Phase 2 只在方法论层面借鉴，不改 schema |
| `_extracted/`（Eazo starter） | 不动 | Eazo 平台代码 |
| `_eazo-pastes/`（Eazo 归档） | 不动 | 历史素材 |
| `AGENTS.md` v3 / `OVERALL-DESIGN.md` / `WORKFLOW.md` / `BOOK-DESIGN-PRINCIPLES.md` / `WE-DYNAMIC-WORKFLOW.md` / `INTERACTION-MODEL.md` | 编辑追加 | 用 edit 局部追加新章节，不重写 |

---

## 5. 验收标准（每个 Phase 完成后核对）

### Phase 0（本 phase）

- [ ] `_extracted-haowjy-skills/` 下 3 个文件存在（`README.md` + `README-upstream-snapshot.md` + `SKILLS-INVENTORY.md`）
- [ ] `INTEGRATION-MAP.md`（本文件）表格完整
- [ ] 所有改动都在 git commit 下
- [ ] 不动任何现有文件

### Phase 1（**2 个** Adopt skill）

- [ ] `.agents/skills/` 下 **2 个**新目录存在（`sidewrite-review` + `llm-writing`）
- [ ] 2 个 SKILL.md 都能被 `skill` tool 加载
- [ ] 现有 4 个 skill 的 frontmatter 不被改

### Phase 2（**6 处** Adapt 进现有文档）

- [ ] **6 处**现有文档编辑只追加新章节：
  1. `idea7-data/runs/README.md`（新建；structured-artifact）
  2. `DATA-STORE.md` §主体识别（shared-dao）
  3. `reader-guide` §Workflow（information-hierarchy + reader-sim）
  4. `INTERACTION-MODEL.md` §五态（creative-writing-modes）
  5. `WE-DYNAMIC-WORKFLOW.md` §3 + §4（brainstormer + outliner）
  6. `OWNER-FEEDBACK-LOG.md` 顶部（reflect）
- [ ] 现有 runs 子目录内容文件不动
- [ ] `BOOK-DESIGN-PRINCIPLES.md` 不强求编辑（`writing-principles` 借鉴属可选深化）

### Phase 3（Cordis Plugin）

- [ ] 2 个 plugin 在 session 内能 `cordis_run` 通过
- [ ] 对一个真实侧写样本跑一次 `crit-loop` 与 `cont-check`，产出报告
- [ ] dsc-1 / bkl-7 / privacy plugin 行为不变
- [ ] plugin 契约文档落到 `idea7-data/plugin-contracts/` 并被 git tracked

### Phase 4（端到端）

- [ ] 一次完整跑通：访谈 → 三库 → 侧写 → 评审 → 连续性 → owner 审定
- [ ] `idea7-data/cases/sidewrite-review/` 与 `idea7-data/cases/continuity-check/` 各 ≥ 1 个真实样本
- [ ] 全链路数据可溯源

---

## 6. 风险登记

| 风险 | 影响 | 缓解 | 触发回退 |
|---|---|---|---|
| 上游方法论与 Idea 7 数据纪律冲突 | Idea 7 文案不可溯源 | 每个 phase 独立 git commit | `git revert` 单 phase |
| 新增 skill 数量膨胀 | prompt context 变重 | 4 个新 skill frontmatter 描述精准；不自动加载 | 改 `description` |
| Plugin 在 session 内不可用 | 评审无法强制 | 契约文档 + 源存工作空间 | 退化为 agent 内手动评审 |
| Owner 不同意借鉴方向 | 整套计划停摆 | Phase 0 只镜像 + 决策表 | 停在 Phase 0 |
| interview preset 仍未 fork | Phase 1/2 不依赖；Phase 3 plugin 是 session-level | 不阻塞 Phase 1/2 | Phase 3 独立推迟 |
| runs/ 子目录命名不一致 | 数据-方法分离模式落地难 | Phase 2 写 README；不重整现有目录 | 等 owner 审定后再批量 |

---

## 7. 假设

1. interview preset 仍按 `idea7 书客松/AGENTS.md` v3 §推进顺序 第四步进行；本计划**不**提前实施 preset fork。
2. owner 接受"上游 skill 借鉴而非照搬"的方向；若 owner 要求 wholesale import，需重写本决策矩阵。
3. 上游 main 分支稳定（commit SHA 锁定 `fd7a3ad`）；后续若上游更新，重新走 Phase 0 决策矩阵。
4. 现有 dsc-1 / bkl-7 / privacy plugin 思路不变；本计划**不**改它们的设计。
5. **v2 调整后**：Phase 1 = 2 个 Adopt skill（`sidewrite-review` + `llm-writing`）；`information-hierarchy` + `shared-dao` 改为 Adapt 进现有文档（避免 skill 膨胀）。
6. Phase 3 plugin 形态推荐：dynamic（per session），与现有 dsc-1 / bkl-7 一致；若 owner 要求重启不丢则改 preset-level。
7. `sidewrite-review` 七档推荐先上 "craft" + "reader-signal" 两档，跑通再补其余。

---

## 8. 开放问题（需 owner 决定）

1. **v2 调整已确认**：Phase 1 = 2 个 Adopt skill（`sidewrite-review` + `llm-writing`），其他全部 Adapt。
2. Phase 3 plugin 形态：dynamic vs preset-level？（推荐 dynamic）
3. `sidewrite-review` 七档评估一次全上还是分批？（推荐先 craft + reader-signal）
4. 上游 commit SHA `fd7a3ad` 锁定还是要再更新？（推荐锁定）
5. Phase 2 的 6 处 Adapt，是否可以并行/分批做？（推荐按依赖：先 runs/README + DATA-STORE 主体识别，再 reader-guide + INTERACTION-MODEL + WE-DYNAMIC + OWNER-FEEDBACK）

