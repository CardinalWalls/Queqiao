# 交互模型与状态机（Interaction Model & State Machine）· 草案 v1

> 状态：**draft，待项目负责人审定**。
> 配套：`RELATIONSHIP-MODEL.md`（关系模型）、`PITCH.md`（PPT 讲稿）、`SIDEWRITE-PLAN.md`（侧写）。

---

## 1 · 核心原则

1. **有具体消息的单元 vs 没有具体消息的单元，分开处理**：
   - 有聊天记录 → 脱敏后作引用，重点是**注解与旁白**；
   - 无聊天记录（靠访谈/口述）→ **侧写**呈现，明确标注"回忆/口述"。
2. **背后有完整数据模型 + 状态机**——不是静态页，每个单元有状态。
3. **她可参与**：她看到**表象**；她 Remix 时看到**背后数据**（ID / 解释过程 / 状态）。
4. **一来一回**：她回应/重做 → 状态更新 → 回写模型 → 书继续长。

---

## 2 · 两条输入路径（有消息 / 无消息）

```
┌─────────────────────────────────────────────────────┐
│ 路径 A：有具体消息（聊天记录）                         │
│   微信聊天记录（详细底稿）                             │
│     → 脱敏（open/alias/mask/redact）                 │
│     → 引用 + 注解 + 旁白                             │
│     → ContentItem (source: 'chat')                   │
│   重点：原文的"引用"与独立授权的"注解/旁白"           │
├─────────────────────────────────────────────────────┤
│ 路径 B：没有具体消息（访谈/口述）                      │
│   我的口述解释（大部分）                              │
│     → 访谈（interview Agent 采集 + 结构化）          │
│     → 侧写（去隐私 + 转可读表达）                    │
│     → ContentItem (source: 'oral-interview')         │
│   明确标注"回忆/口述"                                 │
└─────────────────────────────────────────────────────┘
          ↓ 汇入同一个数据模型
     RelationshipModel.content
```

---

## 3 · 状态机（单元生命周期）

每个 ContentItem / Unit 有一个状态：

```mermaid
stateDiagram-v2
    [*] --> draft: 素材进入（chat 或 oral）
    draft --> structured: 访谈/结构化完成
    structured --> sidewritten: 侧写完成
    sidewritten --> pending_review: 待审定
    pending_review --> approved: 负责人审定
    approved --> published: 进入书（Eazo 渲染）
    published --> sent_to_her: 发给她
    sent_to_her --> awaiting_response: 她打开、看现状
    awaiting_response --> her_remixed: 她 Remix / 回应
    her_remixed --> sidewritten: 她的理解再经侧写
    her_remixed --> published: 她补充的内容合入
    her_remixed --> sent_to_her: 回传给她（继续）
```

状态枚举：

```ts
type UnitState =
  | 'draft'            // 素材进入
  | 'structured'       // 访谈/结构化完成
  | 'sidewritten'      // 侧写完成
  | 'pending_review'   // 待审定
  | 'approved'         // 负责人审定
  | 'published'        // 进入书
  | 'sent_to_her'      // 发给她
  | 'awaiting_response'// 她打开、看现状
  | 'her_remixed'      // 她 Remix / 回应
```

**关键不变量**：
- `sidewritten` → `pending_review` → `approved` 之前，不得进入 `published`（**未审定内容不得上封面/正文**）；
- 每次状态转换记入 `history`（可追溯）；
- 她的 Remix 产物也要经侧写（`her_remixed → sidewritten`）。

---

## 4 · Remix 数据可见性

- **表象**（她打开书看到的）：侧写后的文字、画面、化名、交互问题。
- **背后数据**（她 Remix 时看到的）：每个单元的 ID、解释过程（source / state / history）、refs、privacy——证明这不是静态页，是可被继续编辑的数据作品。

```
她打开 → 表象（approved 的内容）
   ↓ Remix
她看到背后 → { id, source, state, history, refs, privacy }
   ↓ 她输入她的理解
新内容 → 状态 her_remixed → 再经侧写 → 合入模型
```

---

## 5 · 交互单元的形态（Eazo 展示）

### 5.1 有消息单元（示例形态）
- 引用一段脱敏聊天文字（mask 部分打码）；
- 注解/旁白展开（独立授权）；
- 时间/主题标注。

### 5.2 无消息单元（示例形态）
- 明确标注"回忆/口述"；
- 侧写后的处境与情感呈现；
- 可留她的回应位（可选，非默认）。

### 5.3 交互问题（邀请她判断）
例如"三个计划"单元：
- 我今晚在做的事（鹊桥 / 晚安黑客松 / 学 DSH / 申请西班牙 / 找工作 / 网站 / 三个月 3000 给黎萍买礼物）；
- 问：**"你觉得，这是不是对那三个计划的回应？"**
- 她的回答 → 状态 her_remixed → 更新。

---

## 6 · 待审定项

1. 状态机是否有缺漏的状态 / 多余的状态？
2. "有消息 vs 无消息"两路径的呈现差异是否符合你的预期？
3. Remix 数据可见性：她应该看到多少背后结构（全量 vs 部分）？
4. 交互问题的形态（5.3）是否就是你要的"直接让她回应"的方式？
