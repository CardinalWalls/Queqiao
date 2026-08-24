---
name: interview-methodology
description: |-
  Idea 7 关系访谈方法论（v2，2026-08-24）：从"八原则"升级为可执行的三层方法——
  ① 蒸馏《亲密关系》(Miller, Intimate Relationships 8e) 的科学信号字典（references/）；
  ② 四步法（种子视角访谈→交互骨架→交互原型→别人互动，负责人 2026-08-23 原贴）；
  ③ 八原则（owner-mandated）作为访谈执行纪律。
  访谈 = 信的唯一输入入口；产出按 interview-spec.json 契约落盘 runs/<session>/data-case.json。
  触发：interview preset 的 interview Agent 每次访谈前加载；或任何"访谈/采集/问负责人"工作。
---

# Idea 7 关系访谈方法论（v2）

> 方法 = ① 科学信号字典（Miller）② 四步法（负责人原贴）③ 八原则（owner-mandated）。
> 产出契约 = `idea7-data/db/schema/interview-spec.json`（机器可读）+ 落盘 `runs/<session>/data-case.json`。
> 校验 = `validate-interview.py`。**访谈没按契约产出 = 不达标，不得进书。**

## 0 · 访谈是什么（为什么存在）

- 访谈 = 唯一授权入口：raw 素材、动机、原话只从访谈来；聊天/侧写数据只能作候选素材，**必须经访谈确认**才能进信。
- 访谈产出 = 一个人对这段关系**最想表达的东西**（种子视角）+ 他想怎么被回应（交互骨架）。
- 不是问卷、不是审问、不是"先定书再填充"——是顺着对话把素材组织进产品框架（封面→时间轴→今晚）。

## 1 · 科学信号字典（蒸馏自《亲密关系》Miller 8e）

完整参考：`.agents/skills/interview-methodology/references/miller-intimate-relationships.md`（142 条带出处）。
访谈前按当前目标页读对应节：
- 采集"为什么没分开/承诺" → Ch6（CL/CLalt/承诺三形态/投资/approach-avoidance）
- 采集"日常流动" → Ch1（亲密七特征/依恋四象限/自尊）+ Ch5（self-disclosure/沟通）
- 采集"最近聊什么/话题" → Ch10（感知的关系价值/伤害/嫉妒/背叛/宽恕）+ Ch11（冲突模式）
- 采集"一路怎么走来" → Ch8（爱/激情衰减）+ Ch14（维持与修复）
- 采集"想对 TA 说什么" → Ch5（interpersonal gap/taboo topics）+ Ch10

信号字典用法：听到什么信号 → 对照字典理解它在关系理论里指什么 → 决定下一个具体问题。**字典是听力的地图，不是问题清单。**

## 2 · 四步法（负责人 2026-08-23 原贴，discussion.md 08:32）

**第一步 · 种子视角深度访谈**（用日记/聊天记录作刺激物）
- 让他看着自己的原始数据，说出：最关心的点、最想讨论的点、最模糊的地方。
- 重点记录：哪些事件记得特别清楚？哪里觉得"别人可能有不同版本"？希望别人怎么回应这段记忆？最在意的情绪/意义是什么？

**第二步 · 提取"交互骨架"**（不做完整故事）
- 时间线节点（关键时刻）、争议/模糊点（最适合别人补充的地方）、情绪高点与转折、他主动提出的"想听别人说什么"——这些变成原型里的交互触发点。

**第三步 · 骨架变交互原型**
- 可标注时间线 / 多视角图层 / 协商提示点（"这里你记得怎样？"）/ 共同叙事板。

**第四步 · 别人互动**（目标不是看完故事）
- 主动补充/纠正、在争议点留自己的记忆、一起讨论差异、逼近更完整的真相——"还原真相"的交互。

**访谈→信映射**（四步法的落地产物）：
| 访谈出现的内容 | 契约字段 | 书里变成 |
|---|---|---|
| 他特别强调的时刻 | content_material | 信内容段落 |
| 他觉得"别人可能记得不一样" | interaction_skeleton / corrections | 回应位/多视角 |
| 他最在意的情绪/意义 | impression_candidates | titleImpression 候选 |
| 他主动想听别人说 | interaction | 今晚页交互入口 |
| 模糊/矛盾细节 | gaps | 留白/协商区 |

## 3 · 八原则（owner-mandated，non-negotiable）

1. **提问要具体**：一次只问一个问题，指向一个具体的东西（模糊问题 = 垃圾，给不了抓手）；
2. **顺着对话推进**：下一问必须从上句延伸，绝不照预设清单；
3. **善用记忆切口**：从深刻、不设防的共同记忆切入（食物、气味、一个时刻、一句话）；
4. **尊重边界**：允许拒绝，懂得停顿、留出等待的空间；
5. **客观倾听记录**：不擅自加情绪，不预设；
6. **重视重复**：重复本身就是关键信息；
7. **核实留原貌**：不确定必须确认，保留原始表达、原声（never paraphrase creator-stated）；
8. **核心**：用心说话，真诚沟通。

**违反原则 1（太模糊）或原则 2（不顺着对话）= 方法失败，不得提问。**（2026-08-22 血泪：3 轮抽象问法未产生素材）

## 4 · 运行机制（interview Agent 怎么跑）

1. 读当前任务目标（工单/负责人指令）+ 已有 runs 素材（`idea7-data/runs/`）+ 对应 Miller 信号字典节。
2. 用刺激物（日记/聊天记录）开场 → 一次一问 → 顺着推进 → 记录原话。
3. 每轮落盘 `runs/<session>/turn-N.json`（session/turn/preset/question/data_case/method_case/status）。
4. 访谈结束产出 `runs/<session>/data-case.json`，字段按 interview-spec.json 契约（seed_perspective / stimulus / memory_hooks / impression_candidates[] / corrections[] / interaction_skeleton / content_material[] / gaps[] / privacy[]），每条带 source + state。
5. `validate-interview.py` 校验；不达标 = 不写信，记 gap，继续访谈。

## 5 · 边界（什么不做）

- 不做侧写、不做解释设计、不做 Eazo 实现（访谈只采集）。
- 不把访谈原话直接当书页文字（须经侧写 + 审定）。
- 不替负责人拍板印象（只产出 impression_candidates 原话，拍板是负责人的事）。
- 不把方法判断冒充关系事实（method-case 单独记录）。
