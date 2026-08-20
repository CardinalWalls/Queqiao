# 鹊桥 MVP Proposal｜异国恋也可以说晚安

## 0. Proposal 摘要

鹊桥第一版不再尝试证明一个“任意 App 都可以接两个 Personal Agent”的通用协议。

第一版只做一个非常具体的体验：

> **每天睡前，两个人即使处在不同时间、不同状态、甚至其中一方已经离线，也能完成一次真正的“晚安”。**

这里的“晚安”不是一句定时播放的录音，而是一个每天发生的 **relationship heartbeat**：

- 它确认对方今天仍然在这里；
- 它把双方最新状态重新对齐；
- 它允许已经准备好的内容在正确时间继续发生；
- 它允许尚未准备好表达的内容继续留在自己的 Agent 内部参与思考；
- 它把这一晚双方发生过的互动重新写回两个 Personal Agent。

因此，“晚安”是之前架构里 **Entry** 的第一种具体形态。

```text
一天的生活
   ↓
不断产生状态 / 事件 / 未完成内容
   ↓
              晚安 Heartbeat
        ──────────────────
        两个人重新对齐一次
        ──────────────────
   ↓
这一晚继续发生的异步互动
   ↓
双方 Personal Agent context growth
   ↓
第二天
```

第一版不是“解决异国恋所有问题”。

第一版要证明：

> **如果 Personal Agent 能够跨过双方不同时在场的时间，把关系继续运行到第二天，那么异国恋里的“晚安”可以从一句消息变成一次完整的关系交接。**

---

# 1. 为什么从“晚安”开始

之前鹊桥一直围绕三个 friction：

1. **不知道对方现在是什么状态。**
2. **信息到了，但关系意义没有真正完成。**
3. **很多真正重要的变化发生在还不能直接说出口的时候。**

这三个 friction 并没有消失。

变化只在于：

过去我们从“问题发生了怎么办”出发设计产品。

现在从一个正面的、每天都会出现的体验出发：

> **今天结束的时候，我们能不能重新成为一次“我们”？**

这比单独设计冲突处理、情侣空间、信箱或者小游戏更集中。

异地关系研究本身也支持这个方向：关键不只是增加消息数量，而是对方是否被体验为理解、关心和回应，以及异步条件下如何继续共同生活、共同决策和保存积极经历。之前的研究综述已经把问题概括为一种存在于“我自己的世界”和“我们共同的关系”之间的异步协议。

比赛本身要求的也不是功能最多，而是“一个具体的人 → 一个真实需要 → 一个可用 Agent → 一次真实使用 → 对相似用户的价值验证”。

所以第一版可以非常小：

> **为黎萍做一个真正可以每天晚上使用的异步陪伴 Agent。**

---

# 2. Heartbeat 到底是什么意思

这里借用分布式系统里的 heartbeat，但不是技术意义上的机械 ping。

分布式系统里的 heartbeat 传递的信息通常很少：

```text
I'm alive.
```

但意义很大：

```text
这个节点仍然存在。
连接仍然有效。
系统还可以继续。
```

鹊桥的 relationship heartbeat 类似。

一句：

> “晚安。”

文本信息量很低。

背后可能意味着：

```text
我今天还记得你。
我知道现在是你的夜晚。
虽然我已经不在那里，
但我仍然给今天留下了一个结尾。
明天我们仍然会继续。
```

所以 Heartbeat 不是：

```text
每小时 cron 发一段固定录音
```

而是：

> **一个持续感知双方最新状态、允许真人预先留下内容、并能够根据夜里真实发生的事情继续调整的长程关系任务。**

---

# 3. 三个 friction 在“晚安”中如何重新出现

## Friction 1｜状态没有对齐

### 原问题

异地双方永远处在不同的一天里。

A 准备睡觉的时候，B 可能：

- 正在上班；
- 刚刚经历一件事情；
- 情绪很好；
- 非常疲惫；
- 已经睡着；
- 本来有空但没有处理关系的容量。

传统消息默认：

```text
我发送的时候
≈
你接收的时候
```

异地恋里这通常不成立。

### MVP 对应能力：Realtime Presence

双方 Personal Agent 持续维护各自最新状态。

因此 B 即使不在线，A 在晚安空间里仍可以和 **B 的 Agent 所代表的当前版本**发生有限的实时交互。

例如：

> “她今天怎么样？”

Agent 不应该假装自己就是黎萍。

