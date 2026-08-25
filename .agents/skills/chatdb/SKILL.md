# ChatDB · Idea 7 访谈案例提炼

ChatDB 是访谈回合到 Tabular 的提炼工序，不是摘要器。

## 输入

- `idea7-data/interview/cases/<case>.json`：案例状态机、材料盘点、负责人回答/拒绝/纠正
- `idea7-data/runs/<session>/turn-N.json`：原始回合
- `idea7-data/runs/<session>/data-case.json`：访谈契约产出
- `idea7-data/db/schema/interview-spec.json`：字段语义
- `idea7-data/db/schema/book-spec.json`：书籍字段语义

## 每条输出必须回答

1. 这是事实、解释、候选、校正还是缺口？
2. 它来自哪个回合或原始材料记录？
3. 哪个案例实体承载它？
4. 它被哪个书籍字段消费？
5. 当前状态是什么：declared / observed / verified / rejected / pending？

## 绝不做

- 不从旧 blob 改写句子为原话
- 不把 `source` 自由文本当 provenance
- 不把 Graph 边当事实来源
- 不把负责人拒绝的问题丢掉
- 没有真实 data-case 时不写正式 Tabular 行

## 输出

ChatDB 生成案例命名空间中的候选结构化产物：

- `tabular-candidates.json`
- `relation-candidates.json`
- `book-field-map.json`
- `chatdb-report.json`

只有负责人确认后，候选才可合并到正式 Tabular；Graph 只能由已确认的 Tabular 候选投影。
