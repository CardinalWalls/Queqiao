对，**能做，而且我认为这应该直接进入你现在这版架构，而不是当“以后再支持 Eazo/小游戏”的附加能力。**

你现在的《架构初稿2》已经有 `Relation Runtime → ExperienceProjector → DSH Adapter`，也已经坚持 `relation-domain` 不依赖 DSH、DSH 只作为可替换 Harness。
我建议在这里正式插入一个新的一级角色：

> **Experience Compiler / Experience Runtime**
> 把“两边 Agent 已经协商好的关系意图”，编译成一个可以脱离当前聊天环境、被另一位真人直接打开的软件实例。

这会让你的 Calendar、相册、小游戏，以及以后 Eazo 生成出来的东西，全都落在同一套架构里，而不是三个特例。

---

# 一、先不要想“做三个 App”，而要想四个不同对象

这是整个设计最关键的一刀。

你以后会有：

```text
1. Capability
   日历 / 相册 / 地图 / 投票 / 游戏 / 音频 / 时间线……

2. Experience Spec
   这一次两个人究竟要怎么用这些能力

3. Experience Artifact
   已经发布出去的、具体可体验的软件

4. Renderer
   到底由谁把 Spec 变成界面
   ├── Queqiao Native
   ├── Eazo
   └── Standalone Web
```

**Calendar 不是 App。**

Calendar 是一个可复用的 `Capability`。

而：

- 上海—罗马时差日历；
- 带有生理周期约束的情侣日历；
- 下一次见面规划日历；

是三个不同的 `Experience Spec`。

它们甚至可以生成三个长得完全不同的 App，但底下共用一套 Calendar capability。

这就是你真正想要的“日抛软件”。

---

# 二、我会把你现在的总体架构改成这样

```text
                 PERSONAL AGENT A
                       │
                       │ scoped context
                       ▼
                 Participant A
                       │
                       │
                       │            Participant B
                       │                  ▲
                       │                  │
                       ▼                  │
              ┌──────────────────────────────┐
              │   QUEQIAO RELATION RUNTIME   │
              │                              │
              │  RelationEventStore          │
              │  WorkingStack                │
              │  Approval / Disclosure       │
              │  Heartbeat                   │
              │                              │
              │  Participant Agent A/B       │
              └──────────────┬───────────────┘
                             │
                    intent negotiation
                             │
                             ▼
              ┌──────────────────────────────┐
              │    EXPERIENCE COMPILER       │
              │                              │
              │  Capability Registry         │
              │  Context Binder              │
              │  Policy Compiler             │
              │  Interaction Composer        │
              │  Artifact Builder            │
              └──────────────┬───────────────┘
                             │
                      ExperienceSpec
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
        Queqiao UI         Eazo         Standalone Web
        Renderer          Adapter          Renderer
              │              │              │
              └──────────────┼──────────────┘
                             ▼
                    EXPERIENCE ARTIFACT
                             │
                    share / open later
                             │
                             ▼
                        Human B
                             │
                    interaction events
                             │
                             ▼
                   Relation Runtime
                             │
                    A/B context growth
```

这里面：

**DSH 主要在左半边。**

它承载：

- Participant Agent；
- Experience Composer 的 reasoning；
- 各种 capability 对 Agent 暴露的工具；
- session-scoped 插件组合；
- 执行日志和开发 replay。

DSH 当前确实允许模型、工具、session、agent loop、UI 等都通过插件组合；Profile/Bundle/Preset 又能控制具体运行组合。浏览器端本身也支持 session scope 下的插件环境。([GitHub][1])

所以你的方向和 DSH 的结构实际上非常契合：

> **DSH 动态组装 Agent-side software；
> 鹊桥再往前一步，动态组装 Human-side software。**

---

# 三、你真正应该设计的是一个 `ExperienceCapability`

我不建议一个 DSH plugin = 一个小 App。

粒度还是太大。

应该定义一个鹊桥自己的一级对象，比如：

