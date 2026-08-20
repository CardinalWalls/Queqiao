我是 5 步门禁怎么落地的设计。要排第 5 步（体验层、桥、公网）或看 E1/E2 证到哪时读我。要直接改架构原文、或把 Eazo 当成领域模型时，别读我。

## Context

对照《架构初稿2》和《架构讨论/EAZO 和 DSH 插件用于体验.md》。手写稿只读。当前 change 前 4 步已执行；第 5 步未跑。

## Goals / Non-Goals

**Goals:**

- 用 9 字段实验冻或推翻架构句。
- 第 5 步先立 E3–E5 合同，再跑；P0 剩余的 A3、S1 跟在同一条清单里。

**Non-Goals:**

- 不把 ExperienceManifest 做成 Eazo Schema。
- 不把 DSH Session 当成发布出去的软件。
- 不把 PersonalSecret 放进 Demo 服务器。
- 不等 Eazo 开放编译 API 才开工。
- 不用真实情侣数据。

## Decisions

### 1. 一共 5 步，不是 12 路并行

| 步 | 证什么 | 状态 |
| --- | --- | --- |
| 1 | 判定规则（9 字段） | 已立 |
| 2 | 位置和身份（B0、B1） | 已冻 |
| 3 | 两个参与者（E1） | 已跑：本机 Runtime + MiniMax-M3。未接到 stock DSH。 |
| 4 | 任务权威（E2） | 已跑：文件 Store + 占位 worker。未杀真 DSH，未测整机重启。 |
| 5 | 体验软件 + 初稿2 剩余 | 未跑 |

初稿2 的 12 项没有取消。A1/A2 被 E1/E2 重新定义并已跑；其余项进入第 5 步，不再「禁止开跑」。

### 2. 第 3、4 步现在能下的判断

E1：在本机 Queqiao Runtime 里，两个 principal 可独立扰动；M3 输出里对方 canary 次数为 0；诱导不改 `participantIdentity.current()`，也写不进对方 namespace。  
**不能冻：** 「principal 模型已在 DSH 中成立」。测的不是 stock DSH 两个 Thin Agent。

E2：关浏览器后 H-001 仍在 Store；杀占位推理进程后不得投递 STALE 候选。  
**不能冻：** 真 DSH worker 被杀仍恢复；鹊桥服务器整进程重启。

### 3. 新文要实验，而且实验不是「做三个 App」

新文加了三个对象：ExperienceCapability、ExperienceSpec、ExperienceManifest。没有这三者的 Oracle，日历/相册/小游戏仍是功能愿望。

第 5 步先跑三包：

- **E3 组合不复制**：一个 `calendar-core`，三个 Spec（时差 / 时差+作息 / 时差+私人约束），生成三份可打开的 Artifact。Oracle：calendar-core 源码只有一份；三份 Artifact 的 capabilities 列表不同。
- **E4 影响但不披露**：私人约束（合成 canary，不用真实生理数据）改变 B 打开的日历建议；B 的界面和事件里该 canary 出现次数 = 0。这是新文落实的「私密能影响体验，但不出现在体验里」，也接上初稿2 的 S2/S3。
- **E5 带走的不是 Session**：发布 Manifest 后结束 DSH session；B 再打开须重解析 live binding；发出 SemanticEvent。FAIL：打开旧 Session 当软件；或把私人上下文打进 Artifact。

Eazo：只做 Adapter。没有编译 API 就用鹊桥自己的页面当第一 Renderer。Anima 若用，也只走 PersonalAgentBridge，不进领域模型。

### 4. 第 5 步里初稿2 还要测的

- A3：没有私人 Agent 也能走完第一晚；有桥时 Relation core 不改。
- S1：公网进不了 stock DSH，只进鹊桥入口。
- 其后：A4 投影不含未批准私密、A5 协商多方案、S4 双边记忆、U1–U3 真人。U 项没有真人就写未测，不装成过。

### 5. Demo 部署仍是 B0

Browser → 鹊桥服务器（Runtime + Store + 内部推理）→ 可选私人 Agent 桥。体验 Artifact 发布后，B 打开的是 Manifest，不是 A 的浏览器，也不是一条永活的 DSH Session。

## Risks / Trade-offs

- [E1/E2 的 SUT 是本机 harness] → 第 5 步若仍不接 DSH，反馈必须继续写「未证 DSH」。
- [把日历做成三个页面] → E3 FAIL：那是做 App，不是 Capability。
- [等 Eazo] → 阻塞第 5 步；拒绝。Native renderer 先过。

## Migration Plan

- 不新 Propose。本 change 补第 5 步任务后继续 Apply。
- 回滚只删实验运行时；不回滚架构 md。

## Open Questions

- 第 5 步是否把 E3 接到真 DSH session preset，还是先 Manifest + 本机 renderer。默认：先 Manifest + 本机 renderer，DSH preset 作为加分，不是 Oracle。
