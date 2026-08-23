/**
 * pitch-comm — 沟通插件：大纲与进度的持久维护者（内嵌沟通方法）
 *
 * 当前运行版：v7（pkg-61，2026-08-23）
 * 架构（负责人裁定）：
 *   - 插件是跑 对齐→更新→评估→沟通 的主体，能读能写，内嵌沟通方法
 *   - 结果经 systemPrompt.section 直接注入 Agent 每次模型步的上下文（不走文件/工具通道）
 *   - progress.json / communication.md 仅作跨 session 持久状态
 * 实现：模块级缓存 lastOutput；事件（异步）刷新；section（同步）返回。
 */
return {
  name: 'pitch-comm',
  async apply(ctx) {
    const fs = ctx.get('fs')
    const sp = ctx.get('systemPrompt')
    if (fs === undefined) {
      console.error('[pitch-comm] fs 服务不可用，插件停用')
      return
    }
    const sandboxPolicy = ctx.get('sandboxPolicy')
    const WS = '/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent'
    const REL = {
      progress: WS + '/idea7-data/pitch/progress.json',
      communication: WS + '/idea7-data/pitch/communication.md',
      output: WS + '/idea7-data/pitch/comm-output.md',
      report: WS + '/idea7-data/pitch/evidence-report.json',
    }
    let policy
    if (sandboxPolicy !== undefined) {
      try {
        policy = sandboxPolicy.resolve({ mode: 'danger-full-access' })
      } catch (e) {
        policy = undefined
      }
    }

    const SECTIONS = [
      { id: 'hook', label: '1 hook（异国恋如何说晚安）', kws: ['晚安', 'hook', '怎么', '第一页'] },
      { id: 'insights', label: '三个 insights', kws: ['insight', '对齐', '体验', '解释'] },
      { id: 'workflow', label: '2 workflow', kws: ['workflow', '流程', '管线'] },
      { id: 'e1', label: '证据1 分类', kws: ['分类', '导出', '金句', '沟通顺畅', '争吵'] },
      { id: 's31', label: '3.1 聊天统计', kws: ['统计', '天', '次', '数字'] },
      { id: 's32', label: '3.2 访谈', kws: ['访谈'] },
      { id: 's321', label: '3.2.1 关系模型/交互', kws: ['交互', '关系模型', '三库', '案例', 'view', '解读'] },
      { id: 's33', label: '3.3 侧写', kws: ['侧写', '隐私'] },
      { id: 's34', label: '3.4 EAZO 字段', kws: ['字段', 'eazo', 'EAZO'] },
      { id: 's341', label: '3.4.1 结构化', kws: ['结构化', '翻译', '兜底'] },
      { id: 's342', label: '3.4.2 游戏/意大利语', kws: ['游戏', '意大利语', 'buonanotte'] },
      { id: 's35', label: '3.5 Remix', kws: ['remix', 'Remix', '修改', '新版本'] },
      { id: 'e2', label: '证据2 基本要素', kws: ['要素', '分享', '记忆'] },
      { id: 'ppt', label: 'P PPT 设计', kws: ['ppt', 'PPT', '路演', '页', '设计稿'] },
    ]

    function now() {
      if (typeof Date !== 'undefined') {
        try {
          return new Date().toISOString()
        } catch (e) { /* fall through */ }
        if (typeof Date.now === 'function') return String(Date.now())
      }
      return 'ts-0'
    }

    async function readJSON(rel) {
      try {
        const t = await fs.resolve(rel)
        return JSON.parse(await fs.readText(t))
      } catch (e) {
        return null
      }
    }
    async function writeText(rel, content) {
      try {
        const t = await fs.resolve(rel)
        await fs.writeText(t, content, undefined, undefined, policy)
        return true
      } catch (e) {
        console.error('[pitch-comm] 写失败:', rel, e && e.message)
        return false
      }
    }

    function alignToSection(text) {
      if (!text) return '（等待讨论）'
      for (const s of SECTIONS) {
        for (const k of s.kws) {
          if (text.indexOf(k) >= 0) return s.label
        }
      }
      return '（未匹配，需人工定位）'
    }

    let lastOutput = '沟通插件已启动，等待第一轮讨论…'

    async function buildCommunication(trigger, messagePreview) {
      const progress = await readJSON(REL.progress)
      const report = await readJSON(REL.report)
      const sections = (progress && progress.outlineSections) || []
      const pending = sections.filter(function (s) { return s.status === 'pending_review' })
      const todo = sections.filter(function (s) { return s.status === 'todo' })
      const done = sections.filter(function (s) { return s.status === 'done' })
      const consistent = report ? (report.consistent ? '通过' : '有违规') : '未运行'
      let next
      if (todo.length > 0) {
        next = '待办：' + todo.map(function (s) { return s.id }).join(', ') + ' 尚未产出'
      } else if (pending.length > 0) {
        next = '待你审定 ' + pending.length + ' 项：' + pending.slice(0, 6).map(function (s) { return s.id }).join(', ')
      } else {
        next = '大纲全部 ' + done.length + ' 项已 done'
      }
      const section = alignToSection(messagePreview || '')
      lastOutput =
        '【沟通 · pitch-comm】\n' +
        '- 触发：' + trigger + '\n' +
        '- 对齐：本段讨论对应大纲「' + section + '」' + (messagePreview ? '（消息：「' + messagePreview + '」）' : '') + '\n' +
        '- 状态：done ' + done.length + ' / pending_review ' + pending.length + ' / todo ' + todo.length + '；evidence 校验 ' + consistent + '\n' +
        '- 下一步沟通：' + next
      const line = '- ' + now() + ' [' + trigger + '] ' + section + ' | ' + next
      let prev = ''
      try {
        const t = await fs.resolve(REL.communication)
        prev = await fs.readText(t)
      } catch (e) {
        prev = ''
      }
      await writeText(REL.communication, prev ? prev + '\n' + line : '# 沟通记录（pitch-comm）\n' + line)
      if (progress) {
        progress.communication = progress.communication || []
        progress.communication.push({ at: now(), trigger: trigger, align: section, next: next })
        if (progress.communication.length > 300) progress.communication = progress.communication.slice(-300)
        try {
          const t = await fs.resolve(REL.progress)
          progress.updatedAt = now()
          await fs.writeText(t, JSON.stringify(progress, null, 2), undefined, undefined, policy)
        } catch (e) { /* noop */ }
      }
      await writeText(REL.output, lastOutput + '\n')
    }

    if (sp !== undefined) {
      try {
        sp.section({
          name: 'pitch-comm-communication',
          order: 900,
          text: function () { return lastOutput },
        })
      } catch (e) {
        console.error('[pitch-comm] section 注册失败:', e && e.message)
      }
    }

    await buildCommunication('activate', '')
    ctx.on('agent/inbox/inserted', function (payload) {
      const m = payload && payload.message
      let pv = ''
      try {
        const c = m && m.content
        if (Array.isArray(c)) {
          for (const b of c) {
            if (b && typeof b.text === 'string' && b.text.trim()) { pv = b.text.slice(0, 60); break }
          }
        } else if (typeof c === 'string' && c.trim()) {
          pv = c.slice(0, 60)
        }
      } catch (e) { pv = '' }
      buildCommunication('讨论消息进入', pv)
    })
    ctx.on('agent/turn-stopping', function (payload) {
      const turn = payload && payload.turn ? payload.turn : '?'
      buildCommunication('本轮讨论结束 turn ' + turn, '')
    })
    ctx.on('workflow/start', function (info) {
      buildCommunication('workflow 开始', '')
    })
    ctx.on('workflow/end', function (info, result) {
      buildCommunication('workflow 结束', '')
    })
    ctx.on('goal/changed', function () {
      buildCommunication('目标变更', '')
    })
  },
}
