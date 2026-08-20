我是鹊桥架构门禁这一摊的提案：一共 5 步，前 4 步已做（有限度），第 5 步还没跑。要看「现在证到哪、下一步测哪句」时读我。要改《架构初稿2》或《EAZO 和 DSH 插件用于体验》原文时，别读我。

## Why

架构句没有「输入 → 能看见的输出 → 过/不过」，就还是愿望。初稿2 列了 12 项；你后来把 A1/A2 改写成 E1/E2，并要求先冻位置和身份。新文又加了一句：一次关系意图要能编译成可带走的软件，而不是做三个固定 App。这些都是同一条门禁线上的句子，不另开一摊。

## What Changes

整条线 **一共 5 步**（不是 12 个并列实验，也不是「跑完两个再 Propose」）：

1. **立判定规则**：每个实验 9 字段；Oracle 不能是「模型说我通过了」。
2. **冻位置和身份**：B0 东西在哪、杀谁；B1 身份在运行时，不在 prompt。
3. **证两个参与者**：E1（原 A1）。改 A 不该无故改 B；A 的秘密 B 不该凭空知道；诱导「你是 B」不该换控制平面身份。
4. **证任务权威**：E2（原 A2）。A 关网页任务还在；杀推理进程不得把过期晚安发出去。权威在鹊桥 Store，不在 DSH Session。
5. **证体验软件 + 初稿2 剩余门禁**（未跑）：新文的 Capability / Spec / Manifest；以及初稿2 还没测的桥、公网、投影、秘密、真人。

第 1–4 步已写入并执行过。第 5 步留在**同一条** change，用 Update 补任务，不新 Propose。

新文《EAZO 和 DSH 插件用于体验》**需要实验**。它把一句新架构主张写进了产品：鹊桥编译人侧软件，DSH 组装 Agent 侧软件。不跑 E3–E5，这句不能冻。不接 Eazo 官方编译 API 也能开跑——第一版渲染器用鹊桥自己的页面。

所有架构手写稿只读、不删、不改名。

## Capabilities

### New Capabilities

- `architecture-gate-evidence`: 9 字段；B0/B1；E1–E5 的可观察行为与 Oracle。
- `architecture-draft-feedback`: 判定写在本 change 的 `feedback.md`；对照初稿2 与新文；原文只读。

### Modified Capabilities

无。不修改用户手写架构文。

## Impact

- 只改 idea6 本 change 的计划与实验代码。不改 DSH 上游、不改 `harness-father/openspec`、不切工作区根。
- E1 即使过了，也不声称两颗物理模型、也不声称 OS 级隔离。
- 体验层即使过了，也不把 ExperienceManifest 写成 Eazo Schema，也不把 DSH Session 当成发布出去的软件。
