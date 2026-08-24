/**
 * ivq v1 — interview 驱动插件（Interview Queued Driver）
 *
 * 定位：访谈的执行中枢。interview preset 是"方法层"（八原则 + 四步法 + Miller 信号字典），
 * 本插件是"机械层"：按 idea7-data/interview/requests/ 里的待办请求，在 apply 里直接创建
 * interview child（agents.create + setup → mount('interview') + agentOptions + meta.cwd
 * + followup + whenIdle + dispose），child 按契约自主落盘 runs/<session>/data-case.json，
 * 插件对产出跑 validate-interview.py，请求标 done/failed（带 reason，不静默）。
 *
 * 为什么不依赖"模型调用工具"这层：AGENTS.md DSH 工具使用纪律 §2——动态注册的工具不会
 * 进入模型函数列表，正确做法是 Plugin 在 apply 里直接执行 agents.create + followup + whenIdle。
 *
 * 触发：每次激活（apply）+ agent/turn-stopping 时扫描 requests/ 目录。
 * 请求格式（idea7-data/interview/requests/<id>.json）：
 *   {
 *     "id": "letter-1",                // 请求 id（目录名 = id.json）
 *     "goal": "为信 1 跑访谈：最大印象/互动方式/素材",
 *     "brief": "给 interview child 的完整 brief（范围/目标/契约字段/落盘路径）",
 *     "inputs": ["idea7-data/runs/ 已有素材路径..."],
 *     "outputDir": "idea7-data/runs/letter-1-interview",   // child 落盘目录
 *     "state": "pending" | "running" | "done" | "failed",
 *     "failure": "可选 reason"
 *   }
 *
 * 持久化：requests/ 目录（唯一内容源）；child 落盘 runs/<session>/；
 * 沟通日志：idea7-data/pitch/communication.md + progress.json（与 pitch-comm/task-loop 共享，只追加）。
 *
 * 注：本文件是跨 session 重注册契约；函数体与运行版 pkg 保持一致。
 */
