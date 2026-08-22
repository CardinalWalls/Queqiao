# 页面两层闭环 Plugin · 行为描述（BEHAVIOR）

> 页面设计从散落文档升级为两层闭环，两层各有一个 Plugin 执行体：
> - **第一层 · 整本书布局**（book-layout）：持续审视整本书的页面布局，不设完成态；
> - **第二层 · 每页处理**（page-process）：对每一页跑同一套检查，循环直到每页做完。
> 状态：v1（2026-08-22，bkl-7 运行中）。

---

## 1 · 为什么是两层

```
第一层 · 整本书布局设计（book-layout）
  综合页面定义集（page-definitions.json）→ 检查布局合理性 → 报告 → 你调整 → 再检查
  （这是"不断优化调整的一件事"，原则待清晰，不闭环、不设完成）

第二层 · 每页处理（page-process）—— 可重复闭环，对每一页跑一遍
  某页定义 → 检查该页数据 → 功能细化/写文案(book-writing) → 你审定
  → 进 pages-content → 投影 → 预览 → 下一页，直到每页 done
```

- **第一层先行**：先有整本书的布局和每页定义，才能把定义交给第二层；
- **第二层可重复**：不每页发明新流程，就是"拿页面定义 + 文档标准 → 跑标准动作"；
- **循环直到每页做完**：不是只做 P1，是逐页过一遍。

---

## 2 · 第一层 · book-layout Plugin（bkl-7/pkg-22）

### 做什么

每次激活，读取 `pages/page-definitions.json` + `db/schema/page-slots.json`，检查整本书布局合理性，输出 `pages/layout-report.json`。

### 检查什么

| 检查项 | 说明 |
|---|---|
| 无漏页 | 定义覆盖的页 vs `order` 顺序，缺页报 gap |
| 每页结构完整 | role / goal / 读者四问（entry/stay/feel/next）/ 层级（subject/sub/body/meta）都齐 |
| 槽位引用存在 | 每页 slots 必须命中 page-slots 清单 |
| 角色不重叠 | 同一槽位不被多页声明为主体槽位 |

### 何时触发 / 产物

- 激活时自动跑（apply 直接执行，同 dsc-1 模式）；
- 布局演进（加页/改角色/改顺序）→ 重跑 → 重新审视；
- 产物 `pages/layout-report.json`：每页 state=ok/gap + gaps 列表。

### 为什么"不闭环"

第一层是**持续审视机制**：整本书布局的原则尚不清晰（哪些页、什么顺序、每页角色），它随素材和你对书的理解演进。Plugin 每次激活重新审视当前布局，报告 ok/gap——**不设"全绿即终态"**。

---

## 3 · 第二层 · page-process Plugin（bkl-7/pkg-23）

### 做什么

每次激活，对每一页：把该页定义的 slots 解析到 pages-content.json 的实际值，判定该页状态，输出 `pages/page-process-report.json`。

### 判定规则

| 状态 | 含义 |
|---|---|
| `defined` | 该页槽位全部无数据（只定义了页，没填内容） |
| `in-progress` | 部分槽位有数据 |
| `done` | 该页全部槽位有数据（可进审定/渲染） |

### 何时触发 / 产物

- 激活时自动跑（同一插件内第二包）；
- 每页内容变更 → 重跑 → 状态更新；
- 产物 `pages/page-process-report.json`：每页 state + filled/empty 槽位列表。

### 它揭示什么（价值）

第二层检查会暴露"预览显示但数据没有"的漂移——例如 timeline 页的 periods 在 preview 里是插件硬编码的，但 pages-content 里没有对应字段 → 报告 defined。这正是 book-preview-consistency 不变量（展示的每块背后必须有数据）。

---

## 4 · 与现有部件的关系

| 部件 | 职责 | 不重叠处 |
|---|---|---|
| **dsc-1**（三库一致性） | 三库数据健康（结构/引用/映射） | 数据层守门 |
| **bkl-7 book-layout** | 整本书布局合理性 | 页面层 · 第一层（布局） |
| **bkl-7 page-process** | 每页数据完备性 | 页面层 · 第二层（每页） |
| **Pydantic 引擎** | canonical schema 权威校验 | 数据层 · 结构合同 |
| **book-writing / reader-guide** | 写文案 / 读者问题方法 | 工序层 · 方法 |

**没有第二套规则**：两层 Plugin 读同一份 page-definitions.json + page-slots.json，不各写各的。

---

## 5 · 产物汇总

| 文件 | 谁写 | 内容 |
|---|---|---|
| `pages/page-definitions.json` | 综合七份文档 | 整本书每页定义（角色/目标/读者四问/层级/槽位/状态） |
| `pages/layout-report.json` | book-layout | 布局合理性：每页 ok/gap + 重叠报告 |
| `pages/page-process-report.json` | page-process | 每页数据完备性：defined/in-progress/done + 缺什么 |
