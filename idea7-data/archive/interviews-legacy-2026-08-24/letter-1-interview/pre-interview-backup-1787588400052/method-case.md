# method-case · letter-1-interview

> v2 纪律：方法记录与数据分离。写在 method-case.md，不污染 data-case.json。

## 1 · 工单与契约边界（先校正 3 处偏差，再开工）

### 1.1 工单指令 vs interview-spec.json 契约偏差（执行层）
- 工单说"每次问出问题后 status=awaiting-user"——`interview-spec.json` 合法枚举 `submitted/questioning/answered/confirming/confirmed/failed/unresolved`，**没有 awaiting-user**。
- 校正：本 run 一律用 `questioning`（已问出待回应）/ `answered`（负责人已答，待继续问）。**不写 awaiting-user**。

### 1.2 工单路径 vs AGENTS.md v3 路径偏差（项目理解层）
- AGENTS v3 「DSH Creator Mode 工具映射」一节写访谈 log 在 `idea7-data/interview-log/<period>/<session>.md`。
- 工单 + `.manual-archived.txt`（letter-1-interview 归档说明）+ `interview-spec.json`（run.session 字段）+ `validate-interview.py`（runs/）全部一致指向 `idea7-data/runs/<session>/`。
- 校正：以工单与 validator 为准，落 `idea7-data/runs/letter-1-interview/`。AGENTS v3 路径待下次 NOTES 校对时修（这次先记，不擅改 NOTES.md）。

### 1.3 已撤回旧素材警告
- `_eazo-pastes/interview-v1.md` §3.4 "两条完全不同的路径"——已被 creator 2026-08-22 口头校正为"不是硬结构"。
- interview-v1 §5.2 item 3 "'不要输给自己'是抓手"——creator 当场说"不够凝练、有点爹味/娘味、不是好的可公开内容——不是抓手"。
- 这两条**不作为本访谈约束**。可作"creator 改口过的历史"上下文保留，但不引导提问方向。

## 2 · 当前目标与边界

- **信 1 = 夏纳→英扎的第一封信**（扉页往来目录里第一轮）。
- **访谈 = 一次具体、不预设问卷的深度访问**；一次只问一个具体问题，顺着上句推进。
- **本次采集**：
  1. seed_perspective：他最想对英扎表达的东西（四步法①）
  2. impression_candidates：他最在意的时刻/意义（原话，非 agent 造）
  3. interaction：他想让英扎怎么回应（四步法②）
  4. content_material / gaps：素材与缺口
- **不采集 / 不做的事**：解释设计、侧写、封面文案、Eazo 实现、cover impression 拍板（那是负责人的事）。

## 3 · 已设边界（必须尊重）

- **creator 不愿说的事**（core-understanding.json context_facts_this_turn）：
  - "嘱托鼓励的事——负责人表示不想说"——**不追问、不记录细节**。
- **信仰分享**："是否可公开待定（creator 决定）"——问到时不展开，标 undecided。
- **creator 已有判断（不可逆推）**：
  - "感动的真正来源是互相嘱托 + 关系还好的证据"（interview-v1 §5.2 item 2）——这是我访问他时**可顺着走的入口**，但不能倒推成"既然 creator 这么说了所以访谈只是验证"——creator 在访谈中可能改口、补充、修正。
  - "三个计划 = 不是事实清单，是告别记忆 + 对关系的解释"（1787408204400 校正）——同样可作入口，不能假设是最终答案。

## 4 · 刺激物（stimulus）选定与理由

**刺激物**：丽江 + 贵州玩完、要分别的时刻——她对 creator 的嘱托 + 她帮 creator 定下三个计划。

**为什么选它**：
- 八原则③（记忆切口）：最深、最私人、creator 又明确说"很感动、也觉得积极"。
- 四步法①：用真实原始素材垫过，对方会觉得"这是真的值得深入讨论的话题"。
- 它是信 1 的天然背景（扉页往来目录里第一轮就它）。
- creator 之前对它的校正（"感动来源是互相嘱托 + 关系还好的证据"）已经够具体，可以**从这个校正出发顺着问**——不是从一张白纸开始。

