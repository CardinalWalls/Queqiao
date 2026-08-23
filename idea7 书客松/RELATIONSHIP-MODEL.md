# 关系模型（Relationship Model）· 草案 v1

> 状态：**draft，待项目负责人审定**。这是《1001 个晚安》背后数据结构的严肃建模——不是随笔，不是比喻，是可校验的数据模型。
> 配套：`INTERACTION-MODEL.md`（交互/状态机）、`PITCH.md`（PPT 讲稿）、`SIDEWRITE-PLAN.md`（侧写）。

---

## 0b · 模型层约束（负责人 2026-08-23 定，原话 verbatim + 提炼）

> 来源：pitch-comm 焦点讨论卡 P1-hook 落卡原话（idea7-data/pitch/cards.json，P1-hook.statements）。
> 状态：**约束已记录，逐条落实中**。任何建模改动不得违反本节。

1. **模型有名字**；它**在访谈层有一个状态**，**在最终的书籍里有一个状态**——两个状态都是"我反复会调整的"。
   - 提炼：模型 = 命名实体；同一份关系数据，在**访谈层**与**书籍层**各有一个可见状态，两者都会被反复调整，不是一次成型。
2. **中间有数据流转的关系链条**。
   - 提炼：访谈 → 结构化 → 侧写 → 书籍，每一站是可追踪的链条（对应三库 + 状态机）。
3. **访谈是授权的唯一入口**。
   - 提炼：数据只能经访谈（interview Agent 采集）进入模型；聊天底稿、Eazo 归档等只是素材，不直接成为模型数据。
4. **单元唯一**："没有其他单元，这是唯一我认同的。"
   - 提炼：单元（Unit）的集合不是多类型堆叠；负责人目前只认同一个单元形态（具体指哪个——待澄清：嘱托单元？看电影单元？）。
5. **丽江缺口**："丽江为什么没有注册到这个模型里"
   - 现状核对：interpretations 有 `int-lijiang-memory`（confirmed，dest: timeline.periods）；graph 有 `period-lijiang` / `event-farewell` / `entrust-words` 节点；book-preview 有"丽江，一个月"时期。**但模型/书层是否完整注册（ID、解释过程、单元、可见性）待逐层核对。**
6. **模型生命周期待定**："这个模型怎么才算建立过，建立好了？我之后我怎么建立下一个模型？我们的书籍和访谈怎么继续？"
   - 提炼：需要定义"模型建立成功"的标准、下一个模型如何建立、书籍与访谈如何持续——生命周期未闭环。
7. **层间隔离（防瞎改）**："从访谈层、从数据层，我能不能看到这个模型？如果我从书籍层改了，我要进行它优化，那它会不会瞎改？"
   - 提炼：模型必须可从访谈层/数据层**查看**；书籍层是 View，对其改动（她 Remix / 优化）必须**可追溯、可校验、不反向污染源数据**——防"瞎改"。

**落实清单**（本节约束 → 文档位置）：
| 约束 | 落实处 |
|---|---|
| 模型有名字 + 双状态 | §1 模型总览（新增 name + 双状态视图） |
| 数据流转链条 | §0 建模原则 + DATA-STORE §4 |
| 访谈唯一入口 | §0 建模原则 + INTERACTION-MODEL §2 路径 B |
| 单元唯一 | §2.3 Unit（待澄清后定稿） |
| 丽江缺口 | §6 待审定项 + 数据层逐层核对 |
| 生命周期 | §6 待审定项（新增） |
| 层间隔离 | §0 建模原则 + INTERACTION-MODEL §3 状态机 |

---

## 0 · 建模原则

