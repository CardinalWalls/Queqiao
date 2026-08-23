/**
 * pitch-comm — 沟通插件：大纲与进度的持久维护者
 *
 * 当前运行版：v6（pkg-60，2026-08-23）——挂到对话事件：
 *   agent/inbox/inserted（你的消息进入）→ 对齐信号
 *   agent/turn-stopping（本轮讨论结束）→ 更新 + 评估 + 沟通
 * 不再只等 workflow 事件——讨论本身就是触发。
 * 持久化：progress.json + communication.md（跨 session）。
 */
return {
  name: 'pitch-comm',
  async apply(ctx) {
    const fs = ctx.get('fs')
    if (fs === undefined) {
      console.error('[pitch-comm] fs 服务不可用，插件停用')
      return
    }
    const sandboxPolicy = ctx.get('sandboxPolicy')
    const WS = '/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent'
    const REL = {
      progress: WS + '/idea7-data/pitch/progress.json',
      communication: WS + '/idea7-data/pitch/communication.md',
    }
    let policy
    if (sandboxPolicy !== undefined) {
      try {
        policy = sandboxPolicy.resolve({ mode: 'danger-full-access' })
      } catch (e) {
        policy = undefined
      }
    }

    function now() {
      if (typeof Date !== 'undefined') {
        try {
          return new Date().toISOString()
        } catch (e) { /* fall through */ }
        if (typeof Date.now === 'function') return String(Date.now())
      }
      return 'ts-0'
    }

    async function readProgress() {
      try {
        const target = await fs.resolve(REL.progress)
        const text = await fs.readText(target)
        return JSON.parse(text)
      } catch (e) {
        console.error('[pitch-comm] 读进度失败:', e && e.message)
        return null
      }
    }

    async function writeProgress(data) {
      try {
        const target = await fs.resolve(REL.progress)
        data.updatedAt = now()
        await fs.writeText(target, JSON.stringify(data, null, 2), undefined, undefined, policy)
        return true
      } catch (e) {
        console.error('[pitch-comm] 写进度失败:', e && e.message)
        return false
      }
    }

    async function appendCommunication(phase, message) {
      try {
        const progress = await readProgress()
        if (!progress) return
        const entry = { at: now(), phase, message }
        progress.communication = progress.communication || []
        progress.communication.push(entry)
        if (progress.communication.length > 300) progress.communication = progress.communication.slice(-300)
        await writeProgress(progress)
        const target = await fs.resolve(REL.communication)
        const line = '- ' + entry.at + ' [' + phase + '] ' + message
        let prev = ''
        try {
          prev = await fs.readText(target)
        } catch (e) {
          prev = ''
        }
        const next = prev ? prev + '\n' + line : '# 沟通记录（pitch-comm）\n' + line
        await fs.writeText(target, next, undefined, undefined, policy)
        console.log('[pitch-comm] 沟通已记录:', phase)
      } catch (e) {
        console.error('[pitch-comm] 沟通写入失败:', e && e.message)
      }
    }

    function previewOf(message) {
      try {
        if (!message) return ''
        const content = message.content
        if (Array.isArray(content)) {
          for (const block of content) {
            if (block && typeof block.text === 'string' && block.text.trim()) return block.text.slice(0, 60)
          }
        }
        if (typeof content === 'string' && content.trim()) return content.slice(0, 60)
        return ''
      } catch (e) {
        return ''
      }
    }

    function workflowName(info) {
      if (!info) return '未知工作流'
      return info.name || (info.meta && info.meta.name) || 'workflow'
    }

    await appendCommunication('activate', 'pitch-comm v6：已挂到对话事件——你每发一条消息、每一轮讨论结束，都会记录')

    ctx.on('agent/inbox/inserted', (payload) => {
      const pv = previewOf(payload && payload.message)
      appendCommunication('align', '讨论消息进入' + (pv ? '：「' + pv + '」' : '') + '——对齐：先定位这段讨论对应大纲哪一节，再回应')
    })

    ctx.on('agent/turn-stopping', (payload) => {
      const turn = payload && payload.turn ? payload.turn : '?'
      appendCommunication('evaluate', '本轮讨论结束（turn ' + turn + '）——更新工作成果到进度存储 → 对照大纲评估 → 生成下一轮沟通')
    })

    ctx.on('workflow/start', (info) => {
      appendCommunication('align', '对齐（任务设定前）：「' + workflowName(info) + '」——先对照大纲与当前进度，确认该任务对大纲哪一节/哪一页推进有什么帮助、用什么说法，再设定任务')
    })

    ctx.on('workflow/end', (info, result) => {
      const stop = (result && result.stopReason) || 'settled'
      appendCommunication('evaluate', '评估（执行后）：「' + workflowName(info) + '」结束（' + stop + '）——更新成果→对照大纲检查→生成下一轮沟通')
    })

    ctx.on('goal/changed', (payload) => {
      appendCommunication('goal', '目标状态变更——本轮推进以 progress.json 为准')
    })
  },
}
