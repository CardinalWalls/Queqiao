# pitch-comm 沟通插件 · 行为描述（BEHAVIOR）· v10 焦点讨论卡

> 这是"大纲与进度"的**持久维护机制**——不是分散文档。v10 起机制升级为**焦点讨论卡（Focus Card）**：
> PPT 每一页一张讨论卡，插件强制单点聚焦、负责人原话落卡、标准逐行讨论、内容+证据齐了才流转状态，done 后写进 PITCH.md 并自动切下一张。
> 状态：**v10 引擎**（2026-08-23 建立，替代 v9 记录器）。源码：`plugins/pitch-comm.cordis.js`；存储见 §4。

---

## 1 · 它做什么（一句话）

**每次激活 / 每轮对话，跑"原话落卡 → 单点聚焦讨论 → 状态机校验 → 沟通"**：把"大纲的每一页"变成有进度、有内容、有证据的讨论卡，跨 session 持久。

## 2 · 生命周期（每轮都跑）

```
① 你的消息进入（agent/inbox/inserted）
    过滤负责人消息 → 原话（verbatim）追加到当前焦点卡 statements（时间戳+类型猜测）
        ↓ 讨论（Agent 按注入块指令，更新卡的 standard.confirmed / design / openQuestions / nextQuestion）
② 本轮讨论结束（agent/turn-stopping）
    插件校验状态机：标准全 confirmed？design 有内容？evidence 文件存在？
      → discussing → draft → pending_review → done
      → done：写沟通 + 焦点切下一张非 done 卡（todo→discussing）
      → 渲染 discussion.md（全部卡进度 + 非 done 卡详情）
```

## 3 · 触发方式（时刻维持）

| 触发 | 动作 |
|---|---|
| **对话事件：agent/inbox/inserted**（你的消息进入） | 原话落卡（verbatim，截断上限 800 字）+ 刷新注入块 |
| **对话事件：agent/turn-stopping**（本轮讨论结束） | 校验状态机 + 落盘 + 渲染 discussion.md + 沟通 |
| **Plugin 激活**（挂载/更新） | 读 cards.json（无则播种 9 张卡）+ 注入块 + 沟通 |
| **workflow/start · end、goal/changed** | 记录沟通（保留） |
| 手动（Agent/负责人） | 改 cards.json 语义字段 → 插件 turn-stopping 校验 |

## 3.1 · 实现坑（已修，换环境必看）

1. `sandboxPolicy.workspaceRoot` 是 **harness 主目录**，不是会话工作区——用绝对路径 `WS`，不拼相对路径。
2. **agentless 插件写工作区被沙箱拒**：必须显式传 `sandboxPolicy.resolve({ mode: 'danger-full-access' })` 给固定路径的 `writeText`。
3. 受限执行环境可能无 `Date`：`now()` 用 `typeof` 守卫 + `Date.now()` 兜底。
4. 激活写入必须 `await`（fire-and-forget 的 promise 可能随 apply 返回被丢弃）。
5. **inbox/inserted 与 turn-stopping 均异步 IIFE**：内部 `await reload()` 读最新 cards.json，避免与 Agent 的语义写入竞争覆盖。

## 4 · 持久化（不随 session 遗忘）

| 文件 | 内容 |
|---|---|
| `idea7 书客松/plugins/pitch-comm.cordis.js` | 插件源码（本文件，可恢复/重跑） |
| `pitch-comm-BEHAVIOR.md`（本文件） | 行为契约 |
| `idea7-data/pitch/cards.json` | **机器状态**：currentFocus + queue + 9 张卡（standard/statements/design/openQuestions/nextQuestion/ownerConfirmed） |
| `idea7-data/pitch/discussion.md` | **状态文档（人读）**：全部卡进度总览 + 非 done 卡详情；负责人原话逐条可见 |
| `idea7-data/pitch/communication.md` | 沟通记录（人读） |
| `idea7-data/pitch/comm-output.md` | 注入块文件版 |
| `idea7-data/pitch/progress.json` | 大纲证据轴（保留，仅追加 communication） |

## 5 · 状态机（插件机械校验，Agent 更新语义字段）

```
todo →（成为焦点）discussing →（标准全 confirmed 且有内容）draft →（evidence 文件都存在）pending_review →（ownerConfirmed）done
```

- 状态取值：`todo / discussing / draft / pending_review / done`。
- **推进条件全部是机械检查**：标准行 confirmed、design 非空、evidence 文件 resolve 成功、ownerConfirmed 为 true。Agent 不能直接改 state，只能改输入字段——状态由插件推进，防"光说话不落盘"。
- done 后：插件自动把焦点切到下一张非 done 卡；**Agent 负责把内容写进 PITCH.md 对应节**（插件校验锚点存在）。

## 6 · 注入块格式（每轮可见，逼 Agent 聚焦）

```
【焦点讨论 · pitch-comm v10】当前焦点卡：P1 · hook：异国恋如何说晚安？
- 状态：讨论中 ｜ 大纲锚点：### 1 hook
- 完成标准：☐ 对齐书介绍与项目介绍（我们是什么） ☐ …
- 负责人已说（原话）："第一个 hook 不够强烈……"
- 未决问题：…
- 本轮该做（下一问）：我们现在是什么？……
- 纪律：只围绕当前卡聊透；本卡 done 前不换焦点；讨论结论更新进 idea7-data/pitch/cards.json
  （standard.confirmed / design / openQuestions / nextQuestion / ownerConfirmed；保留 statements 原话不删）
```

## 7 · 分工（防退化成"光说话"）

- **插件 = 机械层**：原话落卡、状态机校验、注入块、discussion.md 渲染、持久化、evidence 存在性校验。
- **Agent = 语义层**：读注入块 + cards.json → 与负责人讨论 → 同一轮内更新当前卡的
  `standard[].confirmed` / `design` / `openQuestions` / `nextQuestion` / `ownerConfirmed`（读-改-写，保留 statements）。
- 升级路径（可选）：后续用插件 spawn 评审子 Agent（沿用 interview 驱动模式）替代顶层 Agent 做语义更新。

## 8 · 不变量（评估检查项）

1. 大纲原文不可漂移：`00-原文大纲.md` 是唯一锚点；卡片只通过 `outlineAnchor` 引用它，不改它。
2. **原始数据与侧写数据分开存**；书页/PPT 只允许侧写后数据。"罗马"是侧写化名层；"西班牙 7h"作废（P1 卡 openQuestions 待负责人拍板）。
3. Eazo = View：只渲染，不参与数据生产。
4. 每张卡状态合法：todo / discussing / draft / pending_review / done。
5. statements 只增不减（负责人原话不可丢）。

## 9 · 失败怎么办

- fs 不可用 → 停用并 console.error，不崩溃。
- 读写失败 → 记录错误，不静默。
- 状态机卡死（卡 stuck）→ 把 openQuestions 提升为下一问，不静默。
- 注入块内容过长 → 只渲染当前焦点卡摘要（standard 勾选态 + 最近 1 条原话 + 下一问），完整在 cards.json / discussion.md。

## 10 · 与书侧闭环的关系

pitch-comm 是"沟通中枢"：Workflow 设任务前向它对齐；执行后向它更新；它评估后生成沟通。Tasks 状态机与它共享 progress.json；书侧闭环（dsc-1/bkl-7/clp-9）与它共用 OWNER-FEEDBACK-LOG。v10 的卡机制可扩展覆盖书页（`kind: ppt-page | book-page`）。
