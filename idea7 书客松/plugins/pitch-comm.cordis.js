/**
 * pitch-comm v10 — 焦点讨论卡引擎（Focus Card）
 *
 * 机制：把 PPT 每一页（PITCH.md P1–P9）变成一张「讨论卡」；插件强制单点聚焦，
 * 负责人的每句话原话（verbatim）落卡；标准逐行讨论；内容+证据齐了才流转状态；
 * done 后写进 PITCH.md 对应节并自动切到下一张卡。
 *
 * 分工：
 *   - 插件 = 机械层：原话落卡 / 状态机校验 / 注入块 / discussion.md 渲染 / 持久化
 *   - Agent = 语义层：按注入块指令，在同一轮内更新 cards.json 的
 *     standard[].confirmed / design / openQuestions / nextQuestion / ownerConfirmed
 *     （读-改-写，保留 statements 原话不删；turn-stopping 时插件再校验状态机）
 *
 * 存储：
 *   - idea7-data/pitch/cards.json     机器状态（当前焦点 + 队列 + 9 张卡）
 *   - idea7-data/pitch/discussion.md  当前焦点卡的人话版（负责人说的「状态文档」）
 *   - idea7-data/pitch/communication.md 沟通日志
 *   - idea7-data/pitch/comm-output.md 注入块文件版（人可读）
 *   - idea7-data/pitch/progress.json  大纲证据轴（保留，仅追加 communication）
 *
 * 注：本文件是跨 session 重注册契约；函数体与运行版 pkg 保持一致。
 */
