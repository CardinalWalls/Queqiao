# 案例 · 入口页 v1 逐句判词（book-writing 案例）

> 类型：page-copy case（接受句/拒绝句记录）
> 状态：pending_review（待负责人审定；审定后补 feedback 列）
> 关联：`idea7-data/pages/entry-page-v1.md`、`idea7-data/pages-content.json`（cover.positioning/howto/preview 已注册）
> 方法：book-writing skill §2（从字段起草）→ §3（R1–R6 逐句门槛）

## 判词表（15 句）

| # | 句子（缩写） | 依据字段/原话 | 方法 | R1–R6 | 结果 | 负责人反馈（留位） |
|---|---|---|---|---|---|---|
| S1 | 《一千零一个晚安》 | cover.title（feedback#11） | 直接引用字段 | 全过 | PASS | — |
| S2 | 让时差变成一种呼吸。 | cover.subtitle（feedback#11） | 直接引用字段 | 全过 | PASS（开放决策） | — |
| S3 | 一对异国恋人，隔着时差。连一句晚安，都很难说出口。 | cover.situation（feedback#12） | 直接引用字段 | 全过 | PASS | — |
| S4 | 我入睡时，她的夜晚才开始… | we.timeOffset（overlap 渲染） | 字段渲染成句 | 全过 | PASS（项目层渲染，待确认） | — |
| S5 | 这不是一本只能读的书——它是一个工具… | 定位校正原话 | 转述原话为项目层句 | 全过 | PASS | — |
| S6 | 你要做的很简单：解释你的状态，解释你们正在处的事。 | 定位校正原话 | 转述原话 | 全过 | PASS | — |
| S7 | 经过一场讨论和访谈，它会变成一封完整的情书一样的东西。 | 定位校正原话 | 转述原话 | 全过 | PASS | — |
| S8 | 它从一段真实的异国恋里长出来… | PITCH P1 演练原话 + 定位校正 | 两句合并 | 全过 | PASS | — |
| S9 | ① 说出你此刻的状态… | 定位校正 + identity-and-now | 定位步骤转述 | 全过 | PASS | — |
| S10 | ② 说出你们正在处的事… | 定位校正 + RELATIONSHIP-MODEL topics/events | 定位步骤转述 | 全过 | PASS | — |
| S11 | ③ 一次讨论与访谈，把说不出口的部分，变成解释。 | 定位校正 + PITCH P2 insight3 | 定位步骤转述 | 全过 | PASS | — |
| S12 | ④ 一封情书一样的东西…她回应，它继续长。 | 定位校正 + INTERACTION-MODEL | 定位步骤转述 | 全过 | PASS | — |
| S13 | 书里：你们的状态 · 正在处的事 · 时间轴 · 话题… | book-model-pages 5 页 + RELATIONSHIP-MODEL §1.5 | 槽位合并成句 | 全过 | PASS | — |
| S14 | 她的那一面，还空着。 | cover.gameplay[1] + comp-entrust | 直接引用字段 | 全过 | PASS | — |
| S15 | 夏纳 · 上海/杭州 · 东八区 ｜ 英扎 · 罗马 · 欧洲中部时区 | we.people（identity-and-now 确认） | 字段直出 | 全过 | PASS | — |

## 本轮无拒绝句说明

入口页为**项目层 copy**（book-writing skill §3 R1 明确允许：cover 上允许项目层文案），全部句子直接来自字段或负责人原话转述，未做任何发明性扩写，因此无 R 项失败。真正的评审压力应在**侧写层文案**（后续 Night Unit 页）与**负责人读感**（本页即交审定）。

## 已知风险（诚实）

- S4、S2 是"字段渲染/开放决策"，不是负责人逐字原话——若负责人不认，按拒绝句处理，回写方法。
- S8 的"你也可以用它"是定位校正"人人能用"的转述，语义强度待负责人确认（开放决策 2）。

## 负责人审定记录（待填）

- [ ] 批准 / 打回
- [ ] 拒绝句编号 + 理由
- [ ] 判词升级（如某类句子反复被拒 → 升级 book-writing 规则）
