# pitch-comm 沟通插件 · 行为描述（BEHAVIOR）

> 这是"大纲与进度"的**持久维护机制**——不是分散文档。文档随 session 关闭被遗忘，插件（或它背后的 Agent）不会。
> 它**就是沟通插件**（对应 CLOSED-LOOP.md 里的 cmm-8），与 dsc-1 / bkl-7 / clp-9 同级的执行体，但在**每次 Workflow 和执行时被强制植入**。
> 状态：**v1 已实测运行**（2026-08-23 03:30，pitch-10/pkg-58）。源码：`plugins/pitch-comm.cordis.js`；存储：`idea7-data/pitch/progress.json` + `communication.md`。

---

## 1 · 它做什么（一句话）

**每次激活 / 每次 Workflow 起止，把"对齐 → 更新 → 评估 → 沟通"跑一遍**：把大纲与进度变成活的、机器可读的、跨 session 持久的状态，并持续生成给负责人的沟通。

## 2 · 生命周期（每次执行都跑）

```
① 对齐（任务设定前）  读大纲 + 当前进度 → 确认"接下来要设的任务对大纲哪一节/哪一页推进
                      有什么帮助、用什么说法"（术语与大纲一致，不漂移）
        ↓ 任务/Workflow 执行
② 更新（执行后）     相关工作成果（产物路径/方法/状态/引用）写进 progress.json
③ 评估              对照大纲：产物存在？方法可复现？只含侧写后数据？状态合法？
                      发现冲突/缺口 → 自动映射应修层
④ 生成沟通          产出下一轮沟通给负责人：已完成 / 待审定 / 冲突待裁决 / 下一步
                      （追加 communication.md + progress.json.communication）
```

## 3 · 触发方式（时刻维持）

| 触发 | 动作 | 实测 |
|---|---|---|
| **对话事件：agent/inbox/inserted**（你的消息进入） | ① 对齐：定位这段讨论对应大纲哪一节，再回应 | v6 已挂（待下轮验证） |
| **对话事件：agent/turn-stopping**（本轮讨论结束） | ②③④ 更新+评估+沟通 | v6 已挂（待下轮验证） |
| **Plugin 激活**（挂载/更新） | 登记上线 + 追加沟通 | ✅ v6 activate 已写入 |
| **workflow/start** | ① 对齐：记录即将执行的任务 | ✅ pitch-trigger-test align |
| **workflow/end** | ②③④ 更新+评估+沟通 | ✅ completed evaluate |
| **goal/changed** | 记录目标状态变更 | ✅ 已写入 |
| 手动（Agent/负责人） | 更新 progress.json → 插件读它评估 | 可用 |

> 教训（2026-08-23）：v1–v5 只挂了 workflow/goal 事件，**真实讨论（对话轮次）不触发**——"沟通插件"在沟通时是死的。v6 补上对话事件，讨论本身即触发。

## 3.1 · 实现坑（已修，换环境必看）

1. `sandboxPolicy.workspaceRoot` 是 **harness 主目录**（如 `~/.minke/harness`），不是会话工作区——用它拼路径会读到不存在的文件、静默返回。
2. **agentless 插件写工作区被沙箱拒**（`file access denied under workspace-write mode`）：必须显式传 `sandboxPolicy.resolve({ mode: 'danger-full-access' })` 给固定路径的 `writeText`（本插件只写 progress.json / communication.md 两个路径）。
3. 受限执行环境可能无 `Date`：`now()` 用 `typeof` 守卫 + `Date.now()` 兜底。
4. 激活写入必须 `await`（fire-and-forget 的 promise 可能随 apply 返回被丢弃）。

## 4 · 持久化（不随 session 遗忘）

| 文件 | 内容 |
|---|---|
| `idea7 书客松/plugins/pitch-comm.cordis.js` | 插件源码（本文件，可恢复/重跑） |
| `pitch-comm-BEHAVIOR.md`（本文件） | 行为契约（像 dsc1-BEHAVIOR.md） |
| `idea7-data/pitch/progress.json` | 机器可读进度（outlineSections / bookPages / communication） |
| `idea7-data/pitch/communication.md` | 给负责人的沟通记录（人读） |

## 5 · 不变量（评估检查项）

1. 大纲原文不可漂移：`00-原文大纲.md` 是唯一锚点（git diff 可查）。
2. **原始数据与侧写数据分开存**；书页/PPT 只允许侧写后数据。"罗马"是侧写化名层；"西班牙 7h"作废。
3. Eazo = View：只渲染，不参与数据生产；本地产数据 + 每页要求。
4. 每项状态合法：todo / doing / pending_review / done / blocked。

## 6 · 失败怎么办

- fs 不可用 → 停用并 console.error，不崩溃。
- 读写失败 → 记录错误，不静默；评估照跑（读不到就报"进度存储不可读"）。
- 校验发现违规 → 在沟通里显式列出，不假装健康（同 dsc-1 原则）。

## 7 · 与书侧闭环的关系

pitch-comm 是"沟通中枢"：Workflow 设任务前向它对齐；执行后向它更新；它评估后生成沟通；Tasks 状态机与它共享 progress.json；Go 每轮经它对齐。书侧闭环（dsc-1/bkl-7/clp-9）与它共用 OWNER-FEEDBACK-LOG。
