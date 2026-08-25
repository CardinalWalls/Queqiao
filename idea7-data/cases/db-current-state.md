# 三库当前状态·事实抄录（2026-08-24）

> 用途：把三库里每条数据按字段原样摘录，让你能直接看到 source 是 `creator-stated` 还是 `interview:runs/interview-v1/data.json §97-98` 这种自由文本，state 是 confirmed/candidate，节点 id 是 me 还是 ent:person:me。**不产出新设计文档，只抄现状。**

---

## 1 · blob（4 文件 · 已归档宣告"原话不可信"，仍在这）

| 文件 | 状态 | 内容摘录 |
|---|---|---|
| `core-understanding.json` | confirmed-by-creator 2026-08-22 | what_flows_daily / why_not_separated / what_this_book_is / context_facts |
| `identity-and-now.json` | confirmed-by-creator 2026-08-22 | 化名（夏纳/英扎）、城市时区、现状行动清单 |
| `interview-turn1.json` | candidate-data-only | 三个计划校正（不是事实清单=告别记忆+关系解释）+ 今晚=回应+ 交互指令 |
| `interview-v1.original.md` | Eazo 归档版（文件头明示"不再权威"）| §58 / §69 / §98（见 cases/letter-1-impression-provenance.md）|

---

## 2 · tabular · fields.json（15 字段·8/22 后未维护）

### 2.1 每字段的 source 字符串（原样）

```
people.me.alias             → creator-stated
people.her.alias            → creator-stated
people.me.city              → creator-stated
people.her.city             → creator-stated
timezone.offset             → creator-stated
current-actions             → creator-stated（runs/identity-and-now）
three-plans.representation  → creator-stated（runs/idea7-interview-turn1）
tonight.responds-to-plans  → creator-stated（runs/idea7-interview-turn1）
period.chongqing            → eazo-archived（blob/interview-v1.original.md §1）
period.study-application   → eazo-archived（blob §1）
period.long-distance-1      → eazo-archived（blob §1）
period.lijiang             → eazo-archived（blob §1）
period.long-distance-2      → eazo-archived（blob §1）
candidate-theme             → eazo-archived（blob §2，标注『可能，仅记录，不作定论』）
plans.spain                 → creator-stated（current-actions 内）
```

**结论**：**全部 15 条 source 都是自由文本**——`creator-stated`、`eazo-archived（blob §1）`、`creator-stated（runs/identity-and-now）` 这些字符串没有可解析的 `src:` 前缀，无法用代码校验"这条数据从哪条原始证据来"。"runs/identity-and-now" / "runs/idea7-interview-turn1" 这两个 run 现在在归档目录里，原路径已断。

### 2.2 tabular · interpretations.json（3 行·确认状态）

| id | value | source 字符串 | state |
|---|---|---|---|
| `int-entrust-words` | 这是她对我的嘱托、对我的期待 | `interview:runs/interview-v1/data.json（丽江嘱托素材 §97-98）+ p2-impressions 侧写` | confirmed |
| `int-lijiang-memory` | 丽江分别=告别时刻的嘱托与期待 | `interview:runs/interview-v1/data.json（丽江/贵州分别单元）` | confirmed |
| `int-fulfillment` | 我通过书向她展示我在履行约定，请她看、问她怎么看 | `interview:runs/identity-and-now/data-case.json + runs/idea7-interview-1787408204400/data-case.json` | confirmed |

### 2.3 tabular · relations.json（8 条边·material→interpretation→sidewrite 派生链）

| id | from → relation → to | state | source 字符串 |
|---|---|---|---|
| `rel-3plans-int` | mat-three-plans-raw → derives-from → int-three-plans | confirmed | creator-stated 2026-08-22 |
| `rel-3plans-side` | int-three-plans → derives-from → side-tonight-question | confirmed | creator-stated |
| `rel-movie-A` | mat-movie-0403 → derives-from → int-movie-A | candidate | chat-2026-04-03 |
| `rel-movie-B` | mat-three-plans-raw → derives-from → int-movie-B | candidate | chat-2026-04-03 |
| `rel-movie-side` | int-movie-A → derives-from → side-movie-waiting | pending | 待做 |
| `rel-movie-side2` | int-movie-B → derives-from → side-movie-waiting | pending | 待做 |
| `rel-her-commit` | mat-three-plans-raw → commitment-of → her | confirmed | interview（嘱咐原话） |
| `rel-me-commit` | mat-three-plans-raw → commitment-of → me | confirmed | creator-stated（回应行动） |

### 2.4 tabular · component-entity.json（3 条多对多映射）

| id | component | entity | role |
|---|---|---|---|
| m1 | comp-we-impressions | int-freak（怪胎句）| 句1 |
| m2 | comp-we-impressions | int-entrust-words（嘱托句）| 句2 |
| m3 | comp-we-impressions | int-third（**第三句待访谈采集**）| 句3 |

