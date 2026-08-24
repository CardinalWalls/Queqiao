# task-loop 任务闭环插件 · 行为描述（BEHAVIOR）· v1

> 把「正在进行的聊天」变成**完整闭环**：沟通 Plugin（pitch-comm）讨论出可执行结论
> → 注册任务（提交）→ 插件机械校验分析（分析）→ 执行（发出执行：主对话 或 子 Agent）
> → 回收报告 → 闭环（报告回写沟通，下一轮讨论从报告继续）。
> 状态：**v1 引擎**（2026-08-23 建立）。源码：`plugins/task-loop.cordis.js`；存储见 §4。

---

## 1 · 它做什么（一句话）

**每次激活 / 每轮对话，跑"提交 → 分析 → 执行 → 回收报告 → 闭环"**：把沟通里
讨论出的可执行结论变成有状态、有报告、有验收的任务，跨 session 持久，绝不悬空。

## 2 · 生命周期（每轮都跑）

```
① 讨论出可执行结论（沟通 Plugin 卡 / 负责人指令）
      ↓ Agent 按注入块指令注册任务到 idea7-data/tasks/tasks.json
        { id, title, goal, sourceCard, executor: main|subagent, preset?,
          analysis: { inputs[], method, outputs[], acceptance[] } }
② 本轮结束（agent/turn-stopping）
      插件机械校验状态机：
        submitted（有 title/goal）
          → analyzing（analysis 五要素齐全：inputs/method/outputs/acceptance）
          → executing（main：本轮 Agent 执行并写产物+report.md；
                       subagent：插件 spawn 子 Agent）
          → reporting（acceptance 输出全部存在 → 回收 report.md）
          → done（闭环：报告进 communication.md + progress.json + 注入块）
      任意环节失败 → failed（带 reason，看板可见，可改后重提）
③ 下一轮：注入块显示活动任务 + 最近闭环 → 讨论从报告继续 → 可能注册新任务
```

## 3 · 触发方式（时刻维持）

| 触发 | 动作 |
|---|---|
| **agent/turn-stopping**（本轮讨论结束） | 机械推进状态机 + subagent 派发 + 回收报告 + 渲染看板 + 沟通 |
| **Plugin 激活**（挂载/更新） | 读 tasks.json（无则播种空账本）+ 注入块 + 渲染看板 |
| **workflow/start · end、goal/changed** | 刷新看板 |
| 手动（Agent） | 注册任务 / 执行 main 任务并写产物 + report.md；插件 turn-stopping 校验闭环 |

## 4 · 持久化（不随 session 遗忘）

| 文件 | 内容 |
|---|---|
| `idea7 书客松/plugins/task-loop.cordis.js` | 插件源码（本文件，可恢复/重跑） |
| `task-loop-BEHAVIOR.md`（本文件） | 行为契约 |
| `idea7-data/tasks/tasks.json` | **机器账本（唯一内容源）**：任务数组（id/title/goal/sourceCard/state/executor/analysis/execution/report/timestamps/failure） |
| `idea7-data/tasks/task-board.md` | 人读看板（活动任务 + 最近闭环） |
| `idea7-data/tasks/runs/<taskId>/` | 执行产物：report.md + outputs（main：Agent 写；subagent：子 Agent 写） |
| `idea7-data/pitch/communication.md` | 沟通日志（与 pitch-comm 共享，追加 `[task-loop]` 行） |
| `idea7-data/pitch/progress.json` | 大纲证据轴（追加 communication） |

## 5 · 状态机（插件机械校验，Agent 只改输入字段）

```
submitted → analyzing → executing → reporting → done
                               ↘ failed（带 reason，可重提）
```

- 状态取值：`submitted / analyzing / executing / reporting / done / failed`。
- **推进条件全部是机械检查**：analysis 五要素齐全、acceptance 输出文件 resolve 成功。
- Agent 不能直接改 state，只能改输入字段（title/goal/analysis/executor/report.md 产物）——状态由插件推进，
  防"光说任务不落地"。