return {
  name: 'pitch-comm',
  async apply(ctx) {
    const fs = ctx.get('fs')
    const sp = ctx.get('systemPrompt')
    if (fs === undefined) { console.error('[pitch-comm] fs 不可用'); return }
    const sandboxPolicy = ctx.get('sandboxPolicy')
    const WS = '/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent'
    const REL = {
      cards: WS + '/idea7-data/pitch/cards.json',
      discussion: WS + '/idea7-data/pitch/discussion.md',
      communication: WS + '/idea7-data/pitch/communication.md',
      output: WS + '/idea7-data/pitch/comm-output.md',
      progress: WS + '/idea7-data/pitch/progress.json',
      outline: WS + '/idea7 书客松/evidence/00-原文大纲.md',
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
      catch (e) { console.error('[pitch-comm] 写失败:', rel, e && e.message); return false }
    }
    async function fileExists(rel) {
      try { await fs.resolve(rel); return true } catch (e) { return false }
    }

    // ---------- 播种：9 张卡（PITCH.md P1–P9，锚到大纲小节） ----------
    function seedCards() {
      const ts = now()
      const S = [
        { id: 'P1-hook', title: 'P1 · hook：异国恋如何说晚安？', outlineAnchor: '### 1 hook', state: 'discussing',
          standard: [
            { line: '对齐书介绍与项目介绍（我们是什么）', confirmed: false },
            { line: '有真实内容，不空洞（不是只有一句问题）', confirmed: false },
            { line: '锚定真实证据（chat-stats.md：149天/179次晚安/101天）', confirmed: false },
            { line: '侧写合规（只用侧写后数据；西班牙7h作废）', confirmed: false },
            { line: '主视觉 + 讲稿要点可讲', confirmed: false },
          ],
          statements: [
            { at: 'seed', type: 'requirement', quote: '第一个 hook 不够强烈，需要完整的设计。hook 完全没有内容，应该跟书的介绍对齐、跟项目介绍对齐。现在我们是什么，说就完全不清楚。' },
          ],
          design: { content: '', visual: '', evidence: ['idea7 书客松/evidence/chat-stats.md'], talkPoints: [] },
          openQuestions: [
            '书介绍/项目介绍权威版本用哪个？（04-book.md 愿景 vs proposal.md vs PITCH P1）',
            'PITCH P1「她在西班牙/七小时时差」是否按侧写版改为「罗马 / 东八区 vs 欧洲中部时间」？',
          ],
          nextQuestion: '我们现在是什么？——先对齐书介绍（04-book.md：让两个人在不断变化的处境下仍然可以相爱）与项目介绍（proposal.md：让人们能够在变化的条件下相爱），提出候选表述逐行对齐，再定 hook 标准。',
          ownerConfirmed: false },
        { id: 'P2-insights', title: 'P2 · 三个 insight（递进）', outlineAnchor: '### 三个 insights', state: 'todo',
          standard: [
            { line: '三个 insight 递进成立（媒介→对齐易误解→解释才是核心）', confirmed: false },
            { line: '每个 insight 有真实聊天实例支撑（chat-classify.md）', confirmed: false },
            { line: '结构结论：数据分已解释 vs 未解释', confirmed: false },
          ],
          statements: [], design: { content: '', evidence: ['idea7 书客松/evidence/chat-classify.md'], talkPoints: [] },
          openQuestions: [], nextQuestion: '逐行过三个 insight：每个 insight 的措辞与实例对吗？', ownerConfirmed: false },
        { id: 'P3-solution', title: 'P3 · Solution：一本书让解释可互动', outlineAnchor: '### 2 workflow', state: 'todo',
          standard: [
            { line: '一本书如何让解释可互动/可交互/可Remix，一条线讲清', confirmed: false },
            { line: '与 workflow 管线对应（隐私→访谈→侧写→结构化→EAZO→分享→Remix）', confirmed: false },
            { line: '《1001 个晚安》继续长下去（一来一回）', confirmed: false },
          ],
          statements: [], design: { content: '', evidence: [], talkPoints: [] },
          openQuestions: [], nextQuestion: '这条线的每一站对应哪个真实产物？逐站确认。', ownerConfirmed: false },
        { id: 'P4-done', title: 'P4 · 我们做了什么（访谈/侧写/模型）', outlineAnchor: '### 3 证据', state: 'todo',
          standard: [
            { line: '访谈：interview Agent 采集解释+期待回应，有落盘', confirmed: false },
            { line: '侧写：去隐私转可读', confirmed: false },
            { line: '关系模型+交互数据模型：每条指到真实产物', confirmed: false },
          ],
          statements: [], design: { content: '', evidence: ['idea7 书客松/evidence/interview-package.md'], talkPoints: [] },
          openQuestions: [], nextQuestion: '三条线各自的真实产物路径，逐条列出确认。', ownerConfirmed: false },
        { id: 'P5-model', title: 'P5 · 关系模型（8维度/ID/追溯/Zod）', outlineAnchor: '#### 3.2.1 访谈背后的关系模型', state: 'todo',
          standard: [
            { line: '8 维度齐全（身份/现状/课题/事件/话题/解释/时间轴/问题感受）', confirmed: false },
            { line: 'ID 可引用、解释过程可追溯', confirmed: false },
            { line: 'Zod 严格校验（不变量）', confirmed: false },
          ],
          statements: [], design: { content: '', evidence: ['idea7 书客松/RELATIONSHIP-MODEL.md'], talkPoints: [] },
          openQuestions: [], nextQuestion: '这页展示哪几块最有力？逐块定。', ownerConfirmed: false },
        { id: 'P6-sidewrite', title: 'P6 · 侧写（评估闭环）', outlineAnchor: '### 3.3 侧写 skill 介绍', state: 'todo',
          standard: [
            { line: '侧写=转译不是删掉，讲清', confirmed: false },
            { line: '至少一个原始 vs 侧写后真实对照', confirmed: false },
            { line: '侧写是书文字唯一合法来源', confirmed: false },
          ],
          statements: [], design: { content: '', evidence: ['idea7 书客松/evidence/sidewrite-demo.md'], talkPoints: [] },
          openQuestions: [], nextQuestion: '对照例选哪一个？', ownerConfirmed: false },
        { id: 'P7-interaction', title: 'P7 · 交互（有消息/无消息分开）', outlineAnchor: '### 3.5 Remix', state: 'todo',
          standard: [
            { line: '有消息单元：引用注解+旁白', confirmed: false },
            { line: '无消息单元：访谈/口述侧写，标注回忆', confirmed: false },
            { line: '背后同一状态机（看现状→回应/Remix→回写）', confirmed: false },
          ],
          statements: [], design: { content: '', evidence: ['idea7 书客松/INTERACTION-MODEL.md'], talkPoints: [] },
          openQuestions: [], nextQuestion: '两条路径的示例各选哪个真实案例？', ownerConfirmed: false },
        { id: 'P8-eazo', title: 'P8 · Eazo 展示清单', outlineAnchor: '### 3.4 EAZO 制作', state: 'todo',
          standard: [
            { line: '展示清单 6 件齐全（模型页/侧写对照/有消息/无消息/Remix/数据可见）', confirmed: false },
            { line: '每件都指向真实产物', confirmed: false },
          ],
          statements: [], design: { content: '', evidence: ['idea7 书客松/evidence/eazo-fields.md'], talkPoints: [] },
          openQuestions: [], nextQuestion: '6 件展示逐件过：每件的真实产物路径？', ownerConfirmed: false },
        { id: 'P9-closing', title: 'P9 · 收尾（书是活的）', outlineAnchor: '### 3.5 Remix', state: 'todo',
          standard: [
            { line: '书=每晚睡前对齐陪伴一夜夜沉淀的样子', confirmed: false },
            { line: '活的：可续写、可派生（Remix）', confirmed: false },
            { line: '与 P1 呼应（我们是什么已立住）', confirmed: false },
          ],
          statements: [], design: { content: '', evidence: [], talkPoints: [] },
          openQuestions: [], nextQuestion: '收尾最后一句说什么？', ownerConfirmed: false },
      ]
      return {
        schema: 'pitch-cards-v1',
        updatedAt: ts,
        currentFocus: 'P1-hook',
        queue: S.map(function (c) { return c.id }),
        cards: S,
      }
    }

    // ---------- 渲染 ----------
    function stateLabel(s) {
      return { todo: '待开始', discussing: '讨论中', draft: '已起草', pending_review: '待审定', done: '已完成' }[s] || s
    }
    function lastQuote(card) {
      const st = card && card.statements
      if (!st || !st.length) return '（暂无）'
      const q = st[st.length - 1].quote || ''
      return q.length > 120 ? q.slice(0, 120) + '…' : q
    }
    function renderFocusBlock(data) {
      const card = data && data.cards.filter(function (c) { return c.id === data.currentFocus })[0]
      if (!card) return '【焦点讨论 · pitch-comm v10】当前焦点：无（9 张卡全部 done）'
      const std = (card.standard || []).map(function (s) { return (s.confirmed ? '☑' : '☐') + s.line }).join('  ')
      const oq = (card.openQuestions && card.openQuestions.length) ? card.openQuestions.join('；') : '（无）'
      return '【焦点讨论 · pitch-comm v10】当前焦点卡：' + card.title + '\n' +
        '- 状态：' + stateLabel(card.state) + ' ｜ 大纲锚点：' + card.outlineAnchor + '\n' +
        '- 完成标准：' + (std || '（未定义，逐行讨论）') + '\n' +
        '- 负责人已说（原话）："' + lastQuote(card) + '"\n' +
        '- 未决问题：' + oq + '\n' +
        '- 本轮该做（下一问）：' + (card.nextQuestion || '（待定）') + '\n' +
        '- 纪律：只围绕当前卡聊透；本卡 done 前不换焦点；讨论结论更新进 idea7-data/pitch/cards.json（standard.confirmed / design / openQuestions / nextQuestion / ownerConfirmed；保留 statements 原话不删）'
    }
    function renderCardDetail(card) {
      const std = (card.standard || []).map(function (s) { return '- ' + (s.confirmed ? '☑' : '☐') + ' ' + s.line }).join('\n') || '- （未定义，逐行讨论）'
      const st = (card.statements || []).map(function (s) { return '- [' + s.type + '] ' + s.at + '：' + s.quote }).join('\n') || '- （暂无）'
      const d = card.design || {}
      const ev = (d.evidence || []).join('、') || '（无）'
      const tp = (d.talkPoints || []).join('；') || '（无）'
      const oq = (card.openQuestions && card.openQuestions.length) ? card.openQuestions.map(function (q) { return '- ' + q }).join('\n') : '- （无）'
      return '## ' + (card.state === 'done' ? '✅' : '▶️') + ' ' + card.title + '（' + stateLabel(card.state) + '）' +
        (card.state === 'done' ? '' : ' ｜ 大纲锚点：' + card.outlineAnchor) + '\n\n' +
        '### 完成标准（逐行讨论）\n' + std + '\n\n' +
        '### 负责人原话（statements，逐条 verbatim）\n' + st + '\n\n' +
        '### 设计内容（design）\n- 内容：' + (d.content || '（空）') + '\n- 主视觉：' + (d.visual || '（空）') + '\n- 证据：' + ev + '\n- 讲稿要点：' + tp + '\n\n' +
        '### 未决问题\n' + oq + '\n\n' +
        '### 下一问\n' + (card.nextQuestion || '（待定）') + '\n'
    }
    function renderDiscussion(data) {
      const cards = data && data.cards
      if (!cards || !cards.length) return '# 焦点讨论状态文档 · pitch-comm v10\n\n（无卡）'
      let out = '# 焦点讨论状态文档 · pitch-comm v10\n\n' +
        '> 状态文档：idea7-data/pitch/cards.json（机器）+ 本文件（人读）。不是大纲，但每张卡锚着大纲小节。\n' +
        '> 当前焦点：' + data.currentFocus + '。规则：只围绕当前焦点聊透，done 后切下一张。\n\n' +
        '## 总览（9 张卡进度）\n\n' +
        '| 卡 | 状态 | 大纲锚点 | 下一问 |\n|---|---|---|---|\n'
      for (const c of cards) {
        out += '| ' + (c.id === data.currentFocus ? '**▶ ' : '') + c.id + (c.id === data.currentFocus ? '**' : '') +
          ' | ' + stateLabel(c.state) + ' | ' + (c.state === 'done' ? '—' : c.outlineAnchor) +
          ' | ' + ((c.nextQuestion || '').slice(0, 36)) + ' |\n'
      }
      out += '\n---\n\n'
      for (const c of cards) {
        if (c.state === 'done') continue
        out += renderCardDetail(c) + '\n---\n\n'
      }
      return out
    }

    // ---------- 状态机（机械校验，Agent 更新语义字段后由插件推进） ----------
    async function evaluateAndAdvance(data) {
      const card = data.cards.filter(function (c) { return c.id === data.currentFocus })[0]
      if (!card) return data
      const stds = card.standard || []
      const allConfirmed = stds.length > 0 && stds.every(function (s) { return s.confirmed })
      const d = card.design || {}
      const hasContent = !!((d.content && d.content.trim()) || (d.visual && d.visual.trim()) ||
        (d.evidence && d.evidence.length) || (d.talkPoints && d.talkPoints.length))
      const ev = d.evidence || []
      let evOk = true
      for (const p of ev) { if (!(await fileExists(p))) { evOk = false; break } }
      if (card.state === 'discussing' && allConfirmed && hasContent) card.state = 'draft'
      if (card.state === 'draft' && evOk) card.state = 'pending_review'
      if (card.state === 'pending_review' && card.ownerConfirmed === true) card.state = 'done'
      if (card.state === 'done') {
        // 焦点切到下一张非 done 卡
        for (const c of data.cards) {
          if (c.state !== 'done') { if (c.state === 'todo') c.state = 'discussing'; data.currentFocus = c.id; break }
        }
      }
      data.updatedAt = now()
      return data
    }

    // ---------- 主循环 ----------
    let data = null
    let lastOutput = '沟通插件启动中…'
    async function reload() {
      const c = await readJSON(REL.cards)
      data = c || seedCards()
      await writeText(REL.cards, JSON.stringify(data, null, 2))
      return data
    }
    async function refresh(trigger, messagePreview) {
      if (!data) await reload()
      const card = data.cards.filter(function (c) { return c.id === data.currentFocus })[0]
      lastOutput = renderFocusBlock(data)
      await writeText(REL.discussion, renderDiscussion(data))
      await writeText(REL.output, lastOutput + '\n')
      const line = '- ' + now() + ' [' + trigger + '] ' + (card ? card.id : '整体') + (messagePreview ? ' | ' + messagePreview : '')
      let prev = await readText(REL.communication)
      await writeText(REL.communication, prev ? prev + '\n' + line : '# 沟通记录（pitch-comm v10）\n' + line)
      const progress = await readJSON(REL.progress)
      if (progress) {
        progress.communication = progress.communication || []
        progress.communication.push({ at: now(), trigger: trigger, align: card ? card.id : '整体', next: card ? card.nextQuestion : '全部 done' })
        if (progress.communication.length > 300) progress.communication = progress.communication.slice(-300)
        try { const t = await fs.resolve(REL.progress); progress.updatedAt = now(); await fs.writeText(t, JSON.stringify(progress, null, 2), undefined, undefined, policy) } catch (e) { /* noop */ }
      }
    }

    // 注入块：systemPrompt.section，每次模型步组装时读取
    if (sp !== undefined) {
      try {
        sp.section({ name: 'pitch-comm-focus', order: 900, text: function () { return lastOutput } })
      } catch (e) { console.error('[pitch-comm] section 注册失败:', e && e.message) }
    }

    // 消息内容提取（UserMessage.content：文本块数组或字符串）
    function extractText(m) {
      const c = m && m.content
      if (!c) return ''
      if (typeof c === 'string') return c
      if (Array.isArray(c)) {
        const parts = []
        for (const b of c) { if (b && typeof b.text === 'string' && b.text.trim()) parts.push(b.text) }
        return parts.join('\n')
      }
      return ''
    }
    function guessType(text) {
      if (!text) return 'note'
      if (text.indexOf('？') >= 0 || text.indexOf('?') >= 0) return 'question'
      const corr = ['不对', '错了', '不要', '作废', '不行', '不是', '别再', '没改']
      for (const k of corr) if (text.indexOf(k) >= 0) return 'correction'
      const conf = ['确认', '可以', '就这样', '定了', '对，', '通过', '拍板', '同意', '没问题']
      for (const k of conf) if (text.indexOf(k) >= 0) return 'confirmation'
      const req = ['应该', '必须', '需要', '要求', '要补', '缺', '加']
      for (const k of req) if (text.indexOf(k) >= 0) return 'requirement'
      return 'note'
    }

    // 你的消息进入：原话落卡（verbatim）
    ctx.on('agent/inbox/inserted', function (payload) {
      const text = extractText(payload && payload.message)
      if (!text) return
      ;(async function () {
        await reload()
        const card = data.cards.filter(function (c) { return c.id === data.currentFocus })[0]
        if (!card) return
        const quote = text.length > 800 ? text.slice(0, 800) + '…（截断）' : text
        card.statements = card.statements || []
        card.statements.push({ at: now(), type: guessType(quote), quote: quote })
        await writeText(REL.cards, JSON.stringify(data, null, 2))
        await refresh('消息进入', quote.slice(0, 60))
      })()
    })

    // 本轮讨论结束：校验状态机 + 落盘 + 渲染
    ctx.on('agent/turn-stopping', function (payload) {
      ;(async function () {
        await reload()
        await evaluateAndAdvance(data)
        await writeText(REL.cards, JSON.stringify(data, null, 2))
        await refresh('turn 结束', '')
      })()
    })

    ctx.on('workflow/start', function () { refresh('workflow 开始', '') })
    ctx.on('workflow/end', function () { refresh('workflow 结束', '') })
    ctx.on('goal/changed', function () { refresh('目标变更', '') })

    await reload()
    await refresh('activate', '')
  },
}