1. **每个实体 / 事件 / 内容有 ID**——可引用、可校验、可被 Remix 指向。
2. **有解释过程**——这条数据怎么来的：来源、状态、确认/校正。区分"事实 / 我的解释 / 假设 / 待确认 / 被校正"。
3. **Zod 严格校验**——不变量：ID 唯一、refs 不悬空、隐私合法。**JSON 不够**，运行时必须校验。
4. **数据分开**（对应 P2 insight 3）：**已解释 vs 未解释/说不出口**——只有已解释的部分能进书。
5. **她可参与**：她看到表象，Remix 时看到背后数据。
6. **隐私是机制**：per-item 四级（open / alias / mask / redact），渲染层展开，源数据始终脱敏。
7. **访谈是唯一授权入口**（模型层约束 ③）：数据只能经访谈进入模型；聊天底稿/Eazo 归档只是素材，不经访谈不得成为模型数据。
8. **层间隔离**（模型层约束 ⑦）：书籍层是 View——她 Remix / 优化只改 View 与解释版本，不反向污染 blob/tabular 源数据；每次改动记入 history。
9. **模型有名字 + 双状态**（模型层约束 ①）：模型是命名实体；同一份关系数据在访谈层与书籍层各有一个可见状态，均反复调整。

---

## 1 · 模型总览

```
RelationshipModel（命名实体，如 "鹊桥 · 1001 个晚安"）
├── meta          版本 / schemaVersion / 最后更新 / 模型名字
├── people        参与者（化名）
├── situation     当前处境（时差 / 城市 / 工作生活）
├── timeline      时期与结算单位
├── topics        正在讨论的话题
├── events        正在讨论的经历的事件（带 ID）
├── challenges    正在面临的课题
├── interpretations  对整段关系的解释（我的解释方式）
├── feelings      正在面临的问题和感受
└── content       书的元件条目（引用以上实体）

双状态视图（模型层约束 ①）：
  访谈层状态（Interview State）——素材经访谈采集、结构化、确认/校正的状态；
  书籍层状态（Book State）——内容经侧写、审定、发布、发送、她 Remix 的状态；
  中间 = 数据流转链条（访谈 → 结构化 → 侧写 → 书籍 → 她 Remix → 回写），每一站可追踪。
```

---

## 2 · 实体定义（草案）

### 2.1 people（参与者）

```ts
Person {
  id: string            // 唯一，如 "her" | "me"
  kind: 'person'
  alias: string         // 化名，如 "黎萍"（下游用化名，不写真名）
  city: string          // 城市
  identityLine: string  // 一行身份
  privacy: 'open' | 'alias'
}
```

### 2.2 situation（当前处境）

```ts
Situation {
  id: string
  timezone: { mine: string; theirs: string; offsetHours: number }
  status: string        // 当前工作/生活状态（一句话）
  updatedAt: string
}
```

### 2.3 timeline（时间轴：时期与结算单位）

```ts
Period {
  id: string            // 如 "chongqing" | "study-application" | "long-distance-1" | "lijiang" | "long-distance-2"
  label: string         // 时期名
  order: number
  summary: string       // 概览（经侧写）
  units: Unit[]         // 结算单位（"一夜"）
}

Unit {
  id: string
  periodId: string      // ref → Period
  theme: string
  when: string          // 可模糊时间
  alignment: string     // 我们如何对齐（侧写后）
  meaning: string       // 一句诚实的理解（侧写后）
  herResponse?: string  // 她的回应位（可选，非默认）
  privacy: Privacy
}
```

### 2.4 topics（正在讨论的话题）

```ts
Topic {
  id: string
  label: string
  status: 'active' | 'resolved' | 'parked'
  relatedUnitIds: string[]   // refs → Unit
}
```

### 2.5 events（正在讨论的事件，带 ID）

```ts
Event {
  id: string
  label: string
  when: string            // 可模糊
  what: string            // 发生了什么（事实层，侧写后）
  interpretation: string  // 我的解释（解释层）
  source: 'chat' | 'oral-interview' | 'her-remix'
  privacy: Privacy
}
```

### 2.6 challenges（正在面临的课题）

