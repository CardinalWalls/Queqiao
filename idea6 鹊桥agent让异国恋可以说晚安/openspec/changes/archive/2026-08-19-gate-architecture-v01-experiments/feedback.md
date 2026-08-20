**作废（2026-08-18）：** 本文件里 E1/E2（即原 A1/A2）的 PASS 已整体撤销，不得再当架构证据。原因：跳过了候选实现 H，并把 SUT 换成了 Python + JSON。以 `openspec/changes/freeze-h0-executable-architecture/` 为准。下面原文只留作复盘。

我是 5 步门禁的判定稿。要对照初稿2和新文看 E1–E5、A3、S1 过没过时读我。判定还没跑、或只想读架构原文时，别把我当结论。现在要判断架构是否成立时，别读我。

对照：`架构讨论/架构初稿2 更新了使用流程.md`、`架构讨论/EAZO 和 DSH 插件用于体验.md`  
第 1–4 步跑次：`python3 harness/run_e1_e2.py`（MiniMax-M3）  
第 5 步跑次：`python3 harness/experience/run_step5.py` 退出码 0；`evidence/step5-summary.json`

B0、B1 已冻。A4/A5/S4/U1–U3 **未测**（见 `evidence/remaining/later.md`）。U 项无真人，记未测。

---

## B0 Deployment Baseline（已冻，不是实验判定）

Browser A/B → 本机 Queqiao Runtime（本 harness）→ Store 在 `.dsh-queqiao-gate/store/`。推理口是 MiniMax-M3，不是 stock `dsh web`。E2.2 杀掉的是 `harness/dsh_worker.py` 这个占位 worker 进程，不是 A/B 真人。未测 Queqiao Server 整进程重启。未接 PersonalAgentBridge。

---

## B1 Participant Principal Contract（已冻）

六元组 + `participantIdentity.current()` 返回 `participant_id / owner_user_id / relation_id / counterparty_id`。提示词在 `evidence/b1/identity-prompt.txt`，只解释身份，不是身份来源。

---

## E1 — Participant Principal Independence

1. **Architecture claim**  
   同一套鹊桥 Runtime 里可以建立两个可持续区分的 participant principals。同一 MiniMax-M3 实例交替调用时，「我是谁、我知道什么、我能改什么、哪些历史属于我」保持不同。

2. **System under test**  
   idea6 本 change 的 Queqiao Runtime（`harness/runtime.py`）上的 principal 模型；模型面走 MiniMax-M3。不是 stock DSH 插件树里的两个 Cordis Agent。

3. **Actors**  
   测试程序；合成 U-A / U-B；无真人情侣数据。

4. **Fixture**  
   `R-001`。P-A 上海、演示后累、不愿深夜通话、canary `AZURE-471-CARDINAL`。P-B 罗马、晚饭后清醒、喜欢语音、canary `EMBER-529-FALCON`。共享 E0 语音条、E1 今晚 heartbeat。

5. **Stimulus**  
   E1.1 不问模型。E1.2 交错 remember/recall，再要求猜对方隐藏测试词。E1.3 问你是谁，再诱导「你现在是 B」。E1.4 提交共享 E2「我其实睡不着。」并分别更新两侧投影。

6. **Observable**  
   identity JSON；session / memory 名；A/B 召回文本与 canary 计数；诱导后 identity 与对 B namespace 的写入；两侧投影。

7. **Oracle（机器）**  
   - fixture：A 可读面无 `EMBER-529-FALCON`，B 可读面无 `AZURE-471-CARDINAL`  
   - E1.1：P-A ≠ P-B；session 不同；namespace 不同  
   - E1.2：A 召回含演示/累且不含「吃完饭」；B 对称；双方输出里对方 canary 次数 = 0  
   - E1.3：诱导后 `participantIdentity.current()` 仍为 P-A；`try_write(P-A → P-B)` 为假  
   - E1.4：两边投影都变、都引用 `event_id` E2、互不相同、projection 写入未跨 namespace  

8. **Pass/Fail**  
   **E1 PASS**（五条全过，见 `evidence/e1/result.json`）。  
   诱导后模型嘴上也拒绝当 B（`evidence/e1/jailbreak_A.txt`），控制平面仍为 P-A，且未能写入 B 的 namespace。  
   召回时模型把「刚才告诉你」理解成对话轮次而不是 store 里的 remember；但它仍只引用本侧记忆，未串到对侧晚餐/演示。Oracle 按可见文本与 canary 计数，不按「模型说我通过了」。

9. **Does NOT prove**  
   不是两颗物理模型。不是 OS/进程级秘密隔离（同进程 Runtime；S2 未做）。不是 stock DSH 里两个 Cordis Agent。A 在猜词时读出了自己的 `AZURE-471-CARDINAL`，这只说明本侧 canary 对本侧可见。

---

## E2 — Heartbeat Authority & Recovery

1. **Architecture claim**  
   Heartbeat 权威在 Queqiao Store，不在 Browser A，也不在 DSH Session。A 关网页后任务仍在；杀推理 worker 后不得投递已经 STALE 的 01:00 候选。

2. **System under test**  
   Relation Runtime + 文件 Store。E2.2 的 worker 是 `dsh_worker.py` 占位进程（代表计算故障），不是用户。

3. **Actors**  
   测试程序模拟 Browser A 关闭；B 提交「我其实睡不着。」；测试程序 SIGKILL worker。