注意：m1 的 entity 是 `int-freak`，**不是** `ent:person:her` 这种 entity_id 命名。m3 的 `int-third` 标注"待访谈采集"。

---

## 3 · graph · nodes.json（25 节点）

### 3.1 节点 id 风格（关键事实）

所有节点 id 都是**短串**，不是 `ent:<type>:<slug>`：

| 节点 | id | kind |
|---|---|---|
| 我 | `me` | person |
| 她 | `her` | person |
| 重庆相恋 | `period-chongqing` | period |
| 陪申请留学→差点分手→她出发 | `period-study` | period |
| 异地第一年 | `period-ld1` | period |
| 丽江一个月 | `period-lijiang` | period |
| 异地第二年·现在 | `period-ld2` | period |
| 申请西班牙 | `plan-spain` | plan |
| 找工作 | `plan-job` | plan |
| 做个人网站 | `plan-site` | plan |
| 三个月存 3000 给英扎买礼物 | `plan-gift` | plan |
| 丽江/贵州分别时的嘱托 | `event-farewell` | event |
| 她定下三个计划 | `event-three-plans` | event |
| 今晚做的事 | `action-tonight` | event |
| 原话：三个计划=告别记忆+一种解释+今晚=回应 | `mat-three-plans-raw` | material |
| 解释：三个计划=告别记忆+对关系解释+今晚=回应 | `int-three-plans` | interpretation |
| 侧写：今晚页问「你觉得这是不是对那三个计划的回应？」 | `side-tonight-question` | sidewrite |
| 原话：04-03 约片来回 | `mat-movie-0403` | material |
| 解释 View A：任务未达成被忽视 | `int-movie-A` | interpretation |
| 解释 View B：陪伴意愿在场 | `int-movie-B` | interpretation |
| 侧写（待做）：看电影单元 | `side-movie-waiting` | sidewrite |
| 嘱托句「可以输给命运…」| `entrust-words` | topic |
| 我的计划/履行 | `plan-fulfillment` | plan |
| 她的那一面（今晚页交互位）| `her-side-tonight` | slot |
| 今晚页（页面槽位）| `tonight` | slot |

**事实**：节点 id 是 `me` / `her` / `period-chongqing` / `event-farewell` 这种**短串**，没有 `ent:person:me` 这种规范化前缀。entity_id 命名约定**目前不存在**。

### 3.2 graph · projection.json（19 槽位 + 20 投影边）

projection.json 里 `slot:*` 是页面槽位节点（19 个：cover.title / cover.subtitle / cover.situation / cover.gameplay / we.people[0].alias / we.people[0].city / we.people[0].timezone / we.people[1].alias / we.people[1].city / we.people[1].timezone / tonight.goal 等）。

注意：projection.json 自己是"主体 → 页面槽位"的映射图；**nodes.json 里那 25 个节点 + 19 条边是关系图**，**不重叠**——25 节点里没有 slot:*，19 个 slot 在 projection.json 里。

### 3.3 graph · 19 条边（原样 source 字段）

全部 source 是自由文本枚举，不是 `src:` 引用：

```
involves / contains / occurs-in / 发生于 / 异国恋关系 / 回应 / belongs-to
source: creator-stated | eazo-archived | interview | design
```

每条边的 source 是 `creator-stated` / `eazo-archived` / `interview` / `design`——无法解析到具体 blob 行号或 runs/turn-N。

---

## 4 · 三库之间的"硬链"现在有没有？

| 检查项 | 现状 |
|---|---|
| tabular.fields.source → blob 真实段落 | ❌ 自由文本，不可 resolve |
| graph.edges.source → blob 真实段落 | ❌ 自由文本枚举 |
| graph.nodes.id → entity_id 命名 | ❌ 短串，没有 ent: 前缀 |
| blob → tabular → graph 的可追溯链路 | ❌ 无 |

**三库之间没有可机器校验的硬链**。这是数据混乱的实际内容。

---

## 5 · 触发：访谈机制如何产出 + 三库如何接住

访谈 child 的 turn-N.json 当前存：`session / turn / preset / question / data_case / method_case / status`（schema 在 interview-method skill）。
访谈 data-case.json 当前 schema 必填：`seed_perspective / stimulus / memory_hooks / impression_candidates[] / corrections[] / interaction_skeleton / interaction / content_material[] / gaps[] / privacy[] / sources[]`。

`interview-spec.json` 字段和 `tabular.fields.json` 字段**没有一一对应关系**——访谈 data-case 怎么变成 tabular 行，没有规则。`validate-interview.py` 检查访谈契约，不检查三库一致。

**所以访谈产出落不进三库**——不是字段缺失，是"落进去的规则"没建。
