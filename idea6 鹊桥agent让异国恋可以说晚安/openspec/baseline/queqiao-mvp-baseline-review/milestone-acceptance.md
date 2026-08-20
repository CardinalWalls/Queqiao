我是人亲手体验的审核门：每个 milestone 只有 LIVE EXPERIENCE → PASS 或 FAIL 打回。要决定现在该让人点开什么、或想用「代码写了」交差时读我。已经在某一张施工单里实现某一个 GS 的内部步骤时，去读那张 change，别把整条链当成当前工单。

# 4. Milestone Acceptance Chain

这里正式冻结你的审核方式：

> **你不审核 Spec、Class、API、目录、ADR、单元测试或 DSH 配置。**
> 这些是工程团队为了到达结果所使用的内部证据。
> **你只审核一个可以亲手体验的成果。**

每个 Milestone 只有：

```text
LIVE EXPERIENCE → PASS
                → FAIL → 返回本 Milestone 重做
```

不得以：

```text
“架构已经完成”
“代码已经写了”
“后端已经通了”
“测试基本通过”
```

替代 Milestone。

---

## M0｜我点进来以后，真的立刻拥有一个 Agent

**状态（2026-08-19 人判）**：PASS。产品入口 `http://127.0.0.1:8787/`。施工单封在 `openspec/changes/archive/2026-08-20-construct-m0-from-zero/`。下一项是 M1，不是重做 M0。总基线本文仍有效；PASS 不是把施工单升成基线。

**你亲自做**

```text
打开比赛用入口 URL
→ 注册
→ 完成极简 onboarding
→ 与自己的 Thing Agent 说话
→ 它能引用刚才输入的状态和事件
```

**你能感受到的成果**

> “我没有 Hermes，也没有配置任何东西，但这个东西已经像属于我的 Agent。”

**Gate**

```text
GS-01 PASS
SP-01 PASS
SP-02 PASS
SP-05 PASS
```

**FAIL 即打回**

任何一项出现：

```text
B 被虚构出来
需要进入 DSH UI
需要手工初始化 agent
Agent 不记得 onboarding
A/B/package/session 概念暴露给普通用户
```

---

## M1｜我写完以后真的可以关掉电脑去睡觉

**你亲自做**

```text
在 Agent 帮助下完成一封信
→ 上传语音
→ 设置接收条件
→ 明确批准
→ 得到一个真正可分享的链接
→ 关闭页面
```

**你能感受到的成果**

> “我现在真的可以说晚安，后面的事情不依赖我继续在线。”

**Gate**

```text
GS-02 PASS
SP-08 first half PASS
```

---

## M2｜对方打开以后，我不在场，但我的 Thing Agent 真的在

**你用第二个浏览器/帐号亲自做**

```text
打开邀请
→ onboarding
→ 进入体验
→ A 不在线
→ B 与 A 留下的体验发生互动
→ 条件满足后听到 A 的真实 Artifact
```

**你能感受到的成果**

> “A 不在电脑前，但这不是一封死邮件；B 确实进入了 A 留下的一段活的关系体验。”

**Gate**

```text
GS-03 PASS
```

---

## M3｜我第一次明显感觉：这不是定时发送

**你亲自做两次同一 Heartbeat**

第一次让 B：

```text
还在工作 / 不准备睡
```

第二次让 B：

```text
已经回家 / 疲惫 / 准备睡
```

**你能感受到的成果**

> 同一个人的同一个意图，因为对方此刻的真实状态不同，表现不同。

**Gate**

```text
GS-04 PASS
SP-08 PASS
```

如果两次体验只是时间到了就播放：

```text
FAIL
```

---

## M4｜我第一次相信它真的有“两个人”，而不是一个中央聊天机器人

这一 Milestone 连续审核两个体验。

### 体验 A：Working Stack

A 写入不能给 B 看、但愿意让自己的 Agent 使用的内容。

B 再进入。

你必须能感受到：

```text
A Agent 知道
B 不知道
```

### 体验 B：同一个夜晚之后

A 与 B 分别第二次打开。

你必须能看到：

```text
共同事实相同
A 的理解属于 A
B 的理解属于 B
```

**Gate**

```text
GS-05 PASS
GS-06 PASS
SP-04 PASS
SP-06 PASS
```

---

## M5｜第二天再打开，它仍然是昨天那两个 Agent

**你亲自做**

```text
关闭浏览器
dispose 两个 Agent
重启 Queqiao/DSH 服务
第二天重新打开
```

**你能感受到的成果**

```text
Relation 没有丢
Artifact 没有丢
昨晚发生的事没有丢
Agent 的连续性还在
没有重复发一遍
情侣回放里没有工程垃圾
```

**Gate**

```text
GS-08 PASS
SP-03 PASS
```

这一步结束，**完全没有 Hermes 的 External Thing Agent MVP 已形成完整闭环**。

---

## M6｜接上真正的 Personal Agent 后，它不是一个“高级数据库”

这是后续 Personal Agent Bridge 的审核节点。

**你亲自体验**

给 A PA 与 B PA 放入两份只有各自知道的 private fixture。

然后发起一个确实需要双方私有上下文的关系任务。

**你能感受到的成果**

> 两个 Agent 得出的方案明显利用了双方各自的私人背景，但任何一方以及鹊桥页面都没有看到对方秘密的原文。

最终页面只出现：

```text
可选方案
限制条件
风险
未解决问题
需要谁批准
```

**Gate**

```text
GS-07 PASS
SP-07 PASS
```

任何 Agent 自动执行关系决定：

```text
FAIL
```

---

## 与施工 change 的关系

- 本文件冻结 M0～M6 全部门。
- `ship-m0-first-thing-agent` 只交付 **M0** 这一扇门（GS-01 + SP-01 + SP-02 + SP-05）。
- M1～M6 另开施工 change，仍必须引用本文件的门，不得重写 Pass/Fail 标准。