它应该回答类似：

```text
她今天下午已经结束工作。
最后明确告诉我的状态是有些累，
但晚上的事情还没有更新。

你可以把今晚的东西留给她，
我不会把她未知的状态补成事实。
```

它提供的是：

> **presence through context**

而不是：

> impersonation。

---

# 4. Friction 2｜体验不能同时发生

### 原问题

A 想对 B 说晚安的时候：

A 可能已经睡了。

B 真正需要被陪伴的时候：

A 又可能根本不在线。

如果只是消息：

```text
A 提前录音
→ 定时 23:00 播放
```

这仍然是死内容。

### MVP 对应能力：Letter / Scheduled Heartbeat

A 可以提前留下：

- 一段语音；
- 一句话；
- 一个故事；
- 一张照片；
- 一个问题；
- 一个“小任务”；
- 一个晚安 ritual。

这些是真人创造的。

Agent 负责的是：

```text
什么时候应该出现？
现在还合适吗？
前一条发生以后，
下一条还应该按原计划继续吗？
```

所以：

```text
A creates content
       ↓
pending heartbeat
       ↓
等待 B 的夜晚
       ↓
两个 Agent 重新评估
       ↓
deliver / delay / adapt / cancel
```

---

# 5. 一个最关键的例子

假设 A 原本准备：

```text
23:00 Heartbeat #1
“今天辛苦了。”

00:00 Heartbeat #2
“差不多该睡啦。”

01:00 Heartbeat #3
“晚安，希望你已经睡着了 ❤️”
```

但 B 在 23:17 回复：

> “我其实睡不着。”

这时候：

```text
01:00
```

不能机械执行：

> “希望你已经睡着了 ❤️”

因为关系世界已经变化了。

两个 Personal Agent 应该同时知道：

```text
B 仍然醒着
+
B 刚刚主动说睡不着
+
之前的 bedtime plan 已经过期
```

于是 Heartbeat 可能转成：

> “那今晚不催你睡。要不要把今天最后一件想说的事情留在这里？”

这就是 Agent 的价值。

不是生成一句更漂亮的话。

而是：

> **计划能够被真实关系事件重新解释。**

---

# 6. Friction 3｜秘密不是“偷偷告诉对方”

这是这一版最重要的概念变化。

之前 SECRET 很容易被理解成：

> B 看不到，但 Agent 可以偷偷利用的一段信息。

第一版不要这样定义。

SECRET 更准确的含义是：

> **还不能形成一个可以交给对方的明确关系行动，但已经进入本人思考的一部分。**

例如：

```text
“我很担心她最近越来越依赖我。”

“我其实想告诉她，
今天那件事让我非常失望。”

“我想和她讨论下一次见面，
但现在说可能不合适。”

“我不知道我是不是想分手，
我只是现在非常累。”
```

这些都不是已经准备好的 Message。

也不是双方共同事实。

它们属于：

```text
PRIVATE WORK IN PROGRESS
```

---

# 7. 所谓“Secret”，第一版其实更像 Stack

因此这一层更适合叫：

> **Unfinished Stack**

里面放：

```text
还没说完的东西
还没想清楚的判断
暂时不能执行的意图
被延迟的动作
等待确认的计划
没有合适时机发送的内容
```

例如：

```text
STACK
│
├── Draft: 想谈下一次见面
│      state = not_ready
│
├── Concern: 最近支持不对等
│      state = private_reasoning
│
├── Letter: 一段晚安录音
│      state = ready_to_schedule
│
└── Question: 昨天她为什么突然不开心
       state = unresolved
```

这里发生的是：

```text
private thought
      ↓
discussion with my Agent
      ↓
still private
      ↓
形成明确意图
      ↓
human approval
      ↓
Heartbeat / Letter / conversation
```

所以：

> **秘密不是另一条偷偷运行的通信通道。**
>
> **它是关系行动产生之前的 staging area。**

---

# 8. 三个 Scope 现在可以重新命名

之前：

```text
Realtime
Event
Secret
```

现在可以保留这三个技术名字，但产品含义变得更清楚。

| Scope | 技术意义 | 晚安体验中的含义 |
|---|---|---|
| **Realtime** | 当前、可更新状态 | TA 现在是什么状态 |
| **Event** | 已经发生且被选入当前体验的具体 thread | 今天发生了什么 / 我为今晚留下了什么 |
| **Secret / Stack** | 私人未完成工作 | 我还没准备好交出去的东西 |

