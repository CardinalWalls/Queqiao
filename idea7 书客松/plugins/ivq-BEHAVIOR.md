# ivq 访谈驱动插件 · 行为描述（BEHAVIOR）· v4 多轮 relay

> 访谈的执行中枢（机械层）。interview preset = 方法层（八原则 + 四步法 + Miller 信号字典）；
> ivq = 机械层：按 `idea7-data/interview/requests/` 的待办请求，在 apply 里直接创建 interview child，
> **多轮 relay**：child 问问题 → 问题呈现给负责人 → 负责人回答 → 回答喂回 child → 直到 data-case 落盘。
> **不依赖"模型调用工具"这层**（AGENTS.md DSH 工具使用纪律 §2）。
> 状态：v4（2026-08-24 建立）。源码：`plugins/ivq.cordis.js`。

---

## 1 · 它做什么（一句话）

**每次激活 / 每轮对话，扫描访谈请求队列，为每个待办请求创建 interview child（interview preset），
多轮 relay 负责人与 child 的问答，直到 child 按契约落盘 `runs/<session>/data-case.json`，请求闭环。**

## 2 · 请求格式（idea7-data/interview/requests/<id>.json，唯一内容源）

```json
{
  "id": "letter-1",
  "goal": "为信 1 跑访谈：最大印象/互动方式/素材",
  "brief": "给 interview child 的完整 brief（可选，缺省由插件拼接）",
  "inputs": ["idea7-data/runs/ 已有素材路径..."],
  "outputDir": "idea7-data/runs/letter-1-interview",
  "agentOptions": { "provider": "minimax-cn", "model": "MiniMax-M3" },
  "state": "pending" | "running" | "questioning" | "done" | "failed",
  "lastQuestion": "child 当前问的问题（questioning 时）",
  "failure": "可选 reason"
}
```

`agentOptions` 可选：指定 child 的 provider/model（如 `minimax-cn` / `MiniMax-M3`）；
缺省 = `agentDefaultModel.currentSelection()`。

## 3 · 触发方式

| 触发 | 动作 |
|---|---|
| **Plugin 激活**（cordis_run / 更新） | 扫描 requests/，pending → 创建 child；questioning → 若有回答则喂回 |
| **agent/turn-stopping** | 再扫描（每轮维持） |
| **workflow/start · end、goal/changed** | 扫描 |
| 手动（Agent） | 写请求文件 / 写回答文件 → 插件自动推进 |

## 4 · 生命周期（多轮 relay）

```
pending → 插件把 outputDir 里已有的 data-case/turn/method-case 归档到
          <outputDir>/pre-interview-backup-<ts>/（防止预存文件被误判为本次产出，禁 rm）
  → 创建 child（agents.create + setup → mount('interview') + agentOptions + meta.cwd + followup brief + whenIdle）
  → child 读素材、问出第一个问题（turn-1.json，awaiting-user）
  → 插件把问题写到 idea7-data/interview/questions/<id>.json + communication.md → state=questioning
  → 主对话把问题呈现给负责人
  → 负责人回答 → 主对话写 idea7-data/interview/answers/<id>.json
  → 插件 followup 喂回回答 → child 继续（turn-2...）→ 重复
  → child 素材足够 → 按契约落盘 data-case.json → state=done（child handle dispose）
失败：spawn 失败 / child 结束但无 data-case 也无问题 → failed（带 reason，不静默）
```

## 5 · 持久化

| 文件 | 内容 |
|---|---|
| `idea7 书客松/plugins/ivq.cordis.js` | 插件源码（本文件，跨 session 重注册契约） |
| `ivq-BEHAVIOR.md`（本文件） | 行为契约 |
| `idea7-data/interview/requests/` | 请求队列（唯一内容源） |
| `idea7-data/interview/questions/` | 呈现给负责人的问题（<id>.json） |
| `idea7-data/interview/answers/` | 负责人回答（<id>.json；消费后归档为 .consumed-*.json，不删除） |
| `idea7-data/runs/<session>/` | interview child 落盘（turn-N / data-case / method-case） |
| `idea7-data/pitch/communication.md` + `progress.json` | 沟通日志（共享，只追加） |

## 6 · 契约（child 最终必须产出）

按 `idea7-data/db/schema/interview-spec.json`：data-case.json 含
seed_perspective / stimulus / memory_hooks / impression_candidates[]（= 访谈原话，禁 agent 造）/
corrections[] / interaction_skeleton / interaction / content_material[] / gaps[] / privacy[] / sources[]，
每条带 source + state。校验：`validate-interview.py`。

## 7 · 分工与不变量

- 插件 = 机械层：扫描/创建/relay/判状态/闭环；Agent = 语义层：写请求、读问题呈现给负责人、写回答、读产出继续讨论。
- 每次请求必须有终端状态（done / failed），不允许悬空。
- 问题呈现 = 插件写 questions/<id>.json + communication.md；主对话负责把问题转述给负责人（一次一个）。
- 回答 = 负责人原话；主对话不加工、不改写（保留原话，侧写是后面的事）。
- 回答文件消费后归档（.consumed-*），不删除（禁 rm）。
- 失败 → failed 带 reason，不静默；可修正后重新提交请求。

## 8 · 失败怎么办

- fs 不可用 → 停用并 console.error，不崩溃。
- agents/agentPresets 不可用 → 请求 failed（reason 写明）。
- child spawn 失败 → failed（reason 写明）。
- child 结束但无 data-case 也无问题 → failed（reason 写明），不静默。
- handle 丢失（跨 session 重启）→ failed（reason 写明），可重新提交请求。

## 9 · 与 task-loop / pitch-comm 的关系

- task-loop = 工单/任务闭环（执行中枢）；pitch-comm = 讨论中枢；ivq = 访谈驱动（采集中枢）。
- 三者共享 communication.md + progress.json，只追加。
- 典型流转：pitch-comm 讨论出"信 1 要访谈" → task-loop 注册 T-20260824-003 →
  ivq 请求（letter-1）→ interview child 多轮问答 → runs/letter-1-interview/data-case.json →
  validate-interview.py 校验 → 契约达标 → 信 1 从 impression_candidates 拍板 → 接线 pages-content。
