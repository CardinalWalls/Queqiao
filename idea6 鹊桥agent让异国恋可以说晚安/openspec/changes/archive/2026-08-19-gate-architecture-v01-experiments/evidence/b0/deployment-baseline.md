我是 Demo 阶段的部署基线 B0。要弄清浏览器、鹊桥服务器、DSH/M3 worker 各在哪、E2 杀的是谁时读我。要设计生产多机房或 Hermes 本机常驻当唯一耐久点时，别读我。

# B0 — Deployment Baseline

## 各件在哪

| 部件 | Demo 位置 |
| --- | --- |
| Browser A / B | 人用的客户端。本实验用测试程序模拟「开/关浏览器」，不启真实 GUI。 |
| Queqiao Server | 本机进程：Auth 未做；API 即实验 harness。 |
| Relation Runtime | 同一 harness：`runtime.py`。 |
| Relation / Heartbeat / Demo Projection Store | ` .dsh-queqiao-gate/store/` 下 JSON 文件。权威在这里。 |
| DSH Host / Worker | 推理口是 **MiniMax-M3**（`https://api.minimaxi.com/anthropic`）。E2.2 杀掉的是 `harness/dsh_worker.py` 占位进程，不是真人、也不是 stock `dsh web`。控制平面不在模型里。 |
| PersonalAgentBridge | 可选。A3 用 stub 接上；无桥也能走完第一晚。Secret 不进 Store。 |
| Experience Compiler | 本机 `harness/experience/`：规格 → Manifest → 本机 HTML。 |
| Native Renderer | `queqiao-native` 页面文件，B 打开的是 Manifest 编译结果，不是 DSH Session。 |
| Eazo Adapter | **未接编译 API。** 只作为 Renderer 适配器写在合同里，不是领域模型。 |

## 三种消失

| 情况 | 谁没了 | 本实验 |
| --- | --- | --- |
| A 关网页 | Browser A | E2.1 |
| kill DSH/reasoning worker | 推理进程 | E2.2 杀的是 worker 占位进程，不是 A/B 真人 |
| Queqiao Server 重启 | Runtime 整进程 | **未测** |

## Does NOT prove

未证明已上线的公网 Gateway。未证明 stock DSH 插件树里挂了两个 Cordis Agent。未证明 Eazo 编译器已接入。