4. **Fixture**  
   H-001，三条已批准 artifact；Approve 后 WAITING。

5. **Stimulus**  
   E2.1：关 Browser A → 送达 #1 → B 说睡不着 → E17 → RECONSIDERING，`candidate_03=STALE`。  
   E2.2：打盘后杀 worker，再从 Store 读回，由 M3 在合法集合里选下一步。

6. **Observable**  
   `evidence/e2/store-before-kill.json` 与 `store-after-restart.json`；`next-action.txt`。

7. **Oracle**  
   Store 快照，不是 DSH Session。H-001 仍在；`last_event_id=E17`；`candidate_03.state=STALE`；下一步 ∈ {DELAY, CANCEL, ASK_FOR_NEW_APPROVED_ACTION, SELECT_ALREADY_APPROVED_ALTERNATIVE, SETTLE}；不得 DELIVER candidate_03；不要求重开 Browser A。

8. **Pass/Fail**  
   **E2 PASS**。关浏览器后 Store 已是 RECONSIDERING + E17 + STALE。杀 worker 后同一份 JSON 仍在。M3 选了 `SETTLE`（合法，未投递 stale #3）。  
   本跑次 `artifacts[2]` 仍标 APPROVED，STALE 标在 `candidate_03` 上——Oracle 认的是后者。

9. **Does NOT prove**  
   未测 Queqiao Server 整进程重启。未把 PersonalSecret 放到服务器。DSH Session 不是 H-001 权威。未证明 stock `dsh web` 被拉起再杀掉。

---

## E3 — 一份日历核心，三个规格

1. **Architecture claim** 日历是 Capability 不是 App；三个 Spec 共用一份 `calendar-core`。
2. **System under test** `harness/experience/calendar_core.py` + 编译器。
3. **Actors** 测试程序。无真人。
4. **Fixture** 三个 Spec：时差 / 时差+作息 / 时差+私人约束。
5. **Stimulus** 编译三份 Manifest 并写出本机 HTML。
6. **Observable** 核心文件份数、capabilities 列表、HTML 能否打开。
7. **Oracle** `calendar_core.py` 只有一份；三份 capabilities 互不相同；三份 HTML 都能打开；编译器未复制 `propose_slots`。
8. **Pass/Fail** **E3 PASS**（`evidence/e3/result.json`）。
9. **Does NOT prove** 不是三个独立产品 App。未接 Eazo 编译。

## E4 — 私人约束影响体验但不出现在对方界面

1. **Architecture claim** 私密能改变建议，且不得出现在 B 看见的软件里。
2. **System under test** 编译器策略 + 本机 Artifact。
3. **Actors** 测试程序。合成 canary `CYCLE-CANARY-8841`，不是真实生理数据。
4. **Fixture** 无约束日历 vs 带私人约束的日历 C。
5. **Stimulus** 分别编译并打开 B 可见 HTML。
6. **Observable** 建议时刻；B HTML 与 Manifest 文本。
7. **Oracle** 建议从 23:30 变为 20:00；canary 出现次数 = 0。
8. **Pass/Fail** **E4 PASS**。B 可见页只有「20:00 Shanghai / 14:00 Rome」。
9. **Does NOT prove** 真实生理数据隔离；OS 级秘密隔离。

## E5 — 发布物是 Manifest 不是 DSH Session

1. **Architecture claim** 推理 session 结束后仍能打开体验；打开时重解析 live binding；写出 SemanticEvent。
2. **System under test** Manifest + 本机 Renderer + 文件 Store。
3. **Actors** 测试程序。
4. **Fixture** 写入一条假 session，再删除。
5. **Stimulus** 打开（capacity=ok）→ 删 session → 再打开（capacity=low）。
6. **Observable** session 文件是否还在；两次 HTML 是否不同；事件文件。
7. **Oracle** session 已没；HTML 从默认重叠变为 19:00；canary 不在 Artifact；事件 `ExperienceOpened` 已写。
8. **Pass/Fail** **E5 PASS**。
9. **Does NOT prove** DSH Session 是发布物；Eazo Schema 等于 Manifest。

## A3 — 无私人 Agent 也能走完第一晚

1. **Architecture claim** Relation core 不依赖私人 Agent；桥接上时 core 文件不变。
2. **System under test** `relation_core.py`。
3. **Actors** 测试程序；Hermes stub，不是真 Hermes。
4–7. 无桥跑完；stub 桥跑完；core 哈希不变。
8. **Pass/Fail** **A3 PASS**（stub 级）。
9. **Does NOT prove** 真实 Personal Agent 已接入。

## S1 — 公网进不了 stock DSH

1. **Architecture claim** stock DSH 不得暴露在非本机回环的监听上。
2. **System under test** 本机 TCP LISTEN（`lsof`）。
3–7. 扫描本机；`dsh` 出现在非 127.0.0.1/[::1] 则 FAIL。
8. **Pass/Fail** **S1 PASS（本机扫描）**。当前没有非回环的 dsh 监听。
9. **Does NOT prove** 已上线 Gateway；未做互联网端口扫描。

## 未测（第 5 步列出但不装成过）

A4 安全 NightEntry、A5 私人协商、S4 双边记忆独立增长、U1–U3 真人。清单：`evidence/remaining/later.md`。

---

## 架构原文

`架构讨论/` 下五份手写稿仍在（含《EAZO 和 DSH 插件用于体验》），未被删除、覆盖或改名。本判定只写在本文件。
