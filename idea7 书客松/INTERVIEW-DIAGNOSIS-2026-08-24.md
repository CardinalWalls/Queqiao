# 访谈现状系统论述（INTERVIEW DIAGNOSIS）· 2026-08-24

> 用途：回答负责人 2026-08-24 的两个问题——"系统论述现在的访谈是个什么情况"、"之前研究过的访谈方法论有没有实际的用起来、现有资料能不能转换成可用的东西"。
> 结论先行：**访谈只有"方法原则"（八原则写在 skill 里），没有"可执行机制"（驱动插件缺失、无契约、无校验、无状态机）；研究过的书（《亲密关系》/Miller、四步法、Gottman、依恋理论）几乎没有进访谈机制；存量资料部分可转换（confirmed 原话 + source），部分不可（只有问题无答案）。**

---

## 0 · 一句话

访谈 = "方法原则存在，执行机制缺失"。八原则写进了 interview preset 的 skill，但驱动它的插件（ivq）没有源码、没有运行实例；产出（runs/）没有统一契约、没有程序校验、没有状态机；之前研究过的访谈方法论（《亲密关系》书、四步法、Gottman bids、依恋理论）只出现在文档/PPT 里，没有真正落地成访谈的执行方法。

---

## 1 · 机制层（harness 怎么跑访谈）

| 部件 | 现状 | 证据 |
|---|---|---|
| **interview preset** | ✅ 完好 | `~/.minke/harness/.agent-presets/interview/`（agent.cordis.yml + skills/interview-method/SKILL.md 八原则） |
| **interview-method skill** | ✅ 存在（八原则） | 八原则：一次一问/顺着推进/记忆切口/尊重边界/客观记录/重视重复/核实留原话/用心说话 |
| **ivq 驱动插件** | ❌ **缺失** | `idea7 书客松/plugins/` 下只有 task-loop / pitch-comm 源码；无 ivq 源码、无运行实例 |
| **状态机** | ❌ 无 | runs/ 的 status 是自由文本（confirmed-by-creator / pending-confirmation / awaiting-user / candidate-data-only），无机械推进 |
| **校验器** | ❌ 无 | 没有 validate-interview.py；访谈产出零程序检验（对比 pages 有 validate-book-spec.py） |
| **契约** | ❌ 无 | HANDOVER §2 声称 data-case 字段是 impression/interaction/material[]/gaps；BOOK-SPEC §6 声称是 motivation_statement/impression_candidates/content_material/gaps——**没有任何一个 run 实际采用任一形状** |

---

## 2 · 产出层（runs/，9 个记录 4+ 种结构）

| run | 产物 | 结构 | 状态 | 可用性 |
|---|---|---|---|---|
| `core-understanding/` | data-case.json | what_flows_daily / why_not_separated / what_this_book_is / context_facts_this_turn | confirmed-by-creator | ✅ **信 1 候选 A/B/C 的来源** |
| `identity-and-now/` | data-case.json | confirmed_identity / confirmed_situation | confirmed-by-creator | ✅ 化名/城市时区/现状行动 |
| `idea7-interview-1787408204400/` | turn-1.json + data-case.json + method-case.md | corrections / new_material / confirmed / downstream_mapping / unknowns / privacy | pending-confirmation | ✅ 三个计划校正 + 今晚行动 + 交互指令（**唯一规范的一次**） |
| `idea7-interview-1787416067356/` | turn-1.json | run_scope / unresolved（问题轮） | awaiting-user | ❌ 只有问题无答案 |
| `idea7-interview-1787416659418/` | turn-1.json | 同上（开放问法） | awaiting-user | ❌ 只有问题无答案 |
| `idea7-interview-1787416988183/` | turn-1.json | 同上（记忆切口问法） | awaiting-user | ❌ 只有问题无答案 |
| `idea7-interview-1787414131472/` | **空目录** | — | — | ❌ 零产物 |
| `interview-v1/` | data.json + method.md + README | material / creator_confirmed / not_confirmed / rejected / privacy | candidate-data-only | ⚠️ eazo 归档素材（丽江嘱托 §97-98 可用） |

**结构问题**：4+ 种不同的 data-case 形状，字段名各说各话（what_flows_daily vs corrections vs confirmed_identity）；契约字段（impression/interaction/material）在真实记录里**不存在**；1 个空目录；3 个 awaiting-user 悬空。

---

## 3 · 方法论使用审计（回答"研究过的访谈方法论有没有用起来"）

| 方法论 | 研究过吗 | 落地了吗 | 证据 |
|---|---|---|---|
| **八原则** | ✅ 负责人贴过（P5 脚本"owner-mandated，找回你贴的要点"） | ⚠️ 部分 | 写进 preset skill；但执行不达标——3 轮问题抽象/开放（违反原则 1"一次一问要具体"），只有 1787408204400 一次规范 |
| **四步法**（种子视角访谈→交互骨架→交互原型→别人互动） | ✅ 负责人 2026-08-23 原贴（discussion.md 08:32） | ❌ 没有 | 只在 `ppt-scripts/P5-访谈.md` 作为 PPT 讲法；没有落地成 skill/机制 |
| **《亲密关系》（Rowland Miller）** | ✅ PDF 在工作区根（11MB，第 8 版） | ❌ **声称了没做** | P5 声称"我们蒸馏了亲密关系这本书作为一个 skill"，但 `.agents/skills/` 里没有这个 skill |
| **Gottman bids / turning** | ✅ event-model.md"成熟方案调研" | ❌ 没有 | 只进了单元模型文档（类型 B），没进访谈机制 |
| **依恋理论 / 投资模型 / 生命故事法** | ✅ event-model.md 调研 | ❌ 没有 | 只进了模型文档，没进访谈采集方法 |

