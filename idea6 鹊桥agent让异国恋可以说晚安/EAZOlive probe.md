这是一个 Agent Gateway integration probe（架构验证探针），不是最终产品、不是聊天机器人 Demo。它的唯一目的：让创建者真实验证下面这条链路是否成立——

EAZO App → HTTPS Agent Gateway → DSH runtime → user-specific Agent → Session/Event Stream → EAZO App
最高原则：绝不用假数据模拟成功。 EAZO 只是纯前端 Experience Renderer / Client。它不保存 agent memory、不模拟 agent、不硬编码 agent 数据、不直连模型 API、不直连 DSH 内部接口、没有任何 local fake / EAZO 内部 AI fallback。所有 agent 行为必须经过创建者配置的 Gateway。任何 Gateway 不可达 / CORS / 认证失败 / Session 创建失败 / 流中断 / 格式错误，都必须把真实错误暴露出来。

这一版相对上一版的关键加固（应对"测试通过 ≠ 真正证明了想证明的事"）：

Runtime 归因：新增 CHECK GATEWAY（调 /health）与运行时探测，展示 gatewayVersion / runtime / dshVersion / runtimeInstanceId，把失败拆到具体层（浏览器→Gateway→DSH→CREATE→context→stream），不再一按 CREATE 就不知死在哪。
数据模型归位：User ID / Experience ID / Schema Package Ref（及可选 token override）属于每个 Client，仅 Gateway URL + 默认 token 全局；内部一律用 client array，A/B 不写死。
可测的 Resume：每个 Client 的 sessionId 持久化到 sessionStorage，Dispose 只标 live-agent 为 disposed、不删 sessionId，Resume 真正验证"Session 存活于 Agent 死亡之后"。
诚实的错误文案：浏览器无法可靠区分 CORS/DNS/TLS/refused，统一显示 Browser network/CORS failure — exact cause not observable from page JavaScript 并展示 window.location.origin；被 CORS 拦截时明确说明拿不到 response body。
Sentinel 隔离验证：A/B 用不同随机 sentinel（如 PROBE_A_7F31 / PROBE_B_92C4），验证 A 只能读 A、B 只能读 B，配合 Gateway 的 contextFingerprint 对比。
被执行过的 Dispose/Resume：Dispose 后真的再 SEND 一次并期待 409 AGENT_DISPOSED 或等价失败；单 Client 单 active run，用 AbortController 严格中止。
开发工具感的单页 App。 不为美观隐藏系统状态。Debug / Export 绝不包含 Access Token 或 Authorization header。

谁用、核心交互、成功标准
用户：创建者本人（架构验证者），不是最终消费者。
核心交互：填全局 Gateway → CHECK GATEWAY 确认到达并识别 DSH runtime → 对每个 Client 用各自 identity 执行 CREATE / RESUME / STATUS / DISPOSE → 发消息看真实流式回复 → 在每 Client 独立的 Event Inspector 逐条检查原始事件 → 对比 Gateway 绑定 identity 与 Agent 实际拿到的 context（含 sentinel）。
成功 = 下方 8 项验收全部被真正执行且通过。
页面布局（单页，全局连接 + 多 Client 数组 + 底部 Debug）
PERSONAL AGENT GATEWAY / LIVE PROBE