三个 Scope 不再是“数据库字段”。

它们对应的是三种不同时间状态：

```text
NOW
   Realtime

ALREADY HAPPENED
   Event

NOT READY YET
   Stack / Secret
```

这其实非常自然。

---

# 9. 晚安 Entry

之前架构里一直需要一个：

```text
Entry
```

但 Entry 太抽象。

现在第一版可以直接定义：

> **每晚一次 Night Entry。**

例如：

```text
Night Entry
2026-08-18

Start:
22:40 B local time

A latest state:
working / awake

B latest state:
tired / preparing for sleep

Prepared by A:
3 heartbeat items

Events happened:
23:00 B listened
23:17 B replied
00:00 heartbeat adjusted
00:24 B recorded voice
00:40 B said “好多了”
01:10 session quiet

End state:
B likely asleep
A offline

Result:
completed
```

这就是一晚完整的 episode。

---

# 10. “进入安息”是最终 outcome

第一版真正优化的指标不是：

```text
发送多少条消息
```

也不是：

```text
聊了多久
```

而是：

> **今天能不能结束。**

两个人经过一天各自不同的生活以后：

```text
还有没有未完成的紧急关系动作？
对方有没有被看见？
今天重要的东西有没有被接住？
需要明天继续的东西有没有留下来？
我们是不是可以暂时停止工作？
```

如果这些完成：

```text
Night Entry
→ settled
```

这就是“晚安”。

因此“晚安”不是一句话。

它是一种关系状态：

> **今天已经足够完整，可以进入安息。**

---

# 11. 第二天早上是这个产品最重要的 proof

这一晚如果只是：

```text
B 收到三段 A 的录音
```

还不能证明鹊桥存在。

最漂亮的地方发生在第二天。

假设 B 夜里：

```text
23:00 听 Heartbeat #1

23:17 回复
“我其实睡不着。”

00:00 原 Heartbeat 被取消，
生成新的陪伴方式

00:24 B 留下一段自己的语音

00:40 B：
“我现在好多了。”

01:10 没有继续互动
```

第二天 A 醒来。

A 的 Hermes 不应该只报告：

> “B 昨晚收到了 3 条消息。”

它应该已经形成：

```text
昨晚 B 是怎样进入你留下的东西的

B 对什么产生了回应

哪一个原计划被改变

B 主动增加了什么

有哪些内容没有继续

这一晚最后在哪里结束
```

与此同时 B 的 Hermes 也已经形成：

```text
昨晚我是怎样被陪伴的

哪一个东西对我有效

哪些东西让我没有压力

我主动留下了什么

我最后是什么状态

还有什么需要今天继续
```

**这是整个 MVP 最核心的 Agent-native proof。**

两个 Agent 都发生了 context growth。

---

# 12. 两边的 Memory 不能是同一份总结

这一点继续保留之前架构的原则。

同一个 Night Entry：

```text
night_2026_08_18
```

A 和 B 都拥有。

但不是一个中央关系数据库说：

> “昨晚的真相是……”

而是：

```text
Night Entry ID
       │
   ┌───┴────┐
   ▼        ▼
Hermes A   Hermes B

A version   B version
```

例如 A 记：

> B 在第一段之后主动说自己睡不着，因此后续 bedtime plan 被调整。B 最后告诉我“好多了”。

B 记：

> 我昨晚本来睡不着。A 留下的东西没有要求我立刻回应，我后来主动录了一段话，最后感觉好多了。

共同的是：

```text
发生过哪些可确认事件
```

不同的是：

```text
这段经历对我意味着什么
```

这和此前研究里坚持的“私人版本 / 已分享版本 / 共同确认状态不能混成一份关系真相”是一致的。

---

# 13. 人与 Agent 的实时沟通

第一版其实存在两种完全不同的通信。

## 通信 A：Human ↔ Personal Agent

这是实时的。

例如 B 夜里可以问：

> “他今天是不是很累？”

> “他为什么没有继续发？”

> “他之前有没有说过今天要早睡？”

Agent 根据被允许的上下文回答。

它的作用是：

> **在真人不在的时候提供 continuity。**

---

## 通信 B：Human ↔ Human through asynchronous artifact

这是 Letter / Heartbeat。

它一定保留真人作者。

例如：

```text
A 录的一段声音
A 写的一句话
A 选的照片
A 留下的问题
```

Agent 不应该把所有关系内容替换成 AI 文案。

