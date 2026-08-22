# _extracted-haowjy-skills — 上游参考（只读）

> 这是 `haowjy/creative-writing-skills` 上游仓库在本地的**只读参考镜像**。  
> 用作 Idea 7（书客松《1001 个晚安》）借鉴其 craft / review / memory / continuity 方法论的来源。  
> **不**克隆上游（避免 git 树膨胀）；**不**直接 install/import（runtime 不通用：上游 Mars/Meridian，本地 DSH+Cordis）。  
> **不**修改上游任何内容；上游文本以"快照"形式留档，仅供"决策当时看了什么"追溯。

---

## 来源

- 仓库：<https://github.com/haowjy/creative-writing-skills>
- 抓取时间：2026-08-22
- 上游 commit SHA（mirror 决策依据）：`fd7a3ad9cd7697a0645ff6ff4bd5e809cf7673a3`
- 上游 commit 时间：`2026-08-08T18:57:13Z`
- 上游 tag / version：`v0.5.9`
- License：Apache License 2.0（上游自带；本地仅做方法论借鉴 + 文本快照，不二次分发）

## 抓取方式

仅 `gh api` / `curl`，不 `git clone`：

```bash
# commit SHA
curl -sL "https://api.github.com/repos/haowjy/creative-writing-skills/commits/main" | jq -r .sha

# 目录清单
curl -sL "https://api.github.com/repos/haowjy/creative-writing-skills/contents/skills" | jq -r '.[] | .name'
curl -sL "https://api.github.com/repos/haowjy/creative-writing-skills/contents/cw/skills" | jq -r '.[] | .name'
curl -sL "https://api.github.com/repos/haowjy/creative-writing-skills/contents/agents" | jq -r '.[] | .name'

# 文档快照
curl -sL "https://raw.githubusercontent.com/haowjy/creative-writing-skills/<sha>/README.md" > README-upstream-snapshot.md
curl -sL "https://raw.githubusercontent.com/haowjy/creative-writing-skills/<sha>/AGENTS.md" > AGENTS-upstream-snapshot.md
```

## 文件清单

| 文件 | 是什么 | 来源 |
|---|---|---|
| `README.md`（本文件） | 镜像的元说明、来源、抓取方式、与 Idea 7 的关系 | 本地 |
| `README-upstream-snapshot.md` | 上游 README 的 verbatim 快照（决策当时读的版本） | `raw.githubusercontent.com/.../main/README.md` @ `fd7a3ad` |
| `AGENTS-upstream-snapshot.md` | 上游 AGENTS.md 的 verbatim 快照（仓库内 AI agent 指南） | `raw.githubusercontent.com/.../main/AGENTS.md` @ `fd7a3ad` |
| `SKILLS-INVENTORY.md` | 上游 skills（11 + 24）+ agents（12）逐项一句话用途 + 决策标签 | 本地整理 |

> **Skills / agents 逐条文本**不在本目录内；Idea 7 实际借鉴时**按需**从上游 `raw.githubusercontent.com` 拉取（用 commit SHA 锁定），不在工作空间存完整仓库。

## 与 Idea 7 的关系

- 本目录 = **参考层**。Idea 7 自己的 skill / plugin / 数据文件不动。
- 决策层 = `../INTEGRATION-MAP.md`（每条上游 skill/agent 的 adopt / adapt / skip 决策 + 理由）。
- 落地层 = `.agents/skills/`（Idea 7 化的 skill）+ Cordis dynamic plugins（per session）+ 现有 Idea 7 文档（`WORKFLOW.md` / `OVERALL-DESIGN.md` / `BOOK-DESIGN-PRINCIPLES.md` 等）的局部追加。

## 上游漂移怎么办

上游 main 更新（commit SHA 变化）时：

1. 重新跑"抓取方式"里的命令，拿到新 SHA；
2. 重新读 `README-upstream-snapshot.md` / `AGENTS-upstream-snapshot.md` 与新版本 diff；
3. 走 `../INTEGRATION-MAP.md` 的决策矩阵；新增/移除条目要更新 `SKILLS-INVENTORY.md` 与 `INTEGRATION-MAP.md`；
4. Idea 7 已落地的 skill / plugin 是否需要跟随上游更新，单独评估（**默认不跟随**——Idea 7 自有纪律优先）。

## 与现有 `_extracted/` 关系

- `idea7 书客松/_extracted/`：Eazo 平台 starter 骨架（来自 `one-thousand-goodnights.zip`），是产品代码起点，**不动**。
- 本目录 `_extracted-haowjy-skills/`：方法论参考，**只读**。
- 两个目录都是"参考来源"，但一个是产品代码、一个是工艺方法，**不可混用**。

## 文件操作纪律

- 本目录内一切内容**禁止修改上游快照**；快照是上游文本的留档，改了就不是"快照"了。
- 新增条目请加新文件，不动现有。
- 与现有 `idea7-data/` / `_eazo-pastes/` / `AGENTS.md` 的关系，遵循根 `AGENTS.md` 的文件操作纪律（无备份不 rewrite；归档后修订）。
