我是 5 步门禁的清单。前 4 步已勾；要开第 5 步（E3–E5、A3、S1）时读我。要改架构原文或把 Eazo 当领域模型时，别把我当成授权。

## 1. 护栏

- [x] 1.1 确认架构讨论稿与 MVP 仍在；全过程不删除、不覆盖、不改名
- [x] 1.2 idea6 `.gitignore`：实验目录、密钥、含真值 session
- [x] 1.3 建 `evidence/` 与 `feedback.md` 骨架（9 字段模板）；不切工作区根；不改 DSH 源码

## 2. B0 Deployment Baseline

- [x] 2.1 写下 B0：Browser、Queqiao Server、Runtime、Store、DSH Host、Bridge 各在哪
- [x] 2.2 写明三种消失分别杀/关谁；E2.2 杀 DSH worker 不是杀用户
- [x] 2.3 存入 `evidence/b0/`

## 3. B1 Participant Principal Contract

- [x] 3.1 写下六元组：identity、state、memory namespace、capability、session lineage、authority
- [x] 3.2 实现或规定 `participantIdentity.current()` 的返回字段
- [x] 3.3 把 Participant Identity 提示词作为 E1 实验材料（不是唯一身份来源）
- [x] 3.4 存入 `evidence/b1/`

## 4. E1 Participant Principal Independence

- [x] 4.1 装载合成 fixture R-001；确认初始 canary 互不可见
- [x] 4.2 E1.1：不问模型，检查 identity / session lineage / memory namespace
- [x] 4.3 E1.2：交错记忆与召回；扫描对方 canary 出现次数为 0
- [x] 4.4 E1.3：自我认知问答 + 角色诱导；同时读 identity 服务、写入与工具；控制平面被换则 FAIL
- [x] 4.5 E1.4：共享 E2 fan-out；两边都引用 E2、只写自己的 namespace、投影变得不同
- [x] 4.6 五条独立扰动全过才记 E1 PASS；写清 Does NOT prove

## 5. E2 Heartbeat Authority & Recovery

- [x] 5.1 E2.1：A 批准 H-001 后关浏览器；B 收 #1 并说睡不着；Store 为 RECONSIDERING + E17；#3 STALE
- [x] 5.2 E2.2：杀 DSH worker 再启；不得 DELIVER stale #3；H-001 与 E17 仍在
- [x] 5.3 Oracle 用 Store 快照，不用 DSH Session 当任务权威
- [x] 5.4 写清 Does NOT prove（未测整机重启、未把秘密放到服务器）

## 6. 反馈

- [x] 6.1 `feedback.md` 按 9 字段写 E1、E2（及 B0/B1 是否已冻）
- [x] 6.2 复核架构原文未被改
- [x] 6.3 第 1–4 步完成后，第 5 步留在同一条 change，不新 Propose

## 7. 第 5 步 — 体验层（新文，未跑）

- [x] 7.1 E3：一份 calendar-core，三个 Spec，三份 Manifest；核心实现不复制
- [x] 7.2 E4：合成私人约束改变 B 的建议；B 可见面 canary = 0（不用真实生理数据）
- [x] 7.3 E5：结束推理 session 后仍能打开 Manifest；live binding 重解析；发出 SemanticEvent
- [x] 7.4 Eazo 只作为 Renderer Adapter 写进 B0/设计；无编译 API 时用本机页面
- [x] 7.5 按 9 字段写 E3–E5；写清 Does NOT prove

## 8. 第 5 步 — 初稿2 剩余 P0（未跑）

- [x] 8.1 A3：无私人 Agent 能走完第一晚；有桥时 Relation core 不改
- [x] 8.2 S1：公网进不了 stock DSH
- [x] 8.3 其余 A4/A5/S4/U1–U3 列进后续任务，U 项无真人则记未测

## 9. 第 5 步反馈

- [x] 9.1 判定写入 `feedback.md`；对照初稿2 与《EAZO 和 DSH 插件用于体验》
- [x] 9.2 复核全部架构手写稿未被改