```text
ExperienceCapability
```

每个 Capability Pack 有五个面：

```text
calendar/
├── manifest
│   ├── capability id
│   ├── version
│   ├── required inputs
│   ├── optional inputs
│   └── permissions
│
├── schema
│   └── 对外的数据/动作合同
│
├── agent
│   └── DSH plugin / tools / reasoning instructions
│
├── ui
│   ├── queqiao renderer
│   └── eazo renderer / compiler
│
└── events
    └── 使用后写回哪些 SemanticEvent
```

这是比“插件”更适合鹊桥的抽象。

例如：

### Calendar capability

它可能定义：

```text
calendar.core

INPUT
- date range
- timezone A
- timezone B
- events
- availability

OPTIONAL INPUT
- sleep window
- travel plan
- cycle constraint
- workload
- preferred call window

ACTION
- propose_time
- compare_time
- choose_time
- annotate
- confirm

OUTPUT
- proposed slot
- accepted slot
- rejected slot
- unresolved conflict
```

而它**不规定到底长什么样**。

---

# 四、于是你说的“三个日历”，根本不需要写三套 Calendar

例如第一种：

### ① 异国恋时差日历

Manifest：

```yaml
capability:
  - calendar.core
  - calendar.timezone

bindings:
  timezone_a: Asia/Shanghai
  timezone_b: Europe/Rome

presentation:
  emphasis:
    - overlap_window
    - local_time
```

用户看到的可能就是：

```text
上海                    罗马

23:00 ─────────────── 17:00
00:00 ─────────────── 18:00

      最适合通话
       17:30 Rome
       23:30 Shanghai
```

---

第二种：

### ② 生理周期 + 时差日历

不是 fork Calendar。

再插一个 capability：

```yaml
capability:
  - calendar.core
  - calendar.timezone
  - wellbeing.cycle
```

关键是 `wellbeing.cycle` 不必把原始生理数据给另一方。

例如 Personal Agent 持有：

```text
day_of_cycle = 27
symptoms = ...
history = ...
```

但鹊桥得到的可能只是：

```text
constraint:
  avoid_late_call = true

suggestion:
  preferred_window = 19:00–21:00

disclosure:
  reason_visible = false
```

于是男朋友的 App 可以显示：

> “今天尽量不要安排太晚，20:00 左右更合适。”

而不是：

> “她现在是月经第 27 天。”

这个特别重要。

因为它把你之前一直在设计的：

**Private information can influence an experience without being disclosed in it**

真正落实成了软件架构。

---

第三种：

### ③ 下一次见面规划日历

```yaml
capability:
  - calendar.core
  - calendar.timezone
  - travel.window
  - choice.vote
```

同一个 Calendar，现在变成：

```text
上海假期
罗马假期
机票大致区间
双方已有安排

        ↓

三个候选见面窗口

A. 10/02–10/08
B. 10/16–10/22
C. 11/01–11/07
```

然后两个人可以投票。

**底层仍然只有一个 Calendar core。**

这就是你要的复用。

---

# 五、而 DSH 最适合承担的是 Capability 的“Agent 面”

例如 Calendar Pack 对 DSH 暴露：

```text
calendar.getAvailability
calendar.compareTimezone
calendar.proposeSlots
calendar.explainConflict
calendar.commitProposal
```

Photo Pack：

```text
photos.listAuthorized
photos.clusterByEvent
photos.selectForStory
photos.requestAdditional
```

Game Pack：

```text
game.createRound
game.evaluateAnswer
game.revealContext
game.nextRound
```

当这一次体验开始设计时：

```text
A:
“我想让她看看我这一个月在干什么，
但不要只是给她发一堆照片。”

        ↓

A-Agent
        ↓
B-Agent participation
        ↓

Experience Composer
```

最后决定：

```text
需要：

photos.timeline
map.places
choice.guess
audio.note
```

于是 DSH 为**这个 session** 加载这组能力。