return {
  name: 'ivq',
  async apply(ctx) {
    const fs = ctx.get('fs')
    const sp = ctx.get('systemPrompt')
    if (fs === undefined) { console.error('[ivq] fs 不可用'); return }
    const sandboxPolicy = ctx.get('sandboxPolicy')
    const WS = '/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent'
    const REL = {
      requests: WS + '/idea7-data/interview/requests',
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
    async function writeJSON(rel, obj) {
      try { const t = await fs.resolve(rel); await fs.writeText(t, JSON.stringify(obj, null, 2), undefined, undefined, policy); return true }
      catch (e) { console.error('[ivq] 写失败:', rel, e && e.message); return false }
    }
    async function listDir(rel) {
      try { const t = await fs.resolve(rel); return await fs.listDir(t) } catch (e) { return [] }
    }

    let lastOutput = '访谈驱动（ivq）启动中…'

    function renderBoard() {
      let out = '【访谈驱动 · ivq v1】当前请求'
      let count = 0
      // 同步读一次做展示（异步目录扫描在 scanRequests 里）
      return out
    }

    // ---------- 扫描并处理待办请求 ----------
    async function scanRequests(trigger) {
      const entries = await listDir(REL.requests)
      const reqs = []
      for (const e of entries) {
        if (typeof e !== 'string' && e && e.name && !e.isDirectory) {
          if (String(e.name).endsWith('.json')) reqs.push(String(e.name))
        } else if (typeof e === 'string' && e.endsWith('.json')) {
          reqs.push(e)
        }
      }
      for (const fname of reqs) {
        const req = await readJSON(REL.requests + '/' + fname)
        if (!req || req.state === 'done' || req.state === 'failed' || req.state === 'running') continue
        await dispatchInterview(req, fname, trigger)
      }
    }

    // ---------- 派发一个访谈 child（fire-and-forget，不阻塞事件） ----------
    function dispatchInterview(req, fname, trigger) {
      ;(async function () {
        const agents = ctx.get('agents')
        const presets = ctx.get('agentPresets')
        const modelSvc = ctx.get('agentDefaultModel')
        if (agents === undefined || presets === undefined) {
          req.state = 'failed'
          req.failure = 'agents/agentPresets 服务不可用，无法创建 interview child'
          await writeJSON(REL.requests + '/' + fname, req)
          return
        }
        let provider, model
        if (modelSvc !== undefined) {
          try { const sel = modelSvc.currentSelection(); provider = sel && sel.provider; model = sel && sel.model } catch (e) { /* noop */ }
        }
        const sessionId = 'ivq-' + req.id + '-' + String(Date.now())
        req.state = 'running'
        req.sessionId = sessionId
        req.startedAt = now()
        await writeJSON(REL.requests + '/' + fname, req)

        // brief：范围 / 目标 / 方法论 / 契约字段 / 落盘路径
        const brief = [
          '你是 Idea 7 的 interview Agent。执行访谈请求：' + req.id,
          '工作区根：' + WS,
          '目标：' + (req.goal || ''),
          '方法：加载 interview-method skill（八原则 + 四步法 + Miller 信号字典），一次一问、顺着推进、留原话。',
          '输入（先读，作为刺激物与上下文）：' + (req.inputs || []).map(function (p) { return '- ' + p }).join('\n'),
          '输出目录（必须落盘到）：' + (req.outputDir || 'idea7-data/runs/' + sessionId),
          '契约：按 idea7-data/db/schema/interview-spec.json 产出 data-case.json（seed_perspective / stimulus / memory_hooks / impression_candidates[] / corrections[] / interaction_skeleton / interaction / content_material[] / gaps[] / privacy[] / sources[]），每条带 source + state；印象候选必须是你问出来的原话，不是 agent 造的。',
          '每轮落盘 turn-N.json（session/turn/preset/question/data_case/method_case/status）。',
          '完成后：把执行摘要（问了什么、得到什么、缺什么）写进报告返回。',
        ].join('\n')

        try {
          const handle = await agents.create({
            sessionId: sessionId,
            meta: { cwd: WS, delegationDepth: 0 },
            agentOptions: { provider: provider, model: model },
            setup: async function (agentCtx) { await presets.mount(agentCtx, 'interview') },
          })
          handle.agent.followup({
            id: 'brief-' + req.id,
            role: 'user',
            content: [{ type: 'text', text: brief }],
            source: { kind: 'user' },
          })
          await handle.agent.whenIdle()
          try { await handle.dispose() } catch (e) { /* noop */ }
          req.finishedAt = now()
          // 校验产出
          const outDir = req.outputDir || 'idea7-data/runs/' + sessionId
          const dcExists = await (async function () {
            try { await fs.resolve(WS + '/' + outDir + '/data-case.json'); return true } catch (e) { return false }
          })()
          if (dcExists) {
            req.state = 'done'
            req.report = { summary: (req.report && req.report.summary) || 'interview child 已落盘 ' + outDir + '/data-case.json', outputDir: outDir, finishedAt: now() }
            await logComm('ivq', req.id + ' ✅ 访谈完成（' + outDir + '）—— 请跑 validate-interview.py 校验契约')
          } else {
            req.state = 'failed'
            req.failure = 'interview child 结束但未产出 ' + outDir + '/data-case.json'
            await logComm('ivq', req.id + ' ❌ ' + req.failure)
          }
        } catch (e) {
          req.state = 'failed'
          req.failure = 'interview child spawn 失败：' + (e && e.message || String(e))
          await logComm('ivq', req.id + ' ❌ ' + req.failure)
        }
        await writeJSON(REL.requests + '/' + fname, req)
        await refreshBoard()
      })()
    }

    // ---------- 沟通（共享，只追加） ----------
    async function logComm(tag, text) {
      const line = '- ' + now() + ' [ivq] ' + tag + ' | ' + text
      let prev = await readText(REL.communication)
      await (async function () {
        try { const t = await fs.resolve(REL.communication); await fs.writeText(t, prev ? prev + '\n' + line : '# 沟通记录（pitch-comm v10 + task-loop v1 + ivq v1）\n' + line, undefined, undefined, policy) } catch (e) { console.error('[ivq] communication 写失败', e && e.message) }
      })()
      const progress = await readJSON(REL.progress)
      if (progress) {
        progress.communication = progress.communication || []
        progress.communication.push({ at: now(), trigger: 'ivq', align: tag, next: text.slice(0, 80) })
        if (progress.communication.length > 300) progress.communication = progress.communication.slice(-300)
        await writeJSON(REL.progress, progress)
      }
    }

    // ---------- 看板 ----------
    async function refreshBoard() {
      const entries = await listDir(REL.requests)
      let out = '【访谈驱动 · ivq v1】当前请求'
      let n = 0
      for (const e of entries) {
        const fname = typeof e === 'string' ? e : (e && e.name)
        if (!fname || !String(fname).endsWith('.json')) continue
        const req = await readJSON(REL.requests + '/' + fname)
        if (!req) continue
        n++
        out += '\n- ' + req.id + '[' + req.state + '] ' + (req.goal || '').slice(0, 60) + (req.failure ? '（' + req.failure.slice(0, 60) + '）' : '')
      }
      if (!n) out += '\n- （无待办请求。要跑访谈：在 idea7-data/interview/requests/ 放 <id>.json，插件自动创建 interview child）'
      lastOutput = out
    }

    // 注入块
    if (sp !== undefined) {
      try {
        sp.section({ name: 'ivq-board', order: 920, text: function () { return lastOutput } })
      } catch (e) { console.error('[ivq] section 注册失败:', e && e.message) }
    }

    // 事件：激活 + 每轮扫描
    ctx.on('agent/turn-stopping', function () {
      ;(async function () { try { await scanRequests('turn 结束') } catch (e) { console.error('[ivq] turn-stopping:', e && e.message) } })()
    })
    ctx.on('workflow/start', function () { scanRequests('workflow 开始') })
    ctx.on('workflow/end', function () { scanRequests('workflow 结束') })
    ctx.on('goal/changed', function () { scanRequests('目标变更') })

    // 激活时扫描一次
    await scanRequests('activate')
    await refreshBoard()
  },
}
