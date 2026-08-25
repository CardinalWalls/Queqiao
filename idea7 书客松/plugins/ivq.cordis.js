/**
 * ivq v4 — interview 驱动插件（Interview Queued Driver）
 *
 * 定位：访谈的执行中枢（机械层）。interview preset = 方法层（八原则 + 四步法 + Miller 信号字典）。
 * 本插件按 idea7-data/interview/requests/ 的待办请求，在 apply 里直接创建 interview child
 * （agents.create + setup → mount('interview') + agentOptions + meta.cwd + followup + whenIdle），
 * child 按 interview-method 方法问问题、按契约落盘 runs/<session>/，插件做多轮 relay：
 *   问题轮：child 问出一个问题（turn-N.json，awaiting-user）→ 插件把问题写到
 *           idea7-data/interview/questions/<id>.json + communication.md → 主对话把问题呈现给负责人
 *   回答轮：负责人回答 → 主对话把回答写到 idea7-data/interview/answers/<id>.json
 *           → 插件 followup 喂回 child → child 继续 → 直到 data-case.json 落盘 → done
 *   （child handle 存内存 Map，跨轮复用，不 dispose，直到 done/failed）
 *
 * 为什么不依赖"模型调用工具"这层：AGENTS.md DSH 工具使用纪律 §2——动态注册的工具不会
 * 进入模型函数列表，正确做法是 Plugin 在 apply 里直接执行 agents.create + followup + whenIdle。
 *
 * 触发：每次激活（apply）+ agent/turn-stopping 时扫描。
 * 请求格式（idea7-data/interview/requests/<id>.json）：
 *   {
 *     "id": "letter-1",
 *     "goal": "为信 1 跑访谈：最大印象/互动方式/素材",
 *     "brief": "给 interview child 的完整 brief（可选，缺省由插件拼接）",
 *     "inputs": ["idea7-data/runs/ 已有素材路径..."],
 *     "outputDir": "idea7-data/runs/letter-1-interview",
 *     "agentOptions": { "provider": "minimax-cn", "model": "MiniMax-M3" },
 *     "state": "pending" | "running" | "questioning" | "done" | "failed",
 *     "lastQuestion": "child 当前问的问题（questioning 时）",
 *     "failure": "可选 reason"
 *   }
 *
 * 持久化：requests/（唯一内容源）+ questions/（呈现给负责人）+ answers/（负责人回答）
 *          + runs/<session>/（child 落盘）+ communication.md/progress.json（共享，只追加）。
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
      questions: WS + '/idea7-data/interview/questions',
      answers: WS + '/idea7-data/interview/answers',
      communication: WS + '/idea7-data/pitch/communication.md',
      progress: WS + '/idea7-data/pitch/progress.json',
      cases: WS + '/idea7-data/interview/cases',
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
    // 宽松读取：JSON 可能因 child 未转义引号而不合法 → 尝试正则提取 question/status 字段
    async function readTurnLoose(rel) {
      const raw = await readText(rel)
      if (!raw) return null
      try { return JSON.parse(raw) } catch (e) { /* fall through */ }
      const qm = raw.match(/"question"\s*:\s*"((?:[^"\\]|\\.)*)"/)
      const sm = raw.match(/"status"\s*:\s*"([^"]*)"/)
      const tm = raw.match(/"turn"\s*:\s*(\d+)/)
      if (!qm && !sm) return null
      return {
        question: qm ? qm[1].replace(/\\"/g, '"').replace(/\\n/g, '\n') : '',
        status: sm ? sm[1] : '',
        turn: tm ? Number(tm[1]) : undefined,
      }
    }
    async function writeJSON(rel, obj) {
      try { const t = await fs.resolve(rel); await fs.writeText(t, JSON.stringify(obj, null, 2), undefined, undefined, policy); return true }
      catch (e) { console.error('[ivq] 写失败:', rel, e && e.message); return false }
    }
    async function writeText(rel, content) {
      try { const t = await fs.resolve(rel); await fs.writeText(t, content, undefined, undefined, policy); return true }
      catch (e) { console.error('[ivq] 写失败:', rel, e && e.message); return false }
    }
    async function caseState(req) {
      const rel = REL.cases + '/' + req.id + '.json'
      const existing = await readJSON(rel)
      if (existing) return { rel: rel, state: existing }
      const items = []
      for (const p of (req.inputs || [])) {
        const absolute = String(p).startsWith('/') ? String(p) : WS + '/' + p
        let exists = false
        try { const t = await fs.resolve(absolute); exists = !!(await fs.stat(t)) } catch (e) { exists = false }
        items.push({ path: p, exists: exists })
      }
      const state = {
        schema: 'interview-case-state-v1', case_id: req.id,
        session_id: null, stage: 'inventory', status: 'prepared', updated_at: now(),
        inventory: { total: items.length, existing: items.filter(function (x) { return x.exists }).length, items: items },
        resolved_targets: [], open_targets: ['seed_perspective', 'interaction_skeleton', 'interaction', 'content_material', 'privacy', 'book_mapping'],
        rejections: [], corrections: [], events: [], next_question: null,
      }
      await writeJSON(rel, state)
      return { rel: rel, state: state }
    }
    async function caseEvent(req, event) {
      const current = await caseState(req)
      const state = current.state
      event.at = event.at || now()
      state.events = state.events || []
      state.events.push(event)
      if (event.type === 'rejection') state.rejections = (state.rejections || []).concat([{ target: event.target, question: event.question || '', reason: event.reason || '', at: event.at }])
      if (event.type === 'correction') state.corrections = (state.corrections || []).concat([{ old: event.old || '', new: event.new || '', source: event.source || '', at: event.at }])
      if (event.type === 'resolved') {
        state.resolved_targets = Array.from(new Set((state.resolved_targets || []).concat([event.target])))
        state.open_targets = (state.open_targets || []).filter(function (x) { return x !== event.target })
      }
      if (event.type === 'question') state.next_question = { target: event.target, text: event.question || '', why: event.reason || '', not_already_known: true }
      state.stage = state.open_targets && state.open_targets.length ? state.open_targets[0] : 'confirmed'
      state.updated_at = event.at
      await writeJSON(current.rel, state)
    }
    async function listDir(rel) {
      try { const t = await fs.resolve(rel); return await fs.listDir(t) } catch (e) { return [] }
    }
    async function fileExists(rel) {
      try { const t = await fs.resolve(rel); const info = await fs.stat(t); return !!info } catch (e) { return false }
    }

    // ---------- child handle 池（跨轮复用） ----------
    const handles = {}
    let lastOutput = '访谈驱动（ivq）启动中…' // req.id -> AgentHandle

    // ---------- 扫描 requests/ 并推进每个请求 ----------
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
        if (!req) continue
        if (req.state === 'pending') await startInterview(req, fname, trigger)
        else if (req.state === 'questioning') await relayAnswer(req, fname, trigger)
      }
    }

    // ---------- 开始一个访谈：创建 child + 发 brief ----------
    async function startInterview(req, fname, trigger) {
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
      if (req.agentOptions && req.agentOptions.provider && req.agentOptions.model) {
        provider = req.agentOptions.provider
        model = req.agentOptions.model
      } else if (modelSvc !== undefined) {
        try { const sel = modelSvc.currentSelection(); provider = sel && sel.provider; model = sel && sel.model } catch (e) { /* noop */ }
      }
      const sessionId = 'ivq-' + req.id + '-' + String(Date.now())
      req.state = 'running'
      req.sessionId = sessionId
      req.startedAt = now()
      req.lastQuestion = ''
      await writeJSON(REL.requests + '/' + fname, req)
      await caseEvent(req, { type: 'session_started', target: 'inventory', source: 'ivq' })

      // 防止"预存 data-case 被误判为本次 child 产出"：spawn 前把 outputDir 里已有的
      // data-case.json / turn-*.json 归档到 <outputDir>/pre-interview-backup-<ts>/（禁 rm）。
      const outDirRel = req.outputDir || 'idea7-data/runs/' + sessionId
      try {
        const outDirT = await fs.resolve(WS + '/' + outDirRel)
        const dirEntries = await fs.listDir(outDirT)
        const backupRel = outDirRel + '/pre-interview-backup-' + String(Date.now())
        await fs.resolve(WS + '/' + backupRel) // 触发建目录（若不存在）
        for (const e of dirEntries) {
          const fn = typeof e === 'string' ? e : (e && e.name)
          if (!fn) continue
          if (fn === 'data-case.json' || String(fn).match(/^turn-\d+\.json$/) || fn === 'method-case.md') {
            try {
              const fromT = await fs.resolve(WS + '/' + outDirRel + '/' + fn)
              const toT = await fs.resolve(WS + '/' + backupRel + '/' + fn)
              await fs.writeText(toT, await fs.readText(fromT), undefined, undefined, policy)
            } catch (err) { console.error('[ivq] 归档失败:', fn, err && err.message) }
          }
        }
      } catch (e) { /* 目录不存在则 child 自行创建 */ }

      const brief = [
        '你是 Idea 7 的 interview Agent。执行访谈请求：' + req.id,
        '工作区根：' + WS,
        '目标：' + (req.goal || ''),
        '方法：加载 interview-method skill（八原则 + 四步法 + Miller 信号字典）。一次只问一个具体问题，顺着对话推进，尊重边界，保留原话（never paraphrase）。',
        '⚠️ 这是访谈，不是问卷也不是拍板：不要列出已有候选让负责人选（"这三个里选哪个"= 拍板，不是访谈）。要从一个具体记忆/时刻切入（记忆切口），问负责人的真实经历、感受、意义——让他自己说出想表达的东西。',
        '输入（先读，作为刺激物与上下文，理解背景；但问题必须从具体记忆切口出发，不是从候选清单出发）：' + (req.inputs || []).map(function (p) { return '- ' + p }).join('\n'),
        '输出目录（必须落盘到）：' + (req.outputDir || 'idea7-data/runs/' + sessionId),
        '每轮落盘 turn-N.json（session/turn/preset/question/data_case/method_case/status）。',
        '⚠️ 写 JSON 时：字符串里的引号必须转义（\\"），否则 JSON 解析失败，你的问题不会被看到。',
        '每次你问出问题后：把 status 置为 awaiting-user，并在 question 字段写下你问的问题（负责人会在主对话看到并回答）。',
        '负责人回答后你会收到 followup；继续访谈直到素材足够。',
        '访谈完成时：按 idea7-data/db/schema/interview-spec.json 契约产出 data-case.json（seed_perspective / stimulus / memory_hooks / impression_candidates[] / corrections[] / interaction_skeleton / interaction / content_material[] / gaps[] / privacy[] / sources[]），每条带 source + state；印象候选必须是他访谈中自己说出的原话，不是 agent 造的，也不是从旧文档候选里挑的。status 置为 confirmed。',
        '完成后：把执行摘要（问了什么、得到什么、缺什么）写进报告返回。',
      ].join('\n')

      try {
        const handle = await agents.create({
          sessionId: sessionId,
          meta: { cwd: WS, delegationDepth: 0 },
          agentOptions: { provider: provider, model: model },
          setup: async function (agentCtx) { await presets.mount(agentCtx, 'interview') },
        })
        handles[req.id] = handle
        handle.agent.followup({
          id: 'brief-' + req.id,
          role: 'user',
          content: [{ type: 'text', text: brief }],
          source: { kind: 'user' },
        })
        await handle.agent.whenIdle()
        await afterChildTurn(req, fname, trigger)
      } catch (e) {
        req.state = 'failed'
        req.failure = 'interview child spawn 失败：' + (e && e.message || String(e))
        await writeJSON(REL.requests + '/' + fname, req)
        await logComm('ivq', req.id + ' ❌ ' + req.failure)
        await refreshBoard()
      }
    }

    // ---------- child 一轮结束后：判状态 ----------
    async function afterChildTurn(req, fname, trigger) {
      const outDir = req.outputDir || 'idea7-data/runs/' + (req.sessionId || '')
      const dcExists = await fileExists(WS + '/' + outDir + '/data-case.json')
      if (dcExists) {
        req.state = 'done'
        req.finishedAt = now()
        req.lastQuestion = ''
        req.report = { summary: 'interview child 已落盘 ' + outDir + '/data-case.json', outputDir: outDir, finishedAt: now() }
        try { await handles[req.id].dispose() } catch (e) { /* noop */ }
        delete handles[req.id]
        await writeJSON(REL.requests + '/' + fname, req)
        await logComm('ivq', req.id + ' ✅ 访谈完成（' + outDir + '）—— 请跑 validate-interview.py 校验契约')
        await refreshBoard()
        return
      }
      // 读最新 turn-N.json：有没有问出问题
      const entries = await listDir(WS + '/' + outDir)
      let lastQ = ''
      let lastStatus = ''
      for (const e of entries) {
        const fn = typeof e === 'string' ? e : (e && e.name)
        if (!fn || !String(fn).match(/^turn-\d+\.json$/)) continue
        const t = await readJSON(WS + '/' + outDir + '/' + fn) || await readTurnLoose(WS + '/' + outDir + '/' + fn)
        if (t && t.question) { lastQ = t.question; lastStatus = t.status || '' }
      }
      if (lastQ) {
        req.state = 'questioning'
        req.lastQuestion = lastQ
        await writeJSON(REL.requests + '/' + fname, req)
        await writeJSON(REL.questions + '/' + req.id + '.json', { id: req.id, at: now(), question: lastQ, sessionId: req.sessionId, target: req.lastTarget || 'unknown', why: req.lastWhy || 'child 未声明推进目标' })
        await caseEvent(req, { type: 'question', target: req.lastTarget || 'unknown', question: lastQ, reason: req.lastWhy || 'child 未声明推进目标', source: req.sessionId })
        await logComm('ivq', req.id + ' ❓ 问题待答：' + String(lastQ).slice(0, 120))
        await refreshBoard()
        return
      }
      req.state = 'failed'
      req.failure = 'child 结束但既无 data-case.json 也无问题（turn-N.json 未落盘）'
      try { await handles[req.id].dispose() } catch (e) { /* noop */ }
      delete handles[req.id]
      await writeJSON(REL.requests + '/' + fname, req)
      await logComm('ivq', req.id + ' ❌ ' + req.failure)
      await refreshBoard()
    }

    // ---------- 回答轮：把负责人回答喂回 child ----------
    async function relayAnswer(req, fname, trigger) {
      const ansPath = REL.answers + '/' + req.id + '.json'
      const ans = await readJSON(ansPath)
      if (!ans || !ans.answer) return // 负责人还没回答
      const handle = handles[req.id]
      if (!handle) {
        req.state = 'failed'
        req.failure = 'child handle 丢失，无法继续（可重新提交请求）'
        await writeJSON(REL.requests + '/' + fname, req)
        return
      }
      req.state = 'running'
      await writeJSON(REL.requests + '/' + fname, req)
      try {
        handle.agent.followup({
          id: 'answer-' + req.id + '-' + String(Date.now()),
          role: 'user',
          content: [{ type: 'text', text: '负责人对上一问的回答：\n' + ans.answer }],
          source: { kind: 'user' },
        })
        await handle.agent.whenIdle()
        // 回答文件已消费，归档而不是删除（禁 rm）
        await writeJSON(REL.answers + '/' + req.id + '.consumed-' + String(Date.now()) + '.json', ans)
        try { await fs.resolve(ansPath); await fs.writeText(await fs.resolve(ansPath), '') } catch (e) { /* noop */ }
        await afterChildTurn(req, fname, trigger)
      } catch (e) {
        req.state = 'failed'
        req.failure = '回答喂回失败：' + (e && e.message || String(e))
        await writeJSON(REL.requests + '/' + fname, req)
        await refreshBoard()
      }
    }

    // ---------- 沟通（共享，只追加） ----------
    async function logComm(tag, text) {
      const line = '- ' + now() + ' [ivq] ' + tag + ' | ' + text
      let prev = await readText(REL.communication)
      await writeText(REL.communication, prev ? prev + '\n' + line : '# 沟通记录（pitch-comm v10 + task-loop v1 + ivq v4）\n' + line)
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
      let out = '【访谈驱动 · ivq v4】当前请求'
      let n = 0
      for (const e of entries) {
        const fname = typeof e === 'string' ? e : (e && e.name)
        if (!fname || !String(fname).endsWith('.json')) continue
        const req = await readJSON(REL.requests + '/' + fname)
        if (!req) continue
        n++
        out += '\n- ' + req.id + '[' + req.state + '] ' + (req.goal || '').slice(0, 50) +
          (req.state === 'questioning' && req.lastQuestion ? ' ❓' + String(req.lastQuestion).slice(0, 80) : '') +
          (req.failure ? '（' + req.failure.slice(0, 60) + '）' : '')
      }
      if (!n) out += '\n- （无待办请求。要跑访谈：在 idea7-data/interview/requests/ 放 <id>.json，插件自动创建 interview child）'
      lastOutput = out
    }

    if (sp !== undefined) {
      try {
        sp.section({ name: 'ivq-board', order: 920, text: function () { return lastOutput } })
      } catch (e) { console.error('[ivq] section 注册失败:', e && e.message) }
    }

    ctx.on('agent/turn-stopping', function () {
      ;(async function () { try { await scanRequests('turn 结束') } catch (e) { console.error('[ivq] turn-stopping:', e && e.message) } })()
    })
    ctx.on('workflow/start', function () { scanRequests('workflow 开始') })
    ctx.on('workflow/end', function () { scanRequests('workflow 结束') })
    ctx.on('goal/changed', function () { scanRequests('目标变更') })

    await scanRequests('activate')
    await refreshBoard()
  },
}
