# dsc-1 一致性维持 Plugin · 行为描述（BEHAVIOR）

> 这个 Plugin 是"三库一致性"的**时刻维持机制**——不是手动跑的脚本。它每次激活（apply）时自动执行完整校验链 + 投影，数据一变、重跑插件即重新维持。
> 状态：v1（2026-08-22 闭环打通，pkg-21 运行中）。

---

## 1 · 它做什么（一句话）

**每次激活，把"三库数据 → 校验 → 页面投影 → 一致性报告"整个闭环跑一遍**：检查数据是否健康（结构/引用/映射三层），生成页面预览数据，报告一致与否。

---

## 2 · 什么时候触发（时刻维持）

| 触发方式 | 说明 |
|---|---|
| **Plugin 激活**（cordis_run / 更新） | 每次激活自动跑一遍（apply 直接执行，不依赖任何工具调用） |
| **数据变更后重跑** | 改了 `db/**` / `pages-content.json` 等任何数据文件 → 重跑 Plugin（run 或 update）→ 校验 + 投影立即更新 |
| 读报告 | 一致性结果落在 `idea7-data/apply-debug.json` + `book-preview.json`（含 engine 字段） |

**维持的意义**：数据是"活"的（访谈、你的校正、侧写都会改它）；每一次改动后重跑，就重新维持一次一致性。**没有"改了数据但没人检查"的空窗**——重跑是闭环动作，不是可选项。

---

## 3 · 检查什么（三层，全部执行）

| 层 | 检查项 | 谁执行 |
|---|---|---|
| **L1 页面字段溯源** | pages-content.json 每个有值字段必须带 source | JS（apply 内） |
| **L1 tabular 完整性** | 每字段必须带 source/destination/level/state | JS + Pydantic |
| **L1 结构** | level/state 枚举合法；无多余字段；value=null 必须带 note | **Pydantic 引擎**（canonical schema） |
| **L3 内容审查** | 渲染值不得含禁词（content-guard，来源反馈#1）；占位符文字（待侧写/投影自/缺/候选）不得当正文 | JS（投影时 sanitize + 记 violation） |
| **L3 数据来源** | timeline 等必须来自 pages-content 数据层（插件代码不硬编码内容） | JS |
| **L2 引用** | source→blob 存在；graph 边 from/to 存在 | JS + Pydantic |
| **L2 映射** | destination 命中 page-slots 槽位或映射表 | JS + Pydantic |
| **L2 投影图** | projects_to 边 from=主体/to=槽位；槽位 ∈ page-slots | Pydantic 引擎 |
| **软报告** | graph 节点未被 tabular 覆盖（不判失败，只报告） | JS |

**引擎调用方式**：apply 里通过 shell 调用 `_tools/venv/bin/python idea7-data/db/schema/models.py --json`，解析结构化结果合并进报告。路径含空格，命令用引号包裹。

---

## 4 · 失败怎么办（行为约定）

| 情形 | 行为 |
|---|---|
| 校验发现违规 | `consistent=false`，violations 列出具体问题（如 `fields.0.level 非法`）→ 预览页标记不一致 |
| Pydantic 引擎跑挂 | 引擎输出结构化错误（`consistent=false` + 具体 validation error），不裸崩溃 |
| 引擎不可用（shell 缺失） | 报告 `shell-unavailable`，JS 检查照跑 |
| 数据文件缺失/损坏 | 报告 fatal，不写错误预览 |

**原则**：校验失败**不静默**——宁可 consistent=false 显式暴露，不假装健康。

---

## 5 · 产物（每次激活写什么）

| 文件 | 内容 |
|---|---|
| `idea7-data/book-preview.json` | 页面投影数据 + `consistent` + `violations` + `engine` 字段（预览渲染它） |
| `idea7-data/apply-debug.json` | 运行诊断：jsViolations + engine 结果 + consistent |

---

## 6 · 与校验引擎的关系

- **Pydantic 引擎**（`idea7-data/db/schema/models.py`）= 权威校验器（canonical schema 定义 + 跨字段 validator）；
- **dsc-1 Plugin** = 执行器（每次激活调引擎 + 投影 + 报告）；
- **canonical JSON Schema**（`db/schema/*.schema.json`）= 跨环境合同（Eazo Zod 也消费它）；
- **page-slots.json / projection.json** = 映射锚点（destination 必须命中槽位；投影由图管理）。

**没有第二套规则**：Plugin 与引擎读同一份 schema/槽位/投影图，不各写各的。
