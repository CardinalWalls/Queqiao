# 这里是什么

这个项目已经结束黑客松阶段。当前活动线是 `idea6 鹊桥agent让异国恋可以说晚安/`：把「异国恋也可以说晚安」落成可执行的候选实现 H0。`idea5 鹊桥协议/` 停在探索，不再当主线。

# 找东西

- 做 Idea 6 时先读 `idea6 鹊桥agent让异国恋可以说晚安/AGENTS.md`。
- AUTHORITATIVE BASELINE：`idea6 鹊桥agent让异国恋可以说晚安/openspec/baseline/queqiao-mvp-baseline-review/`。M0 人验收已 PASS（2026-08-19）；施工单封在 `idea6 鹊桥agent让异国恋可以说晚安/openspec/changes/archive/2026-08-20-construct-m0-from-zero/`。Current Change 不得代替 Baseline。规范输入不是旧 Proposal。旧 `ship-m0-first-thing-agent` 不再当主工单。下一项是基线 M1。
- 只有追溯协议探索时才读 `idea5 鹊桥协议/`。Idea 1–4 都不是当前方案。
- 比赛期 OpenSpec 在仓库根 `openspec/changes/archive/`，不能当产品规格。
- 旧实验 change 已归档在 `idea6 鹊桥agent让异国恋可以说晚安/openspec/changes/archive/2026-08-19-gate-architecture-v01-experiments/`。其 E1/E2 PASS 整份作废，不得当架构证据。

# 能跑的东西

- Idea 6 的 OpenSpec：在 `idea6 鹊桥agent让异国恋可以说晚安/` 下跑 `openspec list --json`。
- 仓库根 `openspec/` 是比赛归档仓（被 gitignore），不要在那里开新 change。
- Idea 6 产品：在 `idea6 鹊桥agent让异国恋可以说晚安/` 下 `pnpm bootstrap` / `pnpm start`，打开 `http://127.0.0.1:8787/`。旧 overlay 的 `/health` 不是产品。旧 Python harness 不是被测系统。

# 硬规矩

- 不继续实现、修补或扩写 Idea 1–4；它们只保留为可追溯历史。（出处：用户 2026-08-16 裁定「之前的都要停下来」）
- 当前主线是 Idea 6 的 H0；Idea 5 不再当活动线。（出处：用户 2026-08-18 裁定「现在的主要任务在 idea6」）
- 总基线负责不再失忆；当前施工 change 不得代替 Baseline。（出处：用户 2026-08-19 纠正 propose 把开工基线误当成 M0 工单）
- 架构验证必须先写下候选实现 H 和真实 SUT；缺 H、或用替身程序冒充 SUT，不得开跑、不得记 PASS。（出处：用户 2026-08-18 本会话）
- 旧 A1/A2（实验稿里的 E1/E2）PASS 整体无效，不是「把测试脚本修一修」就能复活。（出处：用户 2026-08-18 本会话）
- DeepSeek Harness 源码只读，不在本仓库复制或修改。（出处：用户 2026-08-16；Idea 6 设计沿用）
- 常驻说明保持短小，只记录已确认边界。（出处：用户 2026-08-16 裁定「不要写太多」）