DSH 官方当前的结构本身就支持 per-session composition，并且 capability 通常区分 Service Definition、Provider 与 Consumer；这非常适合你把 “calendar 能力” 与“到底来自 Google Calendar、Local Demo 还是 Personal Agent”拆开。([GitHub][2])

比如：

```text
Calendar Capability
       │
       ├── GoogleCalendarProvider
       ├── DemoCalendarProvider
       └── PersonalAgentCalendarProvider
```

上面的 Composer 根本不用知道下面是哪一个。

---

# 六、但是**发布出去的 Artifact 不应该等于 DSH Session**

这是第二个非常重要的架构裁决。

你发布的应该是：

```text
ExperienceManifest
```

例如：

```json
{
  "experienceId": "exp_28391",
  "for": "participant_b",

  "intent": "一起找到下一次比较舒服的通话时间",

  "capabilities": ["calendar.core@1", "calendar.timezone@1", "choice.vote@1"],

  "bindings": {
    "timezoneA": "Asia/Shanghai",
    "timezoneB": "Europe/Rome",
    "availabilityA": "live:participant_a/availability",
    "availabilityB": "live:self/availability"
  },

  "policy": {
    "privateReasoning": "never_expose",
    "refreshStateOnOpen": true
  },

  "completion": {
    "emit": ["CALL_SLOT_PROPOSED", "CALL_SLOT_CONFIRMED"]
  }
}
```

这才是你真正的**可携带软件合同**。

DSH 可以消失。

Eazo 可以被换掉。

前端也可以换。

只要大家都理解这个 Manifest，体验仍然成立。

---

# 七、这里还要再区分两类数据：`snapshot` 和 `live binding`

这会决定你的 App 为什么不是“生成完就过期的网页”。

比如：

### 照片

可以 snapshot：

```text
photo_01
photo_02
photo_03
```

因为它们是历史事件。

### “今晚适不适合打电话”

不能 snapshot。

它应该是：

```text
live://participant-b/current-capacity
```

用户明天才打开 App 的时候：

```text
Artifact open
      ↓
Context Binder
      ↓
向 B-Agent 获取最新 projection
      ↓
重新渲染
```

所以你最终的 Experience Spec 最少要支持：

```text
literal
snapshot
reference
live binding
derived binding
```

五种数据来源。

这其实是整个鹊桥比普通 AI App Builder 高一层的关键。

普通 AI App Builder 是：

> generate once.

你这里是：

> **compile once, resolve context at experience time.**

---

# 八、这样 Eazo 才应该接进来

我按你这里的 “ASO” 仍然理解为前面一直说的 **Eazo**。

Eazo 现在公开的消费产品确实是“用自然语言生成 App / 3D world，然后发布、分享、remix”。([Daily Bruin][3])

所以最合理的位置不是：

```text
Queqiao → Eazo
```

而是：

```text
ExperienceManifest
        │
   ┌────┴─────────────┐
   ▼                  ▼
NativeRenderer     EazoAdapter
                       │
                       ▼
                    Eazo App
```

也就是说，未来假如 Eazo 提供稳定的程序化 App schema/compiler 接口：

```text
compile(manifest) -> Eazo artifact
```

你就接上。

如果没有：

第一版甚至可以让 `EazoAdapter` 生成一个**结构化 Eazo creation prompt/package**，由 Eazo 生成和发布。

以后再换正式 API。

**绝对不要让 `ExperienceManifest = Eazo Schema`。**

否则你的整个鹊桥会被 Eazo 的产品模型绑死。

目前我能确认 Eazo 有面向开发者的 Anima SDK/API，覆盖 Agent 身份、授权、记忆和 Web action；但这是 Agent infrastructure，并不能证明它的消费端 App Builder 已开放“任意 App schema 编译 API”。([Qoni][4])

所以 Adapter 是正确的边界。

---

# 九、而 Eazo Anima 倒是还有另一种更有意思的用法

这个是我刚刚核的时候发现的。

Eazo Anima 目前公开的方向恰好是：