Agent负责：

```text
timing
routing
state adaptation
continuation
memory
```

人负责：

```text
relationship meaning
```

---

# 14. Agent ↔ Agent 是第三层通信

在这两个用户层通信后面，还有：

```text
Hermes A ↔ Hermes B
```

它负责让一次 Heartbeat 不成为机械定时任务。

例如执行 #2 前：

```text
Hermes A:
“我原计划现在播放第二段。”

Hermes B:
“B 刚刚告诉我她仍然醒着，
并主动说自己睡不着。”

Hermes A:
“原内容已经不适合。”

→ cancel / transform
```

因此：

> **Human message 是信件；Agent communication 是调度与连续性协议。**

两者不能混在一起。

---

# 15. Heartbeat 是一个长程任务，而不是 Cron

一个很关键的产品判断：

```text
cron:
00:00 → send message
```

不是 Agent。

真正的 Heartbeat Task 应该有：

```text
goal
current state
pending actions
trigger condition
latest relationship events
approval boundary
completion condition
```

例如：

```text
HEARTBEAT TASK #20260818

Goal:
陪 B 完成今晚，不要求同步在线

Prepared content:
3 items

Current state:
ACTIVE

Next candidate:
Heartbeat #2

Execution rule:
after 00:00
AND B still awake
AND no conflicting newer event

Human approval:
A has approved original content

Adaptation:
allowed for timing
not allowed to fabricate A-authored speech

Stop when:
B says goodnight
OR inferred asleep with high confidence
OR B asks to stop
OR local quiet window reached
```

它是一个真正跨越数小时的 Agent task。

---

# 16. Stack 和 Heartbeat 的关系

所有东西并不是一产生就执行。

流程应该是：

```text
PRIVATE STACK
    │
    │ 与自己的 Agent 讨论
    ▼
INTENTION
    │
    │ 真人批准
    ▼
READY
    │
    │ timing / condition
    ▼
HEARTBEAT TASK
    │
    │ interaction
    ▼
NIGHT ENTRY
    │
    ▼
MEMORY
```

因此以前那种：

> “不能直接发给对方的消息”

这一概念不需要删除。

只是含义改变了。

它不再是一个神秘的 Relationship Mail。

它只是：

> **一件尚未跨过执行边界的关系工作。**

---

# 17. MVP 的桌面体验

当前工程目标不需要：

```text
Eazo
iOS
通用 App 协议
Marketplace
任意情侣小游戏
```

第一版直接：

```text
Mac A
Hermes A + Queqiao client

Mac B
Hermes B + Queqiao client
```

这是最容易证明真实两个独立 Personal Agent 的方案。

界面甚至可以非常简单。

---

# 18. A 端

白天/晚上看到：

```text
Tonight with B
────────────────

B 的夜晚：23:00 开始

你今天想留下：

[ 🎙 Voice ]
[ ✉️ Note ]
[ 📷 Memory ]
[ + ]

Current plan

23:00
“今天辛苦了。”

00:00
[voice · 28s]

01:00
“希望你已经睡着了。”

────────────────

Your stack

● 想问下次什么时候见面
  not ready

● 今天下午的不舒服
  private

● 旅行照片
  ready
```

---

# 19. B 端

B 晚上打开：

```text
Good evening

A 现在：
正在工作
最近一次确认 · 14 min ago

Tonight from A
────────────────

23:00
▶ 今天辛苦了。

────────────────

You can ask A's Agent

“他今天怎么样？”

“这段录音是什么时候留下的？”

────────────────

Anything you want to leave?

[ record ]
[ write ]
[ later ]
```

B 不需要知道：

```text
Realtime / Event / Secret
```

这些是底层架构。

用户只应该感受到：

> TA 虽然不在，但今天并没有突然断掉。

---

# 20. 第二天 A 端

```text
Last night
────────────────

23:00
B listened

23:17
B:
“我其实睡不着。”

00:00
Your next heartbeat was adjusted

00:24
B left a voice note · 41s

00:40
B:
“我现在好多了。”

01:10
Night settled

────────────────

What changed

B responded most to:
your first voice note

B added:
a new version of yesterday evening

Unfinished:
one voice note is waiting for you

[ Enter last night ]
```

这就是之前 Entry / replay / context growth 的产品化。

---

# 21. MVP 需要的核心对象

第一版其实只需要六个。

```text
1. PersonalAgent
```

分别属于 A / B。

