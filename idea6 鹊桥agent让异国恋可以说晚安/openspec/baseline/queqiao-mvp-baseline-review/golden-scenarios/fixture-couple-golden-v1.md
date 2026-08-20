我是八个黄金场景共用的固定数据。写 GS fixture、或核对上海/罗马这对情侣的字段时读我。想改城市、时区或故事来迁就代码时别读我——这些值不许改。

# 2. Acceptance Test Asset｜8 个 Golden Scenarios

所有 Scenario 都是**固定数据资产**。工程实现不能修改测试故事来适应代码。

## 公共 Fixture

| 字段                  | 固定值                           |
| --------------------- | -------------------------------- |
| Couple fixture        | `couple_golden_v1`               |
| A timezone            | `Asia/Shanghai`                  |
| B timezone            | `Europe/Rome`                    |
| A Personal Agent      | 默认 `NONE`                      |
| B Personal Agent      | 默认 `NONE`                      |
| A approved audio      | `artifact_goodnight_001`         |
| A Working Stack       | `stack_a_001`                    |
| Relation task         | `heartbeat_001`                  |
| A Participant Package | `pkg_a_001`                      |
| B Participant Package | 仅在 claim 后存在                |
| B invite slot         | `slot_b_001 / INVITED_UNCLAIMED` |

---