── Connection (全局) ──────────────────────
Gateway URL [ https://YOUR-GATEWAY.example.com ]
Default Token [ ••••••••••• ] (password, sessionStorage only)
[ CHECK GATEWAY ] → gatewayVersion / runtime / dshVersion / runtimeInstanceId
[ Duplicate Client ]

── Clients (数组渲染，内部无 A/B 硬编码) ───
┌ Client #1 ──────────────────────┐ ┌ Client #2 ──────────────────────┐
│ userId [ user-a ] │ │ userId [ user-b ] │
│ experienceId [ gateway-proof-01]│ │ experienceId [ gateway-proof-01]│
│ schemaRef [ .../user-a/v1 ] │ │ schemaRef [ .../user-b/v1 ] │
│ token override[ (optional) ] │ │ token override[ (optional) ] │
│ agentId / sessionId / resumed / │ │ ...独立字段与状态 │
│ runtime / runtimeInstanceId / │ │ │
│ contextFingerprint │ │ │
│ [CREATE][RESUME][STATUS] │ │ │
│ [DISPOSE][IDENTITY TEST] │ │ │
│ Chat (assistant_delta 实时拼接) │ │ │
│ [message.............][→] │ │ │
│ ─ Identity 对比栏 ─ │ │ │
│ Gateway绑定 vs Agent回复+sentinel│ │ │
│ ─ RAW EVENT STREAM (本 Client) ─│ │ │
│ 时间戳+事件类型，可展开 JSON │ │ │
└─────────────────────────────────┘ └─────────────────────────────────┘

── DEBUG ─────────────────────────────────
Gateway / runtime / dshVersion / runtimeInstanceId
Per-client: User / Agent / Session / Experience / Schema /
contextFingerprint / Connection State / Stream State /
Last Trace ID / Last Event
[COPY DEBUG STATE] [CLEAR UI LOG] [EXPORT EVENT LOG] (均剔除 token/authorization)
Clients 内部用 array 存储与渲染，Duplicate 只是 push 一个新 client（默认第 2 个填 user-b 与对应 schema/sentinel）；不存在写死的 A/B 分支。Event Inspector 每 Client 独立一份。

全局连接 + CHECK GATEWAY（层次化归因）
CHECK GATEWAY 只调 GET {gatewayUrl}/health（若失败回退 GET {gatewayUrl}/api/runtime），不 CREATE agent。
期待展示：gatewayVersion / runtime / dshVersion / runtimeInstanceId。用于第一步就把问题拆成：浏览器到达 Gateway？ → Gateway 连到 DSH runtime？ → CREATE 成功？ → context 正确？ → stream 正确？
证明后面真是 DSH：仅凭 runtime:"dsh" 字符串不够（任何后端都能声称）。因此依赖 runtimeInstanceId（+ CREATE/STATUS 返回的 contextFingerprint / upstreamSessionId）。要证明多 Client 在同一 DSH Host，各 Client 的 runtimeInstanceId 必须相同——Debug 区横向展示以便核对。
Agent Session 控制（每个 Client 一套，用本 Client identity）
按钮 请求 期待返回 / 成功行为
CREATE AGENT POST {gatewayUrl}/api/agent-sessions，body {userId, experienceId, schemaPackageRef}（取本 Client 字段） 显示真实 userId / agentId / sessionId / resumed / runtime / runtimeInstanceId / contextFingerprint；sessionId 写入 sessionStorage
RESUME POST {gatewayUrl}/api/agent-sessions/{sessionId}/resume（用持久化的 sessionId） 期待 resumed:true；允许 agentId 变化但 sessionId 不变；不清空聊天历史与事件日志
GET STATUS GET {gatewayUrl}/api/agent-sessions/{sessionId} 原样显示返回 JSON（含 state/runtime/contextFingerprint/...）
DISPOSE AGENT DELETE {gatewayUrl}/api/agent-sessions/{sessionId} 显示 Agent disposed；只把 live-agent 标 disposed，保留 sessionId 与历史 Event Log（live agent 可死，Session/Event 仍可观察）
认证归属：每个 Client 可有独立 token override；缺省用全局 Default Token。默认 A/B 共用 token → Test 6 证明的是 routing/context isolation；若填不同 token → 额外证明 authentication isolation。UI 明确标注当前测的是哪一种。
对话与流式事件（POST + fetch + ReadableStream）
SEND：POST {gatewayUrl}/api/agent-sessions/{sessionId}/messages，body {message, clientTurnId}（clientTurnId = 浏览器生成唯一 ID，如 crypto.randomUUID()）。
传输：fetch + response.body.getReader() 逐块读取；不用原生 EventSource（其构造器只接受 URL/withCredentials，无法设 Authorization: Bearer，且会逼迫把 token 放进 URL，违反"token 不进 URL"原则）。
每 Client 同时只有一个 active run：SEND 创建独立 AbortController；Dispose / 切换 session / 新 SEND 前必须 abort 当前 stream。
边到边拼 assistant_delta 到聊天气泡，不等整段完成；所有事件同时进本 Client 的 Event Inspector。
非 text/event-stream 的 Content-Type → 明确报 Unexpected content-type（附实际值）。
SSE parser（严格 framing，避免"看起来能跑"的错误实现）
必须满足 SSE 标准 framing：

buffer 半帧：chunk 边界绝不能当作 event 边界；跨 chunk 累积直到遇到空行才 dispatch。
行结束符：支持 LF / CRLF / CR 三种。
多 data: 行：同一 event 内多行 data: 用换行拼接。
comment：以 : 开头的行忽略。
缺 sessionId / 帧结构坏 → Missing sessionId / Malformed SSE event。
已知事件白名单：run_started / assistant_delta / assistant_message / tool_call / tool_result / run_finished / error。
未知事件类型 = warning，不是 failure：完整保留并高亮标 unknown event type，绝不因 Gateway 新增事件而让探针自己先报错。聊天区只消费 assistant_delta。
Event Inspector（RAW EVENT STREAM，每 Client 独立）
按时间顺序：07:42:01.102 run_started（HH:MM:SS.mmm + event type，未知类型加 warning 标记）。
点击展开完整 JSON。每条保留：event type / timestamp / traceId / sessionId / raw payload。
不转换成动画，保留可检查性。
Identity Test（+ sentinel 隔离，真正测 context 不串）
每个 Client 的测试 Schema Package 约定放一个随机 sentinel profile label（如 A=PROBE_A_7F31，B=PROBE_B_92C4）。
按钮向本 Client agent 发送固定文案：请告诉我当前 Gateway 给你的 user identity、session identity，以及你被允许知道的 profile label（probe sentinel）。不要猜。
旁边同时显示 Gateway 真正绑定的 userId / agentId / sessionId / schemaPackageRef / contextFingerprint，供对比。
验收判据：A 的回复应包含 A sentinel、绝不含 B sentinel；B 反之。不依赖模型"自称"证明身份，而是用 sentinel + fingerprint 双重证据。
错误必须明显（保留原始 server error body；诚实归因）
HTTP：HTTP 401 / 403 / 404 / 409 / 500（含 status text 与原始 body）。
Network/CORS（诚实文案）：fetch 抛 TypeError 时不臆断，统一显示 Browser network/CORS failure — exact cause not observable from page JavaScript，并展示 window.location.origin 供核对 Gateway CORS/preflight（注意 Authorization 非 safelisted header，跨域会触发 preflight）。CORS 拦截时明确提示"response body 不可读"。
Protocol：Missing sessionId / Malformed SSE event / Unexpected content-type；unknown event type 归为 warning。
Stream：中途断开显示 Stream disconnected（含已收到事件数）。
绝不统一显示成 Something went wrong。
明确不做（第一版）
登录注册页、情侣 UI、Calendar、Album、游戏、Agent avatar、AI 自动生成内容、长期 memory UI、漂亮动画、mock agent、local fake response、EAZO 内部 AI fallback、原生 EventSource(GET) 兼容模式。它不是最终界面，是探针。

持久化
localStorage：Gateway URL、各 Client 的 userId/experienceId/schemaRef（数组）。
sessionStorage：Default Token、各 Client token override、各 Client sessionId（供刷新后 Resume）。
绝不把 token / Authorization 写进 URL、源码、Debug 输出或 Export 文件。
平台能力说明（无法实现时如实告知，不用 mock 绕过）
fetch / ReadableStream / 手写 SSE 解析、sessionStorage/localStorage、crypto.randomUUID()、Blob 导出 JSON——标准浏览器能力，可用。
原生 EventSource 无法带 Authorization header（WHATWG 标准仅 URL + withCredentials）→ 这正是选 POST+fetch 的原因，第一版不做 EventSource 兼容。
CORS 由创建者 Gateway 决定；未放行本源时浏览器真实拦截，探针如实显示、不加代理绕过；且 CORS 场景下 JS 拿不到 response body（Fetch 标准将不通过 CORS 检查者转为 network error）。
若任一层卡住，UI 显示：卡在哪一层（浏览器→Gateway→DSH→CREATE→context→stream 的哪一步）+ 真实错误原文，不 mock。
AI 说明
本 App 不集成任何 EAZO 内部 AI 能力（无 text/vision/image_generation）。所有 "AI 回复" 完全来自创建者的外部 Gateway/DSH，前端仅做传输、解析、展示。

验收标准（8 项，且每项都要被真正执行）
Gateway reachable — CHECK GATEWAY 能真实请求 HTTPS Gateway 并区分"到达 vs 网络失败"。
DSH runtime attested — /health 返回 runtime + runtimeInstanceId（+ dshVersion），而非仅一个可伪装的 "dsh" 字符串。
Agent creation — CREATE 后拿到真实 agentId + sessionId（+ contextFingerprint）。
Real Agent response — 发送"只回复：gateway-live"，仅当 Gateway/DSH 真正返回 gateway-live 才算成功，禁止前端模拟。
Streaming — 生成过程能观察到多个 streaming event（≥2），而非只有最终文本。
User + context isolation — 各 Client agentId/sessionId 不同、runtimeInstanceId 相同（同 Host）、contextFingerprint 不同、sentinel 不串（A 只读 A、B 只读 B）、event stream 不串。
Failure visible — 故意填错 Gateway URL，UI 用诚实文案报告浏览器网络/CORS 失败并显示 origin。
Dispose then Resume（被执行） — Dispose 后再 SEND 一次，期待明确失败（如 409 AGENT_DISPOSED）；随后用原 sessionId Resume，允许新 agentId 但 sessionId 不变。
视觉
极简、开发工具感（等宽字体、深色终端风、状态色：绿=成功/PASS、红=错误/FAIL、黄=warning/unknown、灰=空闲）。不为美观隐藏系统状态。
