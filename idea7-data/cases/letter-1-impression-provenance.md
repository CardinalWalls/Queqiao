# 信 1 印象句候选 · provenance 对照表（2026-08-24）

> 用途：把"信 1 的 titleImpression 用哪一句"这件事，按 DATA-IDENTITY-PROVENANCE 模型的最小字段摆出来。每条候选 = source_record_id + 原文 + 章节定位 + state + 是否原话。直接点开这一份就能比对，不需要再翻 blob。
> 这是 SOP 第 ①②③ 步的最小案例产出。

## 三句候选（来自 `idea7-data/db/blob/interview-v1.original.md`）

### 候选 A · §58（blob 原话）

- `source_record_id`：`src:blob:interview-v1.original.md:§58`
- 原文："我们相当于各自都觉得自己是个怪胎，可在这种情况下，依然谈得下去。"
- 定位：blob 第 58 行，标注为受访者对三种候选概括的反驳/澄清原话
- `state`：`observed`（从原始证据观察到）
- 是否原话：**是**（blob 第 58 行原文）
- 上下文：受访者说这段关系"跟我们实际的关系没有直接关联"，是 agent 给候选后他的澄清

### 候选 B · §69（blob 中的"暗线"）

- `source_record_id`：`src:blob:interview-v1.original.md:§69`
- 原文："我们各自都觉得自己是个怪胎，在一个得不到外部见证、又无法真正共处、未来不确定的处境里，却依然把这段真实的关系认真地谈了下去。"
- 定位：blob 第 69 行，agent 自己标注为"浮现中的、尚未定型的暗线（仅记录，不作定论）"
- `state`：`observed`（从原始证据观察到）
- 是否原话：**不是原话**——这是 agent 对 §58 的扩展改写版本，加了"得不到外部见证/无法真正共处/未来不确定"处境细节
- 你 2026-08-24 原话："这是一个原话的改写"

### 候选 C · 嘱托（blob 原话）

- `source_record_id`：`src:blob:interview-v1.original.md:§98`
- 原文："不要输给自己。你可以输给命运、输给任务，但不要输给自己。"
- 定位：blob 第 98 行，她（英扎）在丽江分别时对他说的话（嘱托句原话）
- `state`：`declared`（她原话；非受访者本人说）
- 是否原话：**是**
- 上下文：blob §106/§118 记录受访者认为这句"好，保留"但"不够凝练、有点爹味/娘味、不是抓手"

## 三句之间的派生关系

```
A (§58 原话) ──agent 扩展改写──> B (§69 暗线)
B 的处境细节（外部见证/无法共处/未来不确定）不是受访者当时说的，
是 agent 整理时填充的——所以 B 不是 A 的真原话。
```

## 校验（按 DATA-IDENTITY-PROVENANCE §4 校验规则）

| 校验项 | A | B | C |
|---|---|---|---|
| `source_record_id` 可 resolve 到 blob | ✅ blob 第 58 行 | ✅ blob 第 69 行 | ✅ blob 第 98 行 |
| 是否原话（你 2026-08-24 的校正标准） | ✅ 是 | ❌ 是 A 的改写 | ✅ 是 |
| `state` 是否准确 | ✅ observed | ⚠️ 应该是 `derived`（agent 改写）而非 `observed` | ✅ declared |
| 能否进书（verified 才可） | ❌ 未审定 | ❌ 是改写 | ❌ 未审定 |

## 你之前说"印象句我早就指定了"——可追溯的候选

按上面 provenance 严格筛，**只有 A 和 C 是受访者本人原话**。但：
- A（"各自都觉得自己是个怪胎…依然谈得下去"）来自 §58 —— 是他对"你们关系最核心处境"的反驳/澄清，不是对"印象句"的指定
- C（"不要输给自己…"）是她对他的嘱托，不是他对这段关系的解释

所以**"印象句"在 blob 里没有一条由受访者明确指定为"我对这段关系的印象"的原话**——你之前说"早就指定了"，按严格 provenance 追踪，目前三库里找不到对应记录。

## 这份对照表能让你做的事

- 点开看三句的真实出处和是否原话，自己裁决信 1 的 titleImpression
- 裁决后告诉结果，我去按 SOP 第 ⑦ 步填 tabular，第 ⑩ 步走 pages-content → validate → render

---

`git log --grep "provenance"` 找这份对照表的提交；`git show HEAD` 看完整 diff
