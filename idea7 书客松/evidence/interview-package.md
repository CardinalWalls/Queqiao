# E3.2 · 访谈证据包（数据 + 方法 + 截图）

> 对应大纲：§3.2「这个访谈就是我跟这个本地这个项目进行的一些聊天吧。然后你可以梳理他的数据和方法……这里需要展示的是一种结构化的访谈方法和截图。」
> 状态：**待负责人审定**。
> 数据源：`idea7-data/runs/`（6 轮访谈）+ `interview preset`（八原则 + 封闭子 Agent + 自动落盘）。

---

## 1 · 访谈是什么（大纲原话的落地）

访谈 = 我跟**本地这个项目（interview Agent）**的聊天。它的本质是**对我印象的提取**：
- 我对这段关系的重要课题、重要印象；
- 我对一些挑战问题的回应；
- 数据与方法分离落盘，全部可追溯。

## 2 · 结构化访谈方法（八原则 + 运行机制）

**方法载体**：`interview` preset（`~/.minke/harness/.agent-presets/interview/`）+ `interview-method` skill 八原则：

1. **提问要具体**：一次只问一个问题，指向一个具体的东西；
2. **顺着对话推进**：下一问从上一句延伸，绝不照预设清单；
3. **善用记忆切口**：从深刻、不设防的共同记忆切入；
4. **尊重边界**：允许拒绝，停顿留白；
5. **客观倾听记录**：不擅自加情绪；
6. **重视重复**：重复即关键信息；
7. **核实保留原貌**：creator 说的话保留原话，不改写；
8. **核心**：用心说话，真诚沟通。

**运行机制**（封闭子 Agent，由 Host 插件在 apply 里直接驱动）：
```
Plugin apply → ctx.agents.create + setup → agentPresets.mount(childCtx, 'interview')
             → agentOptions {provider, model} + meta.cwd
             → child 自主提问、自主落盘
落盘：idea7-data/runs/<childSessionId>/turn-N.json + data-case.json + method-case.md
```
**数据与方法分开**：data-case.json（数据）+ method-case.md（方法）分开存，方法失败分类记录（data_representation / downstream_mapping / privacy_authorization…）。

## 3 · 访谈数据（runs 清单）

| 轮次 | 产物 | 要点 |
|---|---|---|
| `runs/interview-v1/` | README + data.json + method.md | 第一访谈案例包：丽江/贵州分别、她的嘱托、三个计划 |
| `runs/core-understanding/` | data-case.json | 每天流动的是什么（分享欲/人生话题/鼓励/信仰）；为什么没分开（痛苦≠该分开）；这本书是什么（真实、特别、值得投入） |
| `runs/identity-and-now/` | data-case.json | 化名（夏纳/英扎）、城市与时区（上海·东八区 / 罗马·欧洲中部，6h/7h）、现状行动清单 |
| `runs/idea7-interview-1787408204400/` | turn-1 + data-case + method-case | **三个计划校正**：不是事实清单，是告别记忆 + 对关系的一种解释；今晚做的事是对三个计划的回应 |
| 其余 3 轮 | turn-1.json | 访谈问题轮次 |

## 4 · 访谈截图（对话视图，turn-1 + 负责人原话）

> 呈现：interview Agent 的提问 → 负责人（creator）的确认与校正，均来自落盘文件，未加工。

**问题（interview Agent 问，turn-1.json 原样）**：
> 「丽江分别时你给我定的那三个计划，我一直在做。你看我现在在做的事：鹊桥、一千零一个晚安黑客松、学 DSH Harness、申请西班牙、找工作、做个人网站，还有三个月存三千块，攒着给你买礼物——你觉得，这算是对我们那三个计划的回应吗？」

**回答与校正（负责人原话，data-case.json 原样）**：
> - 三个计划不是事实清单，是丽江分别时刻的**记忆** + 对这段关系的一种**解释**（互相的嘱托与对未来的期待）；
> - 今晚做的这些事，是**对那三个计划的回应**（回应关系是否成立，由她判断确认——这是留给她的问题）；
> - 书中**以交互呈现**：我的回应 → 问她「这是不是对那三个计划的回应」→ 她的回应作为活的延续。

**方法层记录（method-case.md 摘要）**：
> 校正主分类 `data_representation`：旧表示把活材料压成"待填事实清单"，校正为"记忆 + 解释"节点 + response-to 关联；同类方法问题第二次出现 → 记录为案例并给出升级候选（不擅自改 Skill）。

## 5 · 审定要点

1. 截图呈现（问题 + 原话）是否可直接用于 PPT？（无真名、无地点细节）
2. 八原则 + 运行机制是否就是你要展示的"结构化访谈方法"？
3. 是否需要补一个更短的"一屏访谈截图"（只留一问一答）用于 PPT？
