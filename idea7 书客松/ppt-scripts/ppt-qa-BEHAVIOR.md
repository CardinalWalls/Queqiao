# ppt-qa 插件 · 行为描述（BEHAVIOR）· v3（对接 ppt-pages 文档系统）

> PPT 质量把关插件。**每一页必须先过设计合同与设计系统检查，否则不许进路演。**
> 配套设计系统：`idea7 书客松/ppt-scripts/PPT-DESIGN-SYSTEM.md`（每页信息/信息层级/色板/组件纪律的唯一权威）。
> **文档系统（并行会话已建）**：`idea7-data/ppt/ppt-pages.json`（10 页六问字段 title/core/content/evidence/state）——**HTML 只从它渲染（render-ppt.py），不手改 HTML**。
> 机器校验：`idea7 书客松/ppt-scripts/validate-ppt.py`（可手动跑）；插件执行同逻辑。
> 输出：`idea7-data/ppt/qa-report.json` + 注入块【PPT 质量把关 · ppt-qa】。

## 1 · 它做什么（一句话）

**每次激活 / 每轮讨论 / 每次 workflow 结束，检查每一页脚本与 HTML 是否符合设计系统；违规即报，不许蒙混过关。**

## 2 · 检查项（对应 PPT-DESIGN-SYSTEM.md §5）

| 检查 | 内容 |
|---|---|
| L1 设计合同 | 每页脚本含：观众任务 / 页面类型 / 唯一核心判断 / 主视觉 / 内容预算 |
| L2 信息层级 | 正文≥14pt、说明≥12pt、caption≥9pt（HTML 字号，需人工复核） |
| L3 主视觉 | 每页有 img / 闭环图 / 表格，占主体 55–75% |
| L4 真实数据 | 引语/数字可追溯到 evidence；无旧 PPT（idea4 时代）friction 文案冒充 |
| L5 侧写合规 | 无「西班牙 / 七小时时差」等作废表述；只用罗马 / 东八区-欧洲中部 |
| L6 设计系统 | 色板 token（#07152B 等 7 个）；禁阴影/发光；禁卡片堆叠 |

## 3 · 触发方式

| 触发 | 动作 |
|---|---|
| Plugin 激活 | 全量跑一次 QA → 写报告 + 注入块 |
| agent/inbox/inserted（消息进入） | 跑 QA（改完脚本/HTML 后立即可见违规） |
| agent/turn-stopping（本轮结束） | 跑 QA |
| workflow/end | 跑 QA |
| 手动 | `python3 idea7 书客松/ppt-scripts/validate-ppt.py` |

## 4 · 持久化

| 文件 | 内容 |
|---|---|
| `idea7 书客松/ppt-scripts/PPT-DESIGN-SYSTEM.md` | 设计系统权威（每页信息/层级/色板/纪律） |
| `idea7 书客松/ppt-scripts/validate-ppt.py` | 机器校验脚本（可重跑） |
| `idea7 书客松/ppt-scripts/P{n}-*.md` | 每页脚本（含五项设计合同） |
| `idea7 书客松/ppt-build/*.html` | 每页成品 HTML |
| `idea7-data/ppt/qa-report.json` | QA 报告（consistent + violations + per-page） |

## 5 · 分工

- **插件 = 机械层**：扫描脚本/HTML、跑六项检查、写报告、注入块。
- **Agent = 语义层**：按设计系统写脚本 → 生成 HTML → 修到 QA consistent 为止。
- **负责人 = 终审**：QA 通过 ≠ 自动进路演；关键页（P1/P2/P3）仍由负责人拍板。

## 6 · 纪律（血泪教训，换环境必看）

1. **设计系统是唯一依据**：色板/字体/间距从 PPT-DESIGN-SYSTEM.md 取值，不从页面反推、不自己发明。
2. **每页开工前五项设计合同**（观众任务/页面类型/唯一核心判断/主视觉/内容预算）缺一项不开画布。
3. **严禁旧 PPT 内容冒充**：idea4 时代（鹊桥 Agent）的 friction/文案不是《1001 个晚安》的内容；只能来自 evidence 真实数据。
4. **侧写合规**：只用侧写后数据；"西班牙/7h"作废。
5. 修复流程：QA 报告指出违规 → 改脚本/HTML → 重跑 → consistent: True 才算过。