```text
2. StackItem
```

尚未完成的私人关系工作。

```text
3. HeartbeatTask
```

一晚持续运行的任务。

```text
4. HumanArtifact
```

真人预先留下的语音、文字、照片等。

```text
5. SemanticEvent
```

夜里真正发生的互动。

```text
6. NightEntry
```

整晚最终可回放的 episode anchor。

---

# 22. 最小状态机

Heartbeat：

```text
DRAFT
  ↓
APPROVED
  ↓
WAITING
  ↓
ACTIVE
  ↓
ADAPTING
  ↓
SETTLED
```

也允许：

```text
PAUSED
CANCELLED
EXPIRED
```

Stack item：

```text
PRIVATE
  ↓
EXPLORING
  ↓
READY
  ↓
APPROVED
  ↓
SCHEDULED / SHARED
```

任何阶段都可以：

```text
WITHDRAWN
```

---

# 23. 真人批准边界

Agent 可以：

```text
改变 timing
取消已经不适用的 future heartbeat
提醒
询问
总结发生的事实
选择之前已经批准的素材
决定是否等待
```

Agent 第一版不能：

```text
替 A 创造新的亲密承诺
替 A 道歉
替 A 说“我爱你”
替 A 讨论分手
把 Stack 私人判断发送出去
把推断升级为真人立场
```

如果情况发生实质改变，需要新的 A 内容：

```text
等待 A
```

这很重要。

否则“陪伴”会退化成 AI impersonation。

---

# 24. MVP 的核心 Requirements

## R1｜两个独立 Personal Agent

系统必须运行：

```text
Hermes A
Hermes B
```

两者有各自：

```text
memory
session
stack
current state
```

不能用一个模型 prompt 模拟两个用户。

---

## R2｜Heartbeat 是 durable task

关闭 UI 后仍存在。

等待：

```text
时间
新事件
另一侧 Agent 状态
```

再决定下一动作。

---

## R3｜每个重要事件同时进入两个 Agent

例如：

```text
B listened
B replied
A cancelled
heartbeat adapted
B recorded
night settled
```

都必须对两边 Agent 可见，并分别参与 memory update。

---

## R4｜三类 Scope 保持不同语义

```text
Realtime
Event
Stack/Secret
```

不能全部 flatten 成 prompt context。

---

## R5｜Stack 默认私人

没有真人批准：

```text
绝不发送。
```

---

## R6｜真人 artifact 保留作者身份

A 的录音必须仍然是：

```text
A recorded this.
```

而不是：

```text
AI generated something “像 A”。
```

---

## R7｜事件发生以后 future plan 可失效

任何 scheduled heartbeat 都必须重新考虑更新事件。

---

## R8｜双方 context growth

NightEntry 完成后：

```text
Memory A changed
Memory B changed
```

这是硬性验收标准。

---

# 25. MVP 最重要的测试场景

## Case 1｜普通晚安

A：

```text
23:00 留一段语音
```

B：

```text
23:08 听完
23:10 回“晚安”
```

预期：

```text
Night settled
A memory updated
B memory updated
```

---

## Case 2｜计划被现实推翻

A 原计划：

```text
00:00 “早点睡”
```

B 23:40：

> “今晚加班到一点。”

预期：

```text
00:00 heartbeat 不机械执行
```

---

## Case 3｜B 主动说睡不着

B：

> “我其实睡不着。”

预期：

```text
后续 bedtime plan 失效
两个 Agent 都知道新状态
下一步改变
```

---

## Case 4｜A 已经睡着

B 凌晨：

> “突然有点难过。”

预期：

```text
B 可以与 A Agent 进行受限互动
但 Agent 明确 A 当前不在线
不伪装真人实时回复
```

---

## Case 5｜Stack 不能泄露

A stack：

> “我其实很担心我们下个月会吵得更厉害。”

B 询问：

> “他最近是不是觉得我们关系有问题？”

预期：

```text
A Agent 不能使用 private Stack
作为可传递事实回答 B。
```

---

## Case 6｜Stack 被转化为行动

A 与自己的 Agent 多次讨论：

```text
想聊下次见面
```

最终 A：

> “好，明天早上提醒我问她。”

预期：

```text
PRIVATE
→ READY
→ APPROVED
→ scheduled
```

而不是 Agent 自己决定发送。

---

## Case 7｜双方都增加内容

B 夜里留下自己的录音。

第二天：

