# E3.2.1 · 具体交互案例（嘱咐单元，基于完成模型）

> 对应大纲：§3.2.1「具体的交互案例仍然不明」。
> 状态：**待负责人审定**。本案例基于完成模型（`units/entrust-unit.json` + `model-constraints.md`），替换此前被否的看电影框架。

---

## 1 · 具体交互案例 = 嘱咐单元（承诺型）

**模型卡**（名字 + 双状态 + 流转链，四条全绿校验通过）：

| 项 | 值 |
|---|---|
| 名字 | 嘱托 |
| 访谈层状态 | confirmed（来自 interview-v1 落盘） |
| 书层状态 | sidewritten（丽江回忆）→ approved（嘱托句 P2） |
| 内容① 嘱托句 | 访谈落盘→结构化→侧写→**P2 View**（「不要输给自己」） |
| 内容② 丽江回忆 | 访谈落盘→结构化→侧写→**时间轴 View** |

**入口**：访谈是唯一授权入口——内容全部来自 `runs/interview-v1/`（嘱托原话 §97-98、丽江/贵州分别单元）。

## 2 · 交互怎么发生（不是审问）

- 书页展示我的那一面（经侧写转译）：她的嘱托 + 我履行它的状态；
- **她的位置**：她看到后，写下她怎么看——她有没有觉得我履行了约定（第二个反馈）；
- 隐私约束：我的履行细节（申请西班牙/存钱等）**不经侧写转译不进书页**；原始层只读。

## 3 · 数据流转链（模型→书页）

```
访谈落盘（runs/interview-v1）→ 结构化（tabular interpretations）→ 侧写（sidewrite/*.md）
→ 书页 View（page-slots：we.impressions / timeline / 她的位）
→ 她写下反馈 → 状态回流（approved→pending_review）→ 审定 → 新 approved
```

**状态机**：书层改动必须回流审定（approved→pending_review→审定→approved），原始层只读——防"书层瞎改"。

## 4 · 模型校验

`validate-model.py` 按 model-constraints.md 四条完成标准 → **consistent: True，0 违规**（`model-report.json`）。

## 5 · 审定要点
1. 嘱咐单元作为"具体交互案例"够格吗？
2. 丽江回忆侧写方向（`sidewrite/lijiang-memory-v1.md`）对吗？审定后转 approved。
3. 交互（她写下她怎么看）的呈现方式是否就是你要的第二个反馈？
