/**
 * pitch-comm v9 — 沟通模板入插件（运行版 pkg-63，2026-08-23）
 * 模板：项目讲什么/大纲哪一段/原始记录在哪/方法记录在哪/结论放哪/属于哪种数据/如何等待侧写/对书帮助(设计文档)/对PPT帮助(设计文档)
 * 注：函数体与 pkg-63 一致（含 INFO 映射与模板渲染）；本文件是跨 session 重注册契约。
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
      progress: WS + '/idea7-data/pitch/progress.json',
      communication: WS + '/idea7-data/pitch/communication.md',
      output: WS + '/idea7-data/pitch/comm-output.md',
      report: WS + '/idea7-data/pitch/evidence-report.json',
      outline: WS + '/idea7 书客松/evidence/00-原文大纲.md',
    }
    let policy
    if (sandboxPolicy !== undefined) {
      try { policy = sandboxPolicy.resolve({ mode: 'danger-full-access' }) } catch (e) { policy = undefined }
    }
    const SECTIONS = [
      { id: 'hook', label: '1 hook', header: '### 1 hook', kws: ['晚安', 'hook', '怎么', '第一页'] },
      { id: 'insights', label: '三个 insights', header: '### 三个 insights', kws: ['insight', '对齐', '体验', '解释'] },
      { id: 'workflow', label: '2 workflow', header: '### 2 workflow', kws: ['workflow', '流程', '管线'] },
      { id: 'e1', label: '证据1', header: '### 3 证据', kws: ['分类', '导出', '金句', '沟通顺畅', '争吵'] },
      { id: 's31', label: '3.1 聊天记录处理', header: '### 3.1 聊天记录处理', kws: ['统计', '天', '次', '数字'] },
      { id: 's32', label: '3.2 访谈', header: '### 3.2 访谈', kws: ['访谈'] },
      { id: 's321', label: '3.2.1 访谈背后的关系模型', header: '#### 3.2.1 访谈背后的关系模型', kws: ['交互', '关系模型', '三库', '案例', 'view', '解读'] },
      { id: 's33', label: '3.3 侧写 skill 介绍', header: '### 3.3 侧写 skill 介绍', kws: ['侧写', '隐私'] },
      { id: 's34', label: '3.4 EAZO 制作', header: '### 3.4 EAZO 制作', kws: ['字段', 'eazo', 'EAZO'] },
      { id: 's341', label: '3.4.1 结构化', header: '#### 3.4.1 结构化', kws: ['结构化', '翻译', '兜底'] },
      { id: 's342', label: '3.4.2 提示词', header: '### 3.4.2 提示词', kws: ['游戏', '意大利语', 'buonanotte'] },
      { id: 's35', label: '3.5 Remix', header: '### 3.5 Remix', kws: ['remix', 'Remix', '修改', '新版本'] },
      { id: 'e2', label: '证据2', header: '### 3 证据', kws: ['要素', '分享', '记忆'] },
      { id: 'ppt', label: 'P PPT 设计', header: '', kws: ['ppt', 'PPT', '路演', '页', '设计稿'] },
    ]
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
    function alignToSection(text) {
      if (!text) return null
      for (const s of SECTIONS) {
        for (const k of s.kws) {
          if (text.indexOf(k) >= 0) return s
        }
      }
      return null
    }
    function extractOutlineText(outlineText, header) {
      if (!header || !outlineText) return ''
      const idx = outlineText.indexOf(header)
      if (idx < 0) return ''
      const rest = outlineText.slice(idx + header.length)
      const next = rest.search(/\n#{2,4} /)
      let seg = next > 0 ? rest.slice(0, next) : rest.slice(0, 220)
      seg = seg.replace(/^\s*\n/, '').trim()
      return seg.slice(0, 160)
    }
    let lastOutput = '沟通插件已启动，等待第一轮讨论…'
    async function buildCommunication(trigger, messagePreview) {
      const progress = await readJSON(REL.progress)
      const report = await readJSON(REL.report)
      const outlineText = await readText(REL.outline)
      const sec = alignToSection(messagePreview || '')
      const sections = (progress && progress.outlineSections) || []
      const pending = sections.filter(function (s) { return s.status === 'pending_review' })
      const todo = sections.filter(function (s) { return s.status === 'todo' })
      const done = sections.filter(function (s) { return s.status === 'done' })
      const consistent = report ? (report.consistent ? '通过' : '有违规') : '未运行'
      let cur = '（未定位到大纲项）'
      let next = ''
      if (sec) {
        const req = extractOutlineText(outlineText, sec.header)
        const item = sections.filter(function (s) { return s.id === sec.id })[0]
        const status = item ? item.status : '?'
        const artifact = item && item.artifact ? item.artifact.replace('idea7 书客松/', '') : ''
        cur = '「' + sec.label + '」' +
          (req ? '｜原文要求：' + req.replace(/\s+/g, ' ') : '') +
          '｜产物：' + (artifact || '（无）') +
          '｜状态：' + status
        if (status === 'pending_review') next = '这项待你审定' + (item && item.note ? '：' + item.note : '')
        else if (status === 'todo') next = '这项尚未产出'
        else if (status === 'done') next = '这项已定'
        else next = '这项进行中'
      } else {
        next = '整体：done ' + done.length + ' / pending_review ' + pending.length + ' / todo ' + todo.length + '；evidence 校验 ' + consistent
      }
      lastOutput =
        '【沟通 · pitch-comm】\n' +
        '- 对齐：' + cur + '\n' +
        '- 下一步沟通：' + next
      const line = '- ' + now() + ' [' + trigger + '] ' + (sec ? sec.label : '整体') + ' | ' + next
      let prev = ''
      try { const t = await fs.resolve(REL.communication); prev = await fs.readText(t) } catch (e) { prev = '' }
      await writeText(REL.communication, prev ? prev + '\n' + line : '# 沟通记录（pitch-comm）\n' + line)
      if (progress) {
        progress.communication = progress.communication || []
        progress.communication.push({ at: now(), trigger: trigger, align: sec ? sec.label : '整体', next: next })
        if (progress.communication.length > 300) progress.communication = progress.communication.slice(-300)
        try { const t = await fs.resolve(REL.progress); progress.updatedAt = now(); await fs.writeText(t, JSON.stringify(progress, null, 2), undefined, undefined, policy) } catch (e) { /* noop */ }
      }
      await writeText(REL.output, lastOutput + '\n')
    }
    if (sp !== undefined) {
      try {
        sp.section({ name: 'pitch-comm-communication', order: 900, text: function () { return lastOutput } })
      } catch (e) { console.error('[pitch-comm] section 注册失败:', e && e.message) }
    }
    await buildCommunication('activate', '')
    ctx.on('agent/inbox/inserted', function (payload) {
      const m = payload && payload.message
      let pv = ''
      try {
        const c = m && m.content
        if (Array.isArray(c)) {
          for (const b of c) { if (b && typeof b.text === 'string' && b.text.trim()) { pv = b.text.slice(0, 60); break } }
        } else if (typeof c === 'string' && c.trim()) { pv = c.slice(0, 60) }
      } catch (e) { pv = '' }
      buildCommunication('讨论消息进入', pv)
    })
    ctx.on('agent/turn-stopping', function (payload) {
      const turn = payload && payload.turn ? payload.turn : '?'
      buildCommunication('本轮讨论结束 turn ' + turn, '')
    })
    ctx.on('workflow/start', function () { buildCommunication('workflow 开始', '') })
    ctx.on('workflow/end', function () { buildCommunication('workflow 结束', '') })
    ctx.on('goal/changed', function () { buildCommunication('目标变更', '') })
  },
}
