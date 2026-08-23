# 结论

已经废弃。
因为 M0 是不成熟的需求+架构，一方面很空洞，没有实际的架构推进；另一方面，有错漏，修复很麻烦。

后来去研究了 dsh，发现未必跟我想的一样。
EAZO 的能力也没有研究落实。
前端什么效果体验我也没有想好。

## 过期的信息

“# 这里是什么

我是 Idea 6 的目录说明：这里要把「异国恋也可以说晚安」按已冻结的总基线做成可体验的产品。刚进 Idea 6、或要分清总基线和当前工单时读我。只改某份架构手写稿、或人已经知道路径时，不必读我。

# 找东西

- AUTHORITATIVE BASELINE：`openspec/baseline/queqiao-mvp-baseline-review/`（coverage-matrix、golden-scenarios、feasibility-preconditions、milestone-acceptance）。Current Change 不得代替它。M0 人验收已 PASS（2026-08-19）；下一项是基线里的 M1，不是重做 M0。
- M0 已封施工单：`openspec/changes/archive/2026-08-20-construct-m0-from-zero/`。落地后的行为合同在 `openspec/specs/`。旧 `ship-m0-first-thing-agent` 不再当主工单。没有活动的 M0 施工 change。
- 施工图：`queqiao_m0_engineering_design_v1.md`。手写来源：`架构讨论/开工基线.md`。旧 Proposal 不当规格。
- H0 包切分 / 调用点：`openspec/changes/freeze-h0-executable-architecture/`。
- 旧门禁实验：`openspec/changes/archive/2026-08-19-gate-architecture-v01-experiments/`。E1/E2 PASS 已作废。
- DSH 只读 submodule：`vendor/deepseek-harness/`，pin `99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`。不修改 vendor 源码。旧外部克隆 pin `47f9438…` 不是本施工单的 SUT。

# 能跑的东西

- 在本目录跑 `openspec list --json`。产品入口：`pnpm bootstrap` 然后 `pnpm start`，打开 `http://127.0.0.1:8787/`。施工口只在 `QUEQIAO_CONSTRUCTION=1` 时开。旧 `scripts/start-queqiao-runtime.sh`、`packages/dsh-overlay`、`/health` 不是完成证据。
- 旧 Python 替身在 `openspec/changes/archive/2026-08-19-gate-architecture-v01-experiments/harness/`，不是 SUT。

# 硬规矩

- 总基线负责不再失忆；施工 change 负责落地；milestone 负责人亲手判 Pass/Fail。不得把当前 change 提升成总基线。（出处：用户 2026-08-19 纠正 propose 把开工基线误当成 M0 工单）
- 人打开 URL 走完 GS-01 才是 M0 门。规格、目录、API、单元测试、DSH 配置都不是审核节点。（出处：开工基线 2026-08-19）
- 未认领的人不得拥有会代表他说话的 Agent。DSH Session 不是 Participant。（出处：用户 2026-08-18；基线 BL-004～006）
- 架构验证必须先写下候选实现 H 和真实 SUT；缺 H、或用替身程序冒充 SUT，不得开跑、不得记 PASS。（出处：用户 2026-08-18）
- 不修改 DSH 上游。不把 `ctx.jobs` 或 session-local schedule 当第一版 Heartbeat。（出处：用户 2026-08-18）
- Demo/产品面不得预填评测金句；改 onboarding/home/preset 先读 `.cursor/skills/demo-must-not-hardcode-eval/`，跑 `pnpm test:demo-oracle`。（出处：用户 2026-08-19「Demo 不该写死数据 Hack 评测」）
  ”