```ts
Challenge {
  id: string
  label: string               // 如 "申请西班牙" / "找工作" / "个人网站" / "三个月存 3000 给黎萍买礼物"
  owner: 'me' | 'her' | 'both'
  status: 'in-progress' | 'planned' | 'done'
  progress: string            // 走到哪一步（侧写后）
  relatedToUnitId?: string    // ref → Unit
}
```

### 2.7 interpretations（对整段关系的解释）

```ts
Interpretation {
  id: string
  text: string            // 我的解释方式（侧写后，可被对方回应的表达）
  evidenceRefs: string[]  // refs → Event/Unit/Challenge
  state: 'hypothesis' | 'confirmed' | 'corrected'
  history: Correction[]   // 解释过程：来源、确认、校正
}
```

### 2.8 feelings（问题与感受）

```ts
Feeling {
  id: string
  label: string
  note: string            // 感受（侧写后）
  privacy: Privacy
}
```

### 2.9 content（书的元件条目）

```ts
ContentItem {
  id: string
  type: 'moment' | 'recurring' | 'essay' | 'excerpt' | 'interview' | 'response'
  periodId?: string       // ref → Period
  privacy: Privacy
  refs: string[]          // refs → 以上实体
  text: string            // 侧写后的文字（唯一合法来源）
  annotation?: string     // 注解/旁白
  source: 'chat' | 'oral-interview' | 'her-remix'
}
```

---

## 3 · 隐私（Privacy）

```ts
type Privacy = 'open' | 'alias' | 'mask' | 'redact'
```

- `open`：原文可显示；
- `alias`：化名/中性描述；
- `mask`：模糊/打码气泡，可见部分来自**独立授权的旁白注解**，不从源数据反推；
- `redact`：占位，不显示。
- 渲染层展开（resolve 纯函数），源数据始终脱敏。

---

## 4 · 解释过程（provenance / evidence state）

每条"解释"类数据带：

```ts
type EvidenceState = 'source_material' | 'creator_stated' | 'confirmed' | 'hypothesis' | 'corrected' | 'unresolved'
```

- `source_material`：原始素材（未解释）；
- `creator_stated`：我说出的理解（未确认）；
- `confirmed`：已确认；
- `hypothesis`：有依据但未确认；
- `corrected`：被校正（保留历史）；
- `unresolved`：未知 / 待她确认。

**假设不会被静默提升为事实**。

---

## 5 · 校验（Zod，草案）

```ts
// 不变量：
// 1. 所有 id 全局唯一
// 2. refs 全部可解析（不悬空）
// 3. privacy ∈ {open, alias, mask, redact}
// 4. 被引用实体不可删除（Remix 守门）
// 5. 已解释 vs 未解释分开：content.text 必须来自侧写产物
```

示例 schema（草案，非最终）：

```ts
const Privacy = z.enum(['open', 'alias', 'mask', 'redact'])
const Ref = z.string().regex(/^[a-z][a-z0-9-]*$/)

const Person = z.object({
  id: Ref,
  kind: z.literal('person'),
  alias: z.string(),
  city: z.string(),
  identityLine: z.string(),
  privacy: Privacy,
})
// …（其余实体同理）
```

**说明**：这份是结构草案，供审定。定稿后由 Eazo 用 TypeScript + Zod 落地（对应 Eazo 侧 `lib/schema.ts`）。

---

## 6 · 待审定项

1. 8 个维度是否完整？缺哪维、多哪维？
2. ID 命名规则（`her` / `chongqing` / `event-001` 这种可读 ID 是否合适）？
3. 解释过程的证据状态枚举是否够？
4. 隐私四级是否够（还是需要别的档）？
5. `content` 的六类元件是否还是你想要的（还是形态由内容自然决定，不预设）？
6. **实例样例见 `SAMPLE-DATA.md`**——用真实信息（上海/杭州 vs 罗马、时差、化名）填出的关系模型实例 + 缺什么清单 + 「三个计划」单元样例。结构定稿前先审实例。
