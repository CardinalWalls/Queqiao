# `.agents/skills/` 目录说明

> 本目录是 Idea 7 的项目级 skill 加载路径（DSH `skill` tool 从这里读取 `SKILL.md`）。

## 目录分类

### Idea 7 自有 skill（4 个，原创）

| Skill | 职责 |
|---|---|
| `book-writing` | 写书文案：数据 → 方法 → 审查 → 案例，禁止凭空写 |
| `reader-guide` | 每页读者问题清单：站在读者角度引导信息层级 |
| `data-store` | 维护三库（blob/tabular/graph）+ 书视图投影纪律 |
| `book-preview-consistency` | 展示的每块背后必须有数据，不漂移 |

### 上游 vendored skill（24 个，2026-08-22 从 `haowjy/creative-writing-skills` @ `fd7a3ad9` 拉取）

- **来源仓库**：<https://github.com/haowjy/creative-writing-skills>
- **来源 commit**：`fd7a3ad9cd7697a0645ff6ff4bd5e809cf7673a3`（v0.5.9，2026-08-08）
- **来源路径**：`cw/skills/<name>/SKILL.md`（Claude.ai / plugin 通用形态）
- **拉取方式**：`curl https://raw.githubusercontent.com/haowjy/creative-writing-skills/<sha>/cw/skills/<name>/SKILL.md`
- **License**：Apache License 2.0（上游自带；本目录仅做 vendored 镜像与 Idea 7 化借鉴，不二次分发）

#### 24 个 skill 清单

| Skill | 一句话用途 |
|---|---|
| `character-sim` | 角色扮演对话（声音 / 关系测试） |
| `creative-research` | 故事需要事实基础（历史 / 文化 / 领域准确性） |
| `creative-writing-craft` | 虚构散文 craft references：prose / scenes / style / voice / genre 技法 |
| `creative-writing-modes` | 笔在纸上的五种模式：draft / revise / bridge / vary / polish |
| `creative-writing-muse` | 单 agent 协调者（muse 模式） |
| `grill-with-docs` | 对照文档反诘作者 |
| `information-hierarchy` | 大型输出信息层级：prose / diagram / table / mockup 选择 |
| `intent-modeling` | 拆解人类指令：说出 vs 意味 |
| `kb-management` | 维护 kb/ wiki-style 引用页 |
| `knowledge-layers` | 决定知识往哪放：AGENTS.md / .context/ / KB / docs/ / work/ |
| `llm-writing` | 拦截非刻意 LLM 默认；保留刻意的留白 / 省略 / 重复 / 节奏 |
| `md-validation` | Markdown 链接 / Mermaid 验证 |
| `project-setup` | 一次性 setup：访谈 + 写样 + kb 结构 + CLAUDE.md |
| `qi-layer` | AGENTS.md / .context/CONTEXT.md / CLAUDE.md 镜像的精简 |
| `reader-sim` | 以指定首读者身份模拟读者体验 |
| `reflect` | 反思 / 复盘 |
| `shared-dao` | 共享词典：canonical 故事术语 / aliases / 歧义消解 |
| `story-memory` | 创意写作领域知识：fact extraction / context scoping / reference writing / artifact layout / issue tracking |
| `story-planning` | 散文前规划：方向 / brainstorm / outline / 架构 |
| `story-review` | 散文后评审：editorial / craft / continuity / voice / copy / proof / reader-signal |
| `structured-artifact` | 结构化产物 |
| `writing-principles` | 读者奖励通道 + LLM 损害诊断 |
| `writing-staffing` | 写团队编排：哪个 subagent 装哪个 skill |
| `zoom-out` | 拉远视角：跨结构 / 知识 / 历史拉探索后合成 |

## 与 Idea 7 的关系

- 这些上游 skill 是**通用创意写作方法论**，**不针对 Idea 7 的关系书场景定制**。
- 借鉴/适配决策见 `idea7 书客松/INTEGRATION-MAP.md`（v2 反向盘点）。
- Idea 7 在用这些 skill 时，应**主动识别 Idea 7 硬规矩**（per-item 隐私 4 档 / 数据可溯源 / level discipline / 访谈 ≠ 解释 / 本地不做最终实现）——上游方法论是参考，不是约束。

### book2skills 上游（按需，2026-08-23 接入）

- **来源仓库**：<https://github.com/simbajigege/book2skills>
- **来源 commit**：`f90fa7a78e4c78c92312d06fd70f7d24282c937f`（2026-08-23 快照）
- **快照位置**：`.agents/vendor/book2skills/`（只读上游镜像）
- **入口 skill**：`.agents/skills/book2skills/SKILL.md`（本目录）+ `~/.cursor/skills/book2skills/`（跨项目）
- **用法**：不要把 37 个上游 skill 搬进本目录当常驻加载。要某本书的方法时，按入口 skill 的目录去快照里读那一份 `SKILL.md`。
- **硬规矩覆盖**：上游 memory skill 会叫你硬删过期记忆；本仓库禁止 `rm` / 硬删，一律归档。Idea 7 隐私 4 档、数据可溯源、本地不做最终实现，一律压过上游。

## 上游漂移

上游 main commit SHA 变化时：

1. 重新 `curl` 全部 24 个 SKILL.md 到 `/tmp/haowjy-skills/`
2. `diff` 与本目录现行版本对比
3. 决定是否覆盖（默认不覆盖——Idea 7 锁定 SHA `fd7a3ad9`）
4. 更新本文件 `## 上游 vendored skill` 的 SHA 标注

## 文件操作纪律

- 本目录内一切内容都纳入 git；无备份不 rewrite；归档优先于删除。
- 上游 SKILL.md 是上游文本的 vendored 镜像，本身就是原文快照；本地仅可改 Idea 7 化版本（参见 `_extracted-haowjy-skills/`，那是只读参考层）。