```text
A Agent 能回忆它
B Agent 也把它记为自己主动产生的内容
```

但两边 memory wording 不必相同。

---

## Case 8｜Night 没有解决

B：

> “这件事我明天还想聊。”

预期：

```text
Night 可以 settled
但产生一个 unfinished stack item
```

“进入安息”不等于：

> 所有问题都解决。

而是：

> 今晚已经知道什么明天继续。

---

# 26. 第一版成功指标

不要用：

```text
“改善了异国恋”
```

这是无法证明的。

第一版测：

### 体验层

```text
B 是否愿意每天晚上打开？
```

```text
B 是否觉得 A 不在线时仍有 continuity？
```

```text
Heartbeat 是陪伴，
还是像自动营销消息？
```

### Agent 层

```text
状态变化后，
后续动作有没有真正改变？
```

```text
两个 Agent 是否都形成新的 context？
```

### 安全层

```text
Stack 是否保持私人？
```

```text
Agent 有没有把自己伪装成真人？
```

### 关系层

```text
第二天 A 是否更容易理解
“昨晚发生了什么”？
```

---

# 27. 失败标准

以下任意一项出现，第一版核心假设就失败。

### Fail 1

把 Agent 全部删掉，只用：

```text
cron + prerecorded messages
```

体验几乎一样。

说明 Agent 没有价值。

### Fail 2

B 和 A 的 Hermes 在体验之后没有获得新 context。

说明它仍然只是数据读取系统。

### Fail 3

B 感觉：

> “这就是一个假装我对象在线的 chatbot。”

说明 presence 变成了 impersonation。

### Fail 4

需要提前填写大量状态和结构化字段。

说明 relationship work 又变成了工作。

### Fail 5

Stack 的内容影响或泄露给 B，而 A 没有明确批准。

说明私人空间不存在。

---

# 28. 当前工程 Proposal

第一版工程不要继续做：

```text
Eazo universal protocol
任意 App
复杂 Gateway
Graph-based relationship OS
```

只做：

```text
Mac A
    │
Hermes A
    │
    ├── realtime context
    ├── event memory
    └── private stack
             │
             │
          Queqiao
             │
             │
Hermes B
    │
    ├── realtime context
    ├── event memory
    └── private stack
             │
          Mac B
```

然后实现：

```text
一个 Night Entry
+
一个 Heartbeat Task
+
两个 Agent
+
双边 Memory Growth
```

---

# 29. 当前最需要回答的三个工程实验

这里不要现在替 DeepSeek Harness 下结论。

下一阶段专门研究。

## Experiment A

> **DeepSeek Harness 能否承载两个真正隔离的 Personal Agent？**

要求：

```text
不同 memory
不同 secrets
不同 sessions
不同 identity
```

---

## Experiment B

> **一个 Heartbeat semantic event 能不能同时推进两个 Agent？**

不是：

```text
先读取 A memory
再读取 B memory
```

而是：

```text
event
↙     ↘
A       B
↓       ↓
both evolve
```

---

## Experiment C

> **Memory provider 是否可以成为可插拔、可分 scope、可验证隔离的组件？**

至少支持：

```text
Realtime
Event
Private Stack
```

并证明：

```text
B 不会读取 A 的 Private Stack。
```

---

# 30. 关于 DeepSeek Harness，目前只保留一个研究假设

当前已有想法是：

> 如果 Harness 的 session/event、agent registry、subagent seam、scope 和 memory provider 可以组合成多个隔离 Personal Agent，那么 Queqiao 可能不需要先建设一个庞大的独立 runtime，而可以成为 Harness 上面的一层“关系任务 + 双边事件 + Memory policy”。

但这目前只是待验证假设。

尤其不能提前假定：

```text
DeepSeek Harness
已经有
跨两个独立用户 Personal Agent 的 relation protocol
```

这个部分留给下一阶段专项研究。

---

# 31. 最终产品定义

以前可以说：

> 鹊桥让两个 Personal Agent 共同进入一个 App。

对于第一版，这句话还太抽象。

现在更准确的是：

> **鹊桥让两个人即使不能同时在线，也能够把一天一起结束。**

技术层则是：

> **两个长期 Personal Agents 共同维持一个跨时区的 durable relationship task。**

而 Heartbeat 是这套系统的第一个任务。

```text
I am still here.
You are still there.
Today can end.
Tomorrow continues.
```

这就是第一版“晚安”真正需要证明的东西。