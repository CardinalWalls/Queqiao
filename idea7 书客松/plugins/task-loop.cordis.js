/**
 * task-loop v1 — 聊天任务闭环引擎（提交 → 分析 → 执行 → 回收报告 → 闭环）
 *
 * 定位：pitch-comm（沟通 Plugin）是"讨论"中枢，本插件是"执行"中枢。
 * 沟通里讨论出可执行结论 → 注册任务 → 插件机械推进状态机 → 执行（主对话
 * 或 spawn 子 Agent）→ 回收报告 → 闭环写回沟通（communication.md /
 * progress.json / 注入块），下一轮讨论从报告继续。
 *
 * 分工（与 pitch-comm 一致）：
 *   - 插件 = 机械层：任务账本 / 状态机 / 子 Agent 派发 / 报告回收 /
 *     acceptance 机械校验 / 注入块 / task-board.md / 持久化
 *   - Agent = 语义层：按注入块指令注册任务（含 analysis: inputs/method/
 *     outputs/acceptance）、执行 main 任务并把产物 + report.md 写到
 *     idea7-data/tasks/runs/<taskId>/、把报告结论折回卡讨论
 *
 * 任务状态机（插件机械校验，Agent 只改输入字段）：
 *   submitted（已注册，有 title/goal）
 *     → analyzing（analysis 五要素齐全：inputs/method/outputs/acceptance）
 *     → executing（main：本轮 Agent 执行；subagent：插件 spawn 子 Agent）
 *     → reporting（acceptance 输出全部存在 → 回收 report.md）
 *     → done（闭环：报告进 communication.md + progress.json + 注入块）
 *   任意环节失败 → failed（带 reason，看板可见，可改后重提）
 *
 * 存储：
 *   - idea7-data/tasks/tasks.json        机器账本（唯一内容源）
 *   - idea7-data/tasks/task-board.md     人读看板
 *   - idea7-data/tasks/runs/<taskId>/    执行产物（report.md + outputs）
 *   - idea7-data/pitch/communication.md 沟通日志（与 pitch-comm 共享，追加）
 *   - idea7-data/pitch/progress.json    大纲证据轴（追加 communication）
 *
 * 注：本文件是跨 session 重注册契约；函数体与运行版 pkg 保持一致。
 * 子 Agent 派发沿用 workspace 已验证模式：agents.create + setup →
 * agentPresets.mount(childCtx, preset) + agentOptions{provider,model} +
 * meta.cwd + followup + whenIdle + dispose。
 */
return {
  name: 'task-loop',
  async apply(ctx) {
    const fs = ctx.get('fs')
    const sp = ctx.get('systemPrompt')
    if (fs === undefined) { console.error('[task-loop] fs 不可用'); return }
    const sandboxPolicy = ctx.get('sandboxPolicy')
    const WS = '/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent'
    const REL = {
      tasks: WS + '/idea7-data/tasks/tasks.json',
      board: WS + '/idea7-data/tasks/task-board.md',
      runs: WS + '/idea7-data/tasks/runs',
      communication: WS + '/idea7-data/pitch/communication.md',
      progress: WS + '/idea7-data/pitch/progress.json',
    }
    let policy
    if (sandboxPolicy !== undefined) {
      try { policy = sandboxPolicy.resolve({ mode: 'danger-full-access' }) } catch (e) { policy = undefined }
    }

    function now() {
      if (typeof Date !== 'undefined') {
        try { return new Date().toISOString() } catch (e) { /* fall through */ }
        if (typeof Date.now === 'function') return String(Date.now())
      }
      return 'ts-0'
    }
    async function readText(rel) {
      try { const t = await fs.resolve(rel); return await fs.readText(t) } catch (e) { return '' }
    }
    async function readJSON(rel) {
      try { const t = await fs.resolve(rel); return JSON.parse(await fs.readText(t)) } catch (e) { return null }
    }
    async function writeText(rel, content) {
      try { const t = await fs.resolve(rel); await fs.writeText(t, content, undefined, undefined, policy); return true }
      catch (e) { console.error('[task-loop] 写失败:', rel, e && e.message); return false }
    }
    async function fileExists(rel) {
      try { const t = await fs.resolve(rel); const info = await fs.stat(t); return !!info } catch (e) { return false }
    }

    // ---------- 播种：空账本 ----------
    function seedTasks() {
      return { schema: 'task-loop-v1', updatedAt: now(), tasks: [] }
    }

    // ---------- 状态标签 ----------
    const LABEL = { submitted: '已提交', analyzing: '分析中', executing: '执行中', reporting: '回收中', done: '已闭环', failed: '失败' }
    function label(s) { return LABEL[s] || s }

    // ---------- 机械校验 ----------
    function hasAnalysis(t) {
      const a = t.analysis || {}
      return !!(a.inputs && a.inputs.length && a.method && a.outputs && a.outputs.length && a.acceptance && a.acceptance.length)
    }
    async function acceptanceMet(t) {
      const a = t.analysis || {}
      for (const p of (a.acceptance || [])) {
        if (!(await fileExists(p))) return false
      }
      return true
    }
    async function readReport(t) {
      const rep = await readText(REL.runs + '/' + t.id + '/report.md')
      return (rep || '').trim().slice(0, 800) || '执行完成（未写 report.md，按 acceptance 通过回收）'
    }

    // ---------- 渲染 ----------
    function renderBoard(data) {
      const tasks = data.tasks || []
      const active = tasks.filter(function (t) { return t.state !== 'done' && t.state !== 'failed' })
      const closed = tasks.filter(function (t) { return t.state === 'done' || t.state === 'failed' }).slice(-3)
      let out = '【任务闭环 · task-loop v1】当前看板'
      if (!tasks.length) {
        return out + '\n- （无任务。讨论出可执行结论 → 注册任务到 idea7-data/tasks/tasks.json，含 title/goal/sourceCard + analysis 五要素）'
      }
      if (active.length) {
        out += '\n- 活动：' + active.map(function (t) {
          const hint = t.state === 'submitted' ? '→ 补 analysis 五要素' :
            t.state === 'analyzing' ? '→ 待执行' :
            t.state === 'executing' && t.executor === 'main' ? '→ 本轮执行并写 runs/' + t.id + '/report.md' :
            t.state === 'executing' ? '→ 子 Agent 执行中' : '→ 待回收'
          return t.id + '[' + label(t.state) + '·' + (t.executor || 'main') + '] ' + t.title + ' ' + hint
        }).join('\n- ')
      }
      if (closed.length) {
        out += '\n- 最近闭环：' + closed.map(function (t) {
          const r = t.report || {}
          const sum = (r.summary || '').slice(0, 50)
          return t.id + (t.state === 'done' ? ' ✅' : ' ❌') + ' ' + t.title + (sum ? ' → ' + sum : '') + (t.failure ? '（' + t.failure + '）' : '')
        }).join('\n- ')
      }
      out += '\n- 纪律：注册任务（submitted）→ 插件机械校验分析（analyzing）→ 执行（executing：main=本轮你做并写 report.md；subagent=插件 spawn 子 Agent）→ 插件回收报告（reporting→done）；done 后报告回卡讨论'
      return out
    }
    function renderBoardFile(data) {
      const tasks = data.tasks || []
      let out = '# 任务闭环看板 · task-loop v1\n\n> 机器状态：`idea7-data/tasks/tasks.json`（唯一内容源）｜执行产物：`idea7-data/tasks/runs/<id>/`\n> 本轮该做以注入块为准。\n\n## 活动任务\n'
      const active = tasks.filter(function (t) { return t.state !== 'done' && t.state !== 'failed' })
      if (!active.length) out += '\n（无活动任务）\n'
      else out += '\n| id | 状态 | executor | 标题 | 本轮该做 |\n|---|---|---|---|---|\n' + active.map(function (t) {
        return '| ' + t.id + ' | ' + label(t.state) + ' | ' + (t.executor || 'main') + ' | ' + t.title + ' | ' + (t.state === 'submitted' ? '补 analysis 五要素' : t.state === 'executing' && t.executor === 'main' ? '执行并写 report.md' : '等待') + ' |'
      }).join('\n')
      const closed = tasks.filter(function (t) { return t.state === 'done' || t.state === 'failed' }).slice(-10)
      if (closed.length) {
        out += '\n\n## 最近闭环\n\n| id | 状态 | 标题 | 报告摘要 |\n|---|---|---|---|\n' + closed.map(function (t) {
          const r = t.report || {}
          return '| ' + t.id + ' | ' + label(t.state) + ' | ' + t.title + ' | ' + ((r.summary || '').slice(0, 60)) + (t.failure ? ' ❌' + t.failure : '') + ' |'
        }).join('\n')
      }
      return out + '\n'
    }

    // ---------- 沟通（与 pitch-comm 共享，只追加） ----------
    async function logComm(tag, text) {
      const line = '- ' + now() + ' [task-loop] ' + tag + ' | ' + text
      let prev = await readText(REL.communication)
      await writeText(REL.communication, prev ? prev + '\n' + line : '# 沟通记录（pitch-comm v10 + task-loop v1）\n' + line)
      const progress = await readJSON(REL.progress)
      if (progress) {
        progress.communication = progress.communication || []
        progress.communication.push({ at: now(), trigger: 'task-loop', align: tag, next: text.slice(0, 80) })
        if (progress.communication.length > 300) progress.communication = progress.communication.slice(-300)
        try { const t = await fs.resolve(REL.progress); progress.updatedAt = now(); await fs.writeText(t, JSON.stringify(progress, null, 2), undefined, undefined, policy) } catch (e) { /* noop */ }
      }
    }

    // ---------- 持久化 ----------
    let data = null
    let lastOutput = '任务闭环启动中…'
    async function reload() {
      const t = await readJSON(REL.tasks)
      data = t || seedTasks()
      return data
    }
    async function persist() {
      if (!data) return
      data.updatedAt = now()
      await writeText(REL.tasks, JSON.stringify(data, null, 2))
    }
    async function refresh(tag) {
      if (!data) await reload()
      lastOutput = renderBoard(data)
      await writeText(REL.board, renderBoardFile(data))
    }

    // ---------- 子 Agent 派发（fire-and-forget，不阻塞事件） ----------
    function renderBrief(t) {
      const a = t.analysis || {}
      return [
        '你是 task-loop 的执行子 Agent。执行任务 ' + t.id + '：' + t.title,
        '工作区根：' + WS,
        '目标：' + (t.goal || ''),
        '输入（先读）：' + (a.inputs || []).map(function (p) { return '- ' + p }).join('\n'),
        '方法：' + (a.method || ''),
        '产物（必须写到）：' + (a.outputs || []).map(function (p) { return '- ' + p }).join('\n'),
        '验收（全部存在才算完成）：' + (a.acceptance || []).map(function (p) { return '- ' + p }).join('\n'),
        '完成后：把执行摘要写进 ' + REL.runs + '/' + t.id + '/report.md（做了什么、产物路径、验收是否通过）。',
      ].join('\n')
    }
    function dispatchSubagent(t) {
      ;(async function () {
        const agents = ctx.get('agents')
        const presets = ctx.get('agentPresets')
        const modelSvc = ctx.get('agentDefaultModel')
        if (agents === undefined || presets === undefined) {
          t.state = 'failed'
          t.failure = 'agents/agentPresets 服务不可用，无法 spawn 子 Agent'
          await persist(); await refresh('subagent 失败')
          return
        }
        let provider, model
        if (modelSvc !== undefined) {
          try { const sel = modelSvc.currentSelection(); provider = sel && sel.provider; model = sel && sel.model } catch (e) { /* noop */ }
        }
        const sessionId = 'task-' + t.id + '-' + String(Date.now())
        try {
          const handle = await agents.create({
            sessionId: sessionId,
            meta: { cwd: WS, delegationDepth: 0 },
            agentOptions: { provider: provider, model: model },
            setup: async function (agentCtx) { await presets.mount(agentCtx, t.preset || undefined) },
          })
          handle.agent.followup({
            id: 'brief-' + t.id,
            role: 'user',
            content: [{ type: 'text', text: renderBrief(t) }],
            source: { kind: 'user' },
          })
          await handle.agent.whenIdle()
          try { await handle.dispose() } catch (e) { /* noop */ }
          t.execution = t.execution || {}
          t.execution.sessionId = sessionId
          t.execution.finishedAt = now()
          if (await acceptanceMet(t)) {
            t.report = { summary: await readReport(t), outputs: (t.analysis.outputs || []), collectedAt: now() }
            t.state = 'done'
            t.timestamps = t.timestamps || {}
            t.timestamps.doneAt = now()
            await logComm(t.id, t.title + ' ✅ 子 Agent 执行完成')
          } else {
            t.state = 'failed'
            t.failure = '子 Agent 执行结束但 acceptance 未满足：' + JSON.stringify(t.analysis.acceptance)
            await logComm(t.id, t.title + ' ❌ ' + t.failure)
          }
        } catch (e) {
          t.state = 'failed'
          t.failure = '子 Agent spawn 失败：' + (e && e.message || String(e))
          await logComm(t.id, t.title + ' ❌ ' + t.failure)
        }
        await persist()
        await refresh('子 Agent 回收')
      })()
    }

    // ---------- 状态机（机械推进，Agent 不改 state） ----------
    async function evaluateAndAdvance() {
      await reload()
      let changed = false
      for (const t of (data.tasks || [])) {
        if (t.state === 'submitted' && hasAnalysis(t)) { t.state = 'analyzing'; changed = true }
        if (t.state === 'analyzing') {
          t.state = 'executing'
          t.timestamps = t.timestamps || {}
          t.timestamps.executedAt = now()
          changed = true
        }
        if (t.state === 'executing' && t.executor !== 'subagent') {
          if (await acceptanceMet(t)) {
            t.state = 'reporting'
            t.report = { summary: await readReport(t), outputs: (t.analysis.outputs || []), collectedAt: now() }
            changed = true
          }
        }
        if (t.state === 'reporting') {
          t.state = 'done'
          t.timestamps = t.timestamps || {}
          t.timestamps.doneAt = now()
          await logComm(t.id, t.title + ' ✅ 已闭环（报告已回收）')
          changed = true
        }
      }
      if (changed) await persist()
      await refresh('turn 结束')
      // 派发 subagent 任务（异步，不等待）
      for (const t of (data.tasks || [])) {
        if (t.state === 'executing' && t.executor === 'subagent' && !t.execution) {
          t.execution = { dispatchedAt: now() }
          dispatchSubagent(t)
        }
      }
    }

    // ---------- 注入块：每轮可见 ----------
    if (sp !== undefined) {
      try {
        sp.section({ name: 'task-loop-board', order: 910, text: function () { return lastOutput } })
      } catch (e) { console.error('[task-loop] section 注册失败:', e && e.message) }
    }

    // ---------- 事件 ----------
    ctx.on('agent/turn-stopping', function () {
      ;(async function () { try { await evaluateAndAdvance() } catch (e) { console.error('[task-loop] turn-stopping:', e && e.message) } })()
    })
    ctx.on('workflow/start', function () { reload().then(function () { return refresh('workflow 开始') }) })
    ctx.on('workflow/end', function () { reload().then(function () { return refresh('workflow 结束') }) })
    ctx.on('goal/changed', function () { reload().then(function () { return refresh('目标变更') }) })

    await reload()
    await refresh('activate')
  },
}
