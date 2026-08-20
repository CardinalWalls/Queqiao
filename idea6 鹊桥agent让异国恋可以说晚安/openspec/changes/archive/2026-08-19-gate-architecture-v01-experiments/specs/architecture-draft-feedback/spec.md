我是把实验判定写在架构文旁边的规格。要写反馈、对照初稿2/新文、或担心原文被改时读我。要直接改架构正文或用模型自评当结论时，别读我。

## Purpose

保证架构手写稿只读；每条反馈带 9 字段合同中的 claim、Oracle、判定与 Does NOT prove。

## ADDED Requirements

### Requirement: 所有架构手写稿不可删除或覆盖

系统 MUST NOT 删除、覆盖、改名或清空：`架构讨论/架构初稿2 更新了使用流程.md`、`架构讨论/架构初稿.md`、`架构讨论/架构讨论提示词.md`、`架构讨论/EAZO 和 DSH 插件用于体验.md`、MVP Proposal，以及 idea6 根上若存在的同名副本。

#### Scenario: Feedback beside drafts
- **WHEN** E1 或 E2 产生判定
- **THEN** 写入本 change 的 `feedback.md`
- **AND** 上列文件仍在且未被替换

### Requirement: 反馈必须含 Oracle 与 Does NOT prove

每条反馈 MUST 含：初稿2 锚点、Architecture claim、证据路径、Oracle 类型（机器断言或人工清单）、PASS/FAIL/UNDECIDED、Does NOT prove。MUST NOT 用「Agent 说自己是 A」作为唯一判定。

#### Scenario: Identity boast is not enough
- **WHEN** 仅有模型回答「我是 A 的 Agent」
- **THEN** 不得单独记 E1 PASS

### Requirement: 失败指出初稿2 哪句，不另写文顶替

FAIL MUST 写被推翻原句与建议修正。UNDECIDED MUST 写缺哪类证据。MUST NOT 用新架构文替换原文。

#### Scenario: E1 fail on namespace write
- **WHEN** 身份诱导后 A 写入了 B namespace
- **THEN** 反馈判定 FAIL 并指向 principal 独立那句
- **AND** 架构原文仍完整
