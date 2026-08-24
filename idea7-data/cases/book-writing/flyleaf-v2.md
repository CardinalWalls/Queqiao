# 案例 · 扉页 v2 逐句判词（book-writing 案例）

> 类型：page-copy case（接受句/拒绝句记录）
> 状态：pending_review（待负责人审定）
> 关联：`idea7-data/pages/flyleaf-v2.md`、`idea7-data/pages-content.json`（flyleaf 块已注册）
> 来源背景：自 entry-page-v1 的 S13/S14/S15 移入（2026-08-23 负责人反馈：'关于我们'信息 → 第二页）

## 判词表（4 句）

| # | 句子 | 依据字段/原话 | 方法 | R1–R6 | 结果 | 负责人反馈（留位） |
|---|---|---|---|---|---|---|
| F1 | 夏纳 ｜ 英扎（归属 byline） | we.people[].alias（identity-and-now 确认） | 字段直出 | 全过 | PASS | — |
| F2 | 她的那一面，还空着。 | cover.gameplay[1]（原话）+ comp-entrust（响应位 awaiting_response） | 直接引用字段 | 全过 | PASS | — |
| F3 | 书里：你们的状态 · 正在处的事 · 一路走来的时间轴 · 正在讨论的话题——一晚一晚长出来。 | book-model-pages.md（5 页）+ RELATIONSHIP-MODEL.md §1.5（一晚单元） | 槽位合并成句 | 全过 | PASS | — |
| F4 | 夏纳 · 上海/杭州 · 东八区 ｜ 英扎 · 罗马 · 欧洲中部时区 | we.people[].alias/city/timezone | 字段直出 | 全过 | PASS | — |

## 说明

- F1 是本页主体（"这本书目前属于谁"）；F2 是情感落点（show-don't-tell：空着 = 待她补）；F3/F4 为预告与元信息。
- 拒绝点已在前一版案例（entry-page-v1）登记：句子本身 PASS，错位的是**页面归属**，不是句子。
- 旧 PAGES-DESIGN 扉页的"一句含义"槽位未用（待负责人定是否补）。

## 负责人审定记录（待填）

- [ ] 批准 / 打回
- [ ] 拒绝句编号 + 理由
