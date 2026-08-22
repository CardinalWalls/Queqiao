# 关系模型（Relationship Model）· 草案 v1

> 状态：**draft，待项目负责人审定**。这是《1001 个晚安》背后数据结构的严肃建模——不是随笔，不是比喻，是可校验的数据模型。
> 配套：`INTERACTION-MODEL.md`（交互/状态机）、`PITCH.md`（PPT 讲稿）、`SIDEWRITE-PLAN.md`（侧写）。

---

## 0 · 建模原则

1. **每个实体 / 事件 / 内容有 ID**——可引用、可校验、可被 Remix 指向。
2. **有解释过程**——这条数据怎么来的：来源、状态、确认/校正。区分"事实 / 我的解释 / 假设 / 待确认 / 被校正"。
3. **Zod 严格校验**——不变量：ID 唯一、refs 不悬空、隐私合法。**JSON 不够**，运行时必须校验。
4. **数据分开**（对应 P2 insight 3）：**已解释 vs 未解释/说不出口**——只有已解释的部分能进书。
5. **她可参与**：她看到表象，Remix 时看到背后数据。
6. **隐私是机制**：per-item 四级（open / alias / mask / redact），渲染层展开，源数据始终脱敏。

---

## 1 · 模型总览

```
RelationshipModel
├── meta          版本 / schemaVersion / 最后更新
├── people        参与者（化名）
├── situation     当前处境（时差 / 城市 / 工作生活）
├── timeline      时期与结算单位
├── topics        正在讨论的话题
├── events        正在讨论的经历的事件（带 ID）
├── challenges    正在面临的课题
├── interpretations  对整段关系的解释（我的解释方式）
├── feelings      正在面临的问题和感受
└── content       书的元件条目（引用以上实体）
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