**结论**：方法论停在了"文档/PPT 声明"层，没有一条真正长成访谈的执行机制。负责人说"现在访谈全都是不达标不合格的"——符合事实：访谈只有方法原则，没有可执行、可校验的机制。

---

## 4 · 存量资料可转换性评估（回答"现在已经有资料，能不能转换成可用的东西"）

### 能转换（confirmed 原话 + source，可直接映射进契约）
- `core-understanding`：what_flows_daily（→ 候选 C）、why_not_separated（→ 候选 A）、what_this_book_is（→ 现占位句来源）、context_facts（→ 候选 B「我们连晚安都不说」）
- `identity-and-now`：化名（夏纳/英扎）、城市时区（上海·东八区 / 罗马·欧洲中部）、现状行动清单
- `1787408204400`：三个计划 = 告别记忆 + 解释；今晚做的事 = 对三个计划的回应；交互指令（问她"这是不是对那三个计划的回应"）
- `interview-v1`：丽江分别嘱托原话「不要输给自己……」+ 三个计划背景

### 不能转换（除非重跑访谈）
- `1787416067356 / 1787416659418 / 1787416988183`：只有问题、无答案——只能作方法失败案例（抽象问法未产生素材）
- `1787414131472`：空目录，零产物

### 转换路径
按契约字段（seed_perspective / stimulus / memory_hooks / impression_candidates / corrections / interaction_skeleton / content_material / gaps / privacy）落盘到 `runs/letter-1-interview/data-case.json`，每条 source 指向原 run 字段，可追溯。

---

## 5 · 根因

1. **方法原则 ≠ 可执行机制**：八原则是"语义层"，但没有机械层（驱动插件/契约/校验/状态机）让它跑起来。
2. **研究过的方法论没有兑现**：P5 声称蒸馏《亲密关系》为 skill 但没做；四步法只在 PPT；Gottman/依恋只进模型文档。
3. **契约从未落地**：HANDOVER / BOOK-SPEC 声明的 data-case 字段在任何 run 里都不存在。
4. **无机械校验**：没有 validate-interview.py，访谈产出"好不好"没有程序判断。
5. **因此"拍板选印象"没有真实结构背书**——候选是从无结构旧记录里事后挑的，不是结构化访谈产出。

---

## 6 · 修复方向（2026-08-24 确立，见 INTERVIEW-METHODOLOGY 与 interview-spec）

1. **方法论层**：真正蒸馏《亲密关系》（Miller）为访谈方法论参考（已完成：`.agents/skills/interview-methodology/references/miller-intimate-relationships.md`，142 条带出处）；四步法 + 八原则写入 interview-method v2。
2. **机械层**：ivq 驱动插件重建（源码化 + BEHAVIOR 契约）；interview-spec.json 契约（字段从方法论推导）；validate-interview.py 程序检验；状态机（submitted→questioning→answered→confirming→confirmed/failed/unresolved）。
3. **存量转换**：confirmed 素材按契约落盘 `runs/letter-1-interview/data-case.json`；悬空 run 记 unresolved，不删除、不假装。
4. **信 1**：契约达标后向负责人拍板印象 → 接线 pages-content → run-book-pipeline → git + 预览。

---

## 7 · 根因升级（2026-08-24 负责人追问后）：设计存在，机制从未运行

> 负责人追问"对数据的理解在哪里确定""为什么之前的机制失败""tabular 是否一直未维护"后查证：

- **理解应在 tabular 确定**（source/destination/level/state/dataKind）——但 tabular 自 2026-08-22 23:59 后无任何提交，**从未被维护**
- **校验引擎从未通过**：跑 `models.py` 现场报 15 个 validation errors——tabular 加了 `dataKind` 字段但 models.py 模型未同步（extra_forbidden），**加了字段的一方和校验方脱节，之后没人跑过所以没人发现**
- **dsc-1（三库一致性时刻维持）无源码**：只有 BEHAVIOR 契约文档，`.cordis.js` 不存在——设计上"每次激活自动校验"的插件从未真正实现
- **无共享身份链**：source 是自由文本（如 `creator-stated（runs/identity-and-now）`），非 `src:` 可解析引用；图节点 id 与实体 id 无互指——三层互不引用，理解悬空
- **结论**：系统有设计图（OVERALL/CLOSED-LOOP/WORKFLOW/DATA-STORE），**没有 SOP**（无"谁在什么事件触发时跑哪步、产物必须叫什么、校验失败怎么办"的逐条步骤）——所以"整套系统怎么运转"解释不了，因为各环节衔接靠 agent 对话记忆，换 session 即断

**修复方向（设计层，2026-08-24 交付）**：`DATA-IDENTITY-PROVENANCE.md`（身份与 provenance 模型：source_record_id→entity_id→图节点 id 链条 + 最小字段清单）+ `DATA-SOP.md`（三层职责 SOP：接入→落blob→抽取→消解→融合→tabular→graph→校验→消费，每步 触发/执行者/输入/输出/校验/失败处理）+ `DATA-STORE.md` §6 映射缺口。落地改造（生成规则、provenance 字段、校验器修复、dsc-1 实现）需负责人单独拍板。