- `executor: 'main'` = 主对话 Agent 本轮执行，把产物 + `runs/<id>/report.md` 写好，turn-stopping 校验。
- `executor: 'subagent'` = 插件在 turn-stopping 后 spawn 子 Agent（沿用 interview 驱动模式：
  `agents.create` + setup → `agentPresets.mount(childCtx, preset)` + `agentOptions{provider,model}`
  + `meta.cwd` + `followup` + `whenIdle` + `dispose`），子 Agent 把产物 + report.md 写到 run 目录，
  whenIdle 后插件回收报告。

## 6 · 注入块格式（每轮可见，逼 Agent 推进）

```
【任务闭环 · task-loop v1】当前看板
- 活动：T-xxx[执行中·main] 标题 → 本轮执行并写 runs/T-xxx/report.md
- 最近闭环：T-yyy ✅ 摘要
- 纪律：注册任务（submitted）→ 插件机械校验分析（analyzing）→ 执行（executing：
  main=本轮你做并写 report.md；subagent=插件 spawn 子 Agent）→ 插件回收报告（reporting→done）；
  done 后报告回卡讨论
```

## 7 · 分工（防退化成"光说话"）

- **插件 = 机械层**：账本 / 状态机 / acceptance 校验 / subagent 派发 / 报告回收 / 注入块 / 看板 / 持久化。
- **Agent = 语义层**：按注入块读 tasks.json → 注册任务（含 analysis 五要素）→ 执行 main 任务并写
  `runs/<id>/report.md` + 产物 → 把报告结论折回 pitch-comm 卡讨论（design/content/nextQuestion）。

## 8 · 不变量（评估检查项）

1. 任务账本是唯一内容源；看板/注入块只从它渲染。
2. 每个任务必须有终端状态（done / failed），不允许悬空（executing 的 main 任务每轮注入块提醒执行）。
3. 报告必须回写沟通（communication.md + progress.json），下一轮讨论可见——闭环。
4. statements / 已闭环任务只增不减（不删历史）。
5. subagent 派发失败 → 任务 failed 带 reason，不静默。

## 9 · 失败怎么办

- fs 不可用 → 停用并 console.error，不崩溃。
- 读写失败 → 记录错误，不静默。
- subagent spawn 失败 → 任务 failed（reason 写明），Agent 可改 executor:'main' 手动执行重提。
- 状态机卡死（任务 stuck）→ 注入块持续提醒该任务该做什么，不静默。

## 10 · 与 pitch-comm 的关系

pitch-comm = 讨论中枢（卡/标准/原话），task-loop = 执行中枢（任务/报告/闭环）。
两者共享 `communication.md` + `progress.json`；task-loop 只追加、不删 pitch-comm 内容。
典型流转：P1 卡讨论定稿 → 注册任务「渲染 HTML + QA」→ 执行 → 报告回收 →
报告作为 P1 卡 design/content 证据 → 卡 standard 可确认 → 卡 done → 下一张卡。

## 11 · 书规格校验/渲染 = 工单典型产物（2026-08-24）

- `idea7-data/db/schema/validate-book-spec.py`（书规格程序检验 → book-spec-report.json）与
  `render-book-overview.py`（从数据渲染预览）是 **task-loop 工单的典型执行产物**（acceptance 校验用），
  不另建 harness；跑法：`python3 idea7-data/db/schema/run-book-pipeline.py`（校验+渲染+报告）。
- **"访谈→信"典型工单**（示例：T-20260824-003）：注册「为信 N 跑访谈」→ 执行（main 问负责人或
  subagent 访谈）→ 产出 runs/<session>/data-case.json（impression+interaction+material[]）→
  建模/侧写 → 填 pages-content.letters（interviewRef/titleImpression/interaction/content 绑定该 runs）→
  validate-book-spec（L5/L8/L10）→ 预览 → 审定 → done。中断续跑：账本状态 + runs/ 落盘，重注册插件后继续。