**刺激物的呈现形态**：以 creator 自己 2026-08-22 校正过的「感动的真正来源」那句开场，请他**继续往里说**。

## 5 · Miller 信号字典（本 run 用到哪些）

> 完整字典在 `.agents/skills/interview-methodology/references/miller-intimate-relationships.md`。本节只列本 run 实际会用到的条目。

- **Ch8（爱/激情衰减）+ Ch14（维持与修复）**：采集"一路怎么走来"时用——问"你还记得什么"时，听有没有出现"承诺 / 投资模型 / approach-avoidance"信号。
- **Ch5（self-disclosure/沟通）+ Ch10（感知的关系价值/伤害/嫉妒/背叛/宽恕）**：采集"想对 TA 说什么"时用——听他说的"三个计划"是不是在**做关系投资 / 表白承诺**。
- **Ch6（CL/CLalt/承诺三形态/投资/approach-avoidance）**：采集"为什么没分开"时用——creator 已说过"因为没必要分开，就已经在一起了"（core-understanding），这次不重复问；但听到"互相嘱托 / 关系还好的证据"时，留意它是不是 CLalt（commitment + 替代选择缺失 → 主动承诺）。
- **Ch11（冲突模式）**：避开——creator 在 core-understanding 已说"不想说嘱托鼓励的事"，冲突面不主动触碰；只在 creator 主动提到时记录。

## 6 · 八原则在本 run 的执行点

| 原则 | 本 run 怎么做 |
|---|---|
| 1. 一次一问 | 每个 turn 只一个具体问题；不带"几个候选"；不带"为什么/如何"复合问句。 |
| 2. 顺着对话 | 第一问从 creator 自己的校正（"感动的真正来源是互相嘱托 + 关系还好的证据"）出发。下一问必须从 creator 上句回应延伸，不预设清单。 |
| 3. 记忆切口 | 丽江分别嘱托是切口——不要绕到别的话题（家庭压力、信仰、找工作）开场。 |
| 4. 尊重边界 | creator 已设"嘱托鼓励不追问"、"信仰分享待定"——听到时 stop + 标 undecided。 |
| 5. 客观倾听 | 不加情绪词（"你一定很感动"）；不加解释（"所以这是承诺"）。 |
| 6. 重视重复 | creator 重复某个词/某句话 = 关键信号，原话记录，不删。 |
| 7. 核实留原貌 | 不 paraphrase creator 原话；impression_candidates 字段 value = creator 原话照抄。 |
| 8. 用心真诚 | 不催（"简单说一下"）；不预设长度；不强行收尾。 |

## 7 · 落盘纪律

- 每 turn 一份 `turn-N.json`，字段：`{session, turn, preset, question, data_case(method 累积), method_case(本次 method 决策), status}`。
- 字符串里的引号必须转义（\"），否则 JSON 解析失败，问题不会被看到。
- 结束时落 `data-case.json`，按 `interview-spec.json` 契约字段：seed_perspective / stimulus / memory_hooks / impression_candidates[] / corrections[] / interaction_skeleton / interaction / content_material[] / gaps[] / privacy[] / sources[]，每条带 source + state。
- 不替 creator 拍板 impression（只产 candidates，原话）。
- 不把访谈原话直接当书页文字（侧写是另一道工序）。

## 8 · 运行节奏

- 不一上来把所有问题问完。
- 每轮：问 → 等 creator 回答 → 落 turn-N.json → 根据回答决定下一问 → 回到 1。
- 结束信号：creator 主动说"够了/先这样"，或我已经收集到 ① 一个 seed_perspective ② ≥2 条 impression_candidates（不重复的）③ interaction ④ content_material + gaps 各 1 条。
- 跑完 → 写 data-case.json → status=confirmed（creator 拍板 / 或 creator 已交付足够素材可 confirmed）。