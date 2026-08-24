# ivq 访谈驱动插件 · 行为描述（BEHAVIOR）· v1

> 访谈的执行中枢（机械层）。interview preset = 方法层（八原则 + 四步法 + Miller 信号字典）；
> ivq = 机械层：按 `idea7-data/interview/requests/` 的待办请求，在 apply 里直接创建 interview child，
> child 自主落盘，插件校验产出，请求闭环。**不依赖"模型调用工具"这层**（AGENTS.md DSH 工具使用纪律 §2）。
> 状态：v1（2026-08-24 建立）。源码：`plugins/ivq.cordis.js`。

---

## 1 · 它做什么（一句话）

**每次激活 / 每轮对话，扫描访谈请求队列，为每个待办请求创建 interview child（interview preset），
child 按契约落盘 `runs/<session>/data-case.json`，插件标 done/failed（带 reason，不静默）。**

## 2 · 请求格式（idea7-data/interview/requests/<id>.json，唯一内容源）

```json
{
  "id": "letter-1",
  "goal": "为信 1 跑访谈：最大印象/互动方式/素材",
  "brief": "给 interview child 的完整 brief（可选，缺省由插件拼接）",
  "inputs": ["idea7-data/runs/ 已有素材路径..."],
  "outputDir": "idea7-data/runs/letter-1-interview",
  "state": "pending" | "running" | "done" | "failed",
  "failure": "可选 reason"
}
```

## 3 · 触发方式

| 触发 | 动作 |
|---|---|
| **Plugin 激活**（cordis_run / 更新） | 扫描 requests/，派发待办 |
| **agent/turn-stopping** | 再扫描（每轮维持） |
| **workflow/start · end、goal/changed** | 扫描 |
| 手动（Agent） | 写请求文件 → 插件自动派发 |

## 4 · 生命周期

```
请求 pending → 插件创建 child（agents.create + setup → agentPresets.mount(childCtx,'interview')
  + agentOptions{provider,model} + meta.cwd + followup + whenIdle + dispose）
  → child 按 interview-method skill 落盘 turn-N.json + data-case.json
  → 插件检查 outputDir/data-case.json 存在 → done；否则 failed（带 reason）
```

## 5 · 持久化

| 文件 | 内容 |
|---|---|
| `idea7 书客松/plugins/ivq.cordis.js` | 插件源码（本文件，跨 session 重注册契约） |
| `ivq-BEHAVIOR.md`（本文件） | 行为契约 |
| `idea7-data/interview/requests/` | 请求队列（唯一内容源） |
| `idea7-data/runs/<session>/` | interview child 落盘（turn-N / data-case / method-case） |
| `idea7-data/pitch/communication.md` + `progress.json` | 沟通日志（共享，只追加） |

## 6 · 契约（child 必须产出）

按 `idea7-data/db/schema/interview-spec.json`：data-case.json 含
seed_perspective / stimulus / memory_hooks / impression_candidates[]（= 访谈原话，禁 agent 造）/
corrections[] / interaction_skeleton / interaction / content_material[] / gaps[] / privacy[] / sources[]，
每条带 source + state。校验：`validate-interview.py`。

## 7 · 分工与不变量

- 插件 = 机械层：扫描/派发/校验/闭环；Agent = 语义层：写请求、读产出、继续讨论。
- 每次请求必须有终端状态（done / failed），不允许悬空。
- 派发失败 → failed 带 reason，不静默；可改 executor 为 main 手动执行重提。
- 访谈产出不达标（无 data-case / 契约缺字段）→ failed，不得假装成功。
- statements / 历史只增不减（不删请求文件，重跑用新请求）。

## 8 · 失败怎么办

- fs 不可用 → 停用并 console.error，不崩溃。
- agents/agentPresets 不可用 → 请求 failed（reason 写明）。
- child spawn 失败 → failed（reason 写明）。
- 无 data-case 产出 → failed（reason 写明），不静默。

## 9 · 与 task-loop / pitch-comm 的关系

- task-loop = 工单/任务闭环（执行中枢）；pitch-comm = 讨论中枢；ivq = 访谈驱动（采集中枢）。
- 三者共享 communication.md + progress.json，只追加。
- 典型流转：pitch-comm 讨论出"信 1 要访谈" → task-loop 注册 T-20260824-003 →
  ivq 请求（letter-1）派发 interview child → child 落盘 runs/letter-1-interview/data-case.json →
  validate-interview.py 校验 → 契约达标 → 信 1 从 impression_candidates 拍板 → 接线 pages-content。