```text
Identity
Memory
Delegated authority
Web action
Audit
```

而且它的 Quickstart 明确以：

```text
userId
agentKey
delegated scopes
expiresIn
```

这种方式给 Agent 有限权限。([Qoni][4])

这其实意味着未来你完全可以：

```text
ParticipantAgentPort
      │
      ├── DSH Agent Provider
      ├── Hermes Provider
      └── Eazo Anima Provider
```

甚至：

```text
PersonalAgentBridge
      └── Eazo Anima / GenAuth
```

也就是说 **Eazo 未必只在“画 App”这一端有价值**。

它可能在：

**Agent identity / delegated authority**

这一层也很适合鹊桥。

但同样要 Adapter 化，不能成为 domain model。

---

# 十、我建议你真正落地的包结构直接变成这样

你原来的 repo 不用推翻，只增加一层：

```text
packages/

  relation-domain/
  participant-agent/
  personal-agent-bridge/
  mediation/
  runtime-memory/


  experience-core/
      ExperienceIntent
      ExperienceSpec
      ExperienceManifest
      ExperienceLifecycle

  experience-compiler/
      CapabilityResolver
      ContextBinder
      PolicyCompiler
      ArtifactCompiler

  capability-registry/

  capabilities/
      calendar-core/
      calendar-timezone/
      wellbeing-cycle/

      photo-album/
      photo-timeline/

      choice-vote/
      game-quiz/

  renderers/
      queqiao-web/
      standalone-web/
      eazo-adapter/

  dsh-adapter/
  dsh-overlay/

  experience-events/
      ExperienceOpened
      ChoiceMade
      ProposalAccepted
      ExperienceCompleted
```

你现有的 `experience-projector/` 不需要删除。

它应该变成：

```text
ExperienceProjector
    =
relation history
→ safe human-facing material
```

而新加的：

```text
ExperienceCompiler
    =
material
+ capability
+ interaction
+ bindings
+ policy
→ runnable software
```

这两个原来混在一起，现在分开以后会非常干净。

---

# 十一、你现在真可以做三个很小、但架构上非常“真”的 Capability

我反而支持你不要一上来只做那个 NightEntry。

直接做三个性质完全不同的东西：

| Capability    | 验证什么                                   |
| ------------- | ------------------------------------------ |
| **Calendar**  | live state、双人 context binding           |
| **Album**     | historical event selection / replay        |
| **Mini Game** | 双人 asynchronous interaction + write-back |

然后 **Calendar 再做三个 Spec**：

```text
Calendar A
纯时差

Calendar B
时差 + 作息/状态

Calendar C
时差 + 私人 constraint
例如生理周期影响选择，但不直接 disclosure
```

如果这三种 Calendar 可以在**不复制 calendar-core 代码**的情况下生成三个不同的 App，你的架构第一关就过了。

再做：

```text
Album
→ 选择丽江照片
→ 两边对同一个事件拥有不同 annotation
→ 生成可体验时间线
```

最后：

```text
Game
→ “猜猜我这周哪一天最想你”
→ 答案不是模型瞎编
→ 来自授权过的 relation event
→ 对方答完产生新的 shared event
```

这三件东西一旦跑通，你甚至不用口头解释“鹊桥为什么不是情侣聊天 App”。

产品自己就解释了。

---

# 十二、发布流程我会从现在就定死成这一条

```text
① Intent
A：我想跟她一起……

        ↓

② Agent negotiation
A-Agent ⇄ B-Agent

        ↓

③ Experience Plan
这次需要哪些 capability？
哪些 context？
什么不能暴露？
什么时候适合体验？

        ↓

④ Compile
ExperienceSpec
→ Policy validation
→ Context binding
→ Renderer selection

        ↓

⑤ Publish
生成 immutable experienceId
+ recipient
+ capability versions
+ disclosure policy
+ live-binding contract

        ↓

⑥ Open
B 真人打开

        ↓

⑦ Re-resolve
重新询问必要的 live state

        ↓

⑧ Experience
Calendar / Album / Game / whatever

        ↓

⑨ Emit
用户行为 → SemanticEvent

        ↓

⑩ Growth
写回 A/B Personal Agent / Relation Runtime
```

