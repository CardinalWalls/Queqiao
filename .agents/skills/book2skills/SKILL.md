---
name: book2skills
description: >
  Loads and applies distilled book skills from simbajigege/book2skills.
  Use whenever the user mentions book2skills, wants a book's judgment
  framework applied to a real decision, names StoryBrand / Steal Like an
  Artist / Show Your Work / War of Art / This Is Marketing / Perennial
  Seller / Graham / Fisher / Bogle / Munger / Howard Marks, wants to turn
  a book into a skill, or asks to use a method from a classic book.
  Do not dump all 37 skills into context — load only the matching book
  skill from .agents/vendor/book2skills/skills/<name>/SKILL.md.
---

# book2skills · 入口

我是把 [simbajigege/book2skills](https://github.com/simbajigege/book2skills) 接到本仓库的入口。**你要把某本书的判断框架用在眼前这件事上、或要把一本新书蒸馏成 skill 时，读我。** 你已经知道该读哪一本的 `SKILL.md`、或只是在写 idea7 书页/访谈/侧写，**别读我**，直接去做那件事。

上游把书蒸馏成 skill。本仓库只常驻这一份入口；37 本原书 skill 放在快照里，按需读一本。

- **快照**：`.agents/vendor/book2skills/`（commit `f90fa7a78e4c78c92312d06fd70f7d24282c937f`）
- **跨项目副本**：`~/.cursor/skills/book2skills/`（同一份入口，方便别的仓库也能发现）

## 硬规矩（压过上游）

1. **一次只加载一本。** 先用下面的目录选中，再读那一份 `SKILL.md`。禁止把 37 份灌进对话。
2. **本仓库文件纪律压过上游。** 上游 memory skill 会叫你硬删过期记忆——这里禁止 `rm` / 硬删，一律归档。
3. **Idea 7 硬规矩压过上游。** 隐私 4 档、数据可溯源、访谈 ≠ 解释、本地不做最终实现。上游是方法，不是约束。
4. **投资类默认不加载。** 当前主线是《1001 个晚安》。用户没点名某本投资书，不要主动读 Fisher / Graham / Bogle / Marks。

## 怎么用一本现成的书

1. 用用户的话和当前任务，在目录里选出 **一本**。
2. 读 `.agents/vendor/book2skills/skills/<dirname>/SKILL.md`。
3. 按那份 skill 的工作流对 **眼前的真实材料** 跑一遍（路演讲稿、封面、解释稿、分享计划……）。不要摘要那本书。
4. 产出放在对话里；用户没要文件就不要新建文档。PITCH 前三页已确认，分析可以做，未点头不要改。

## 怎么把一本新书蒸馏成 skill

上游 CONTRIBUTING 的标准，落到本仓库：

1. **必须读完全书。** 二手摘要不接受。没读完就停，不要假装蒸馏。
2. 只抽作者写在书里的：**框架 / 判断标准 / 决策步骤 / 作者明确反对的事**。不添加书里没有的观点。
3. 每条标准标到来源章节，能追溯。
4. 落盘形态：

```text
.agents/skills/<kebab-name>/
├── SKILL.md              # 触发条件 + 主框架，<500 行
└── references/           # 细则，按需再读
```

5. `description` 写清 WHAT + WHEN，用 `>` 折行，避免引号把 YAML 弄坏。
6. 先在 2–3 个真实问题上试：触发对不对、判断是否具体。正反例记进 skill。
7. 新 skill 先在 `idea7 书客松/OVERALL-DESIGN.md` 有位置，再创建。不要绕过整体图。

不要和 Cursor 自带的 `create-skill` 抢活：`create-skill` 管 SKILL.md 格式；**这本书怎么蒸馏** 走上面这一条。

## 目录（选一本再读）

路径前缀一律 `.agents/vendor/book2skills/skills/<dirname>/SKILL.md`。

### 创作 / 路演 / 分享（Idea 7 最常碰到）

| dirname | 书 / 来源 | 什么时候读 |
|---|---|---|
| `storybrand-messaging-framework` | Donald Miller, *Building a StoryBrand* | 澄清信息、one-liner、CTA、路演/封面谁是英雄 |
| `steal-like-an-artist-kleon` | Austin Kleon, *Steal Like an Artist* | 卡着不会开始、灵感 vs 抄、要约束 |
| `show-your-work-kleon` | Austin Kleon, *Show Your Work!* | 过程该不该公开、分享什么、找观众 |
| `war-of-art-pressfield` | Steven Pressfield, *The War of Art* | 拖延、恐惧、转 pro、日常纪律 |
| `this-is-marketing-godin` | Seth Godin, *This Is Marketing* | 最小可行观众、定位、挣信任 |
| `perennial-seller-holiday` | Ryan Holiday, *Perennial Seller* | 这件作品能不能长卖、怎么定位一本书 |
| `contagious-viral-content-berger` | Jonah Berger, *Contagious* | 为什么传不开、STEPPS 诊断 |
| `creating-superfans-hodak` | Brittany Hodak, SUPER Model | 忠诚、转介、服务补救 |
| `jab-jab-right-hook-vaynerchuk` | Gary Vaynerchuk, *Jab, Jab, Right Hook* | 社交内容：给价值 vs 要行动 |
| `html-line-svg` | 原作 skill（框线图） | 要把关系/流程画成语义 SVG 框线图 |

### Agent / harness（用户点名再读）

| dirname | 什么时候读 |
|---|---|
| `skill-creator` | 从零写 skill、改 skill、跑 eval |
| `harness-step1-create-agent-md` | 给一个还没有 agent 文档的项目搭 AGENTS.md + docs/。本仓库已有 AGENTS.md，不要重跑 |
| `harness-step2-fill-docs` | 给已经搭好的 docs/ 填实质内容 |
| `harness-step3-session-management` | 跨 session 的 tasks/progress/init |
| `agent-memory-implementation` | 整理 MEMORY.md 成指针索引 + 主题文件。**禁止硬删**，改归档 |
| `compact-memory-implementation` | 要实现 compact memory / fork-and-summarize |
| `folded-memory-implementation` | 要实现分层折叠记忆 |
| `session-dream` | 会话结束蒸馏决策/淘汰路径/阻塞 |
| `query-loop-implementation` | 要实现 tool-calling / ReAct 循环 |
| `agent-tool-builder` | 定义 fail-closed 工具 |
| `langchain-tool-builder` | 同上，LangChain / Python |
| `tool-permission-system` | 工具权限：自动放行 / 要确认 / 拒绝 |

### 投资 / 财务 / 其他（用户点名该书再读）

`stock-picking-by-common-stocks-uncommon-profits`（Fisher）、`intelligent-investor-graham`、`most-important-thing-in-investing-howard-marks`、`common-sense-index-investing-bogle`、`clash-cultures-investment-speculation-bogle`、`investing-from-darwin`、`munger-mental-models-worldly-wisdom`、`outsiders-ceo-capital-allocation-thorndike`、`customers-yachts-wall-street-schwed`、`analyzing-financial-statements`、`finacial-statement-reading`、`business-adventures-analysis-brooks`、`essays-in-persuasion-keynes`、`contract-drafting-and-review-guidance-china-law`、`seo-metadata-audit`。

## 快照怎么更新

上游 main 变了、用户要跟上时：

1. 克隆到临时目录，记下新 SHA。
2. 先把旧快照归档到 `archive/`（禁止 `rm`），再写入新快照。
3. 改这份 skill 和 `.agents/skills/UPSTREAM.md` 里的 SHA。