其中 **⑤ 发布出去的不是完整个人上下文**。

只是：

> “这次软件要向哪些受控接口请求什么。”

这点非常关键。

---

# 十三、而 DSH 的 Cordis 在这里有一个非常漂亮的对应关系

你甚至可以让：

```text
ExperienceManifest
      ↓ compile
DSH Session Preset
```

例如：

```text
exp_129
requires:
  - calendar.timezone
  - choice.vote
  - participant-state
```

运行时自动形成：

```text
session exp_129
├── Participant A projection
├── Participant B projection
├── calendar service
├── timezone provider
├── vote service
└── experience event sink
```

体验关闭以后：

```text
Fiber dispose
```

Calendar、vote、listener、临时状态都可以退出。

**关系事实留下，软件本身死亡。**

这几乎就是你“日抛软件”在 DSH/Cordis 语言里的准确实现。

Cordis 本来就是在解决组件的动态装载、作用域和可撤销 lifecycle；DSH 又把这种机制用于 session/preset/UI。([GitHub][5])

---

# 十四、但现在要明确一个边界：不要把鹊桥做成 DSH 插件市场

这是最容易走偏的地方。

最终用户绝对不应该看到：

> “请选择 calendar-timezone、photo-timeline、game-quiz 插件。”

用户仍然只说：

> “我这星期实在找不到时间跟她说话。”

或者：

> “我想让她看看我丽江旅行，但是直接甩照片很无聊。”

Capability 是**Agent 编译软件时使用的内部词汇**。

不是产品的信息架构。

这和你之前一直坚持的“用户不应该先选 NOW / MEANING / PRIVATE 模块”完全一致。

---

## 所以我现在会给这个架构一个非常明确的裁决

**能做，而且不只是理论上能。**

DSH 当前的 plugin tree、per-session composition、浏览器端插件加载和 capability seam，已经足够让我们实现第一版 session-scoped Experience Runtime；但 DSH 仍是 developer preview，所以必须 pin commit/version，并继续保持你已经设计好的 `dsh-adapter` 隔离层。([GitHub][1])

而你现在缺的真正核心对象只有三个：

> **`ExperienceCapability`：我有哪些可组合的软件原子。**
> **`ExperienceSpec`：这两个人这一次到底怎么组合它们。**
> **`ExperienceManifest`：发布出去以后，如何在不携带私人上下文的情况下重新运行这次体验。**

把这三个加进你现在的架构以后，Calendar、相册、小游戏就不再是 Demo feature。

它们会变成对你那个更大的命题的一次真实证明：

> **鹊桥不是替情侣开发一个固定 App；它让两个人的 Agent 为每一次真实的关系意图，临时生成一块双方都已经“在设计阶段到场”的软件空间。**

这个版本，我认为已经值得直接写回《架构初稿2》作为 **Experience Composition & Artifact Architecture**，而不是再放在“未来展望”里。

[1]: https://github.com/deepseek-ai/deepseek-harness/blob/master/.agents/notes/implemented/architecture/2026-07-23-client-plugin-loading-model.md?utm_source=chatgpt.com "2026-07-23-client-plugin-loading-model.md"
[2]: https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/README.md?utm_source=chatgpt.com "deepseek-harness/packages/README.md at master"
[3]: https://dailybruin.com/2026/08/12/eazo-every-scroll-opens-a-new-world?utm_source=chatgpt.com "Eazo: Every Scroll Opens a New World"
[4]: https://anima.eazo.ai/docs/?utm_source=chatgpt.com "Eazo Anima Docs"
[5]: https://github.com/cordiverse/cordis?utm_source=chatgpt.com "cordiverse/cordis: Meta-Framework of Spatiotemporal ..."
