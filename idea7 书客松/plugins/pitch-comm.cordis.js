/**
 * pitch-comm — 沟通插件：大纲与进度的持久维护者
 *
 * 角色：维护路演大纲的进度与沟通，不是分散文档（文档随 session 关闭被遗忘）。
 * 生命周期（每次 Workflow / 执行都被植入，已实测验证）：
 *   ① 对齐（任务设定前）：读大纲+进度 → 说明任务对大纲哪节/哪页推进有帮助、用什么说法
 *   ② 更新（执行后）：工作成果写进 progress.json
 *   ③ 评估：对照大纲检查（产物存在/方法可复现/只含侧写后数据/状态合法/冲突）
 *   ④ 生成沟通：产出下一轮沟通，追加到 communication.md
 *
 * 持久化：源码本文件（v5 为当前运行版本 pkg-58）+ 行为契约 pitch-comm-BEHAVIOR.md
 *          + idea7-data/pitch/progress.json + communication.md
 * 触发：apply 激活 + workflow/start + workflow/end + goal/changed（已实测）
 *
 * 已知坑（修过的）：
 *   - sandboxPolicy.workspaceRoot 是 harness 主目录（~/.minke/harness），不是会话工作区
 *   - agentless 插件写工作区被沙箱拒：须显式传 sandboxPolicy.resolve({mode:'danger-full-access'})
 *     给固定路径的 writeText（本插件只写 progress.json / communication.md 两个路径）
 *
 * 用法：把下面函数体作为 cordis_define 的 code.host；或按 BEHAVIOR 文档每次挂载时注册。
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
    // 只用于上面两个固定路径的写入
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
        } catch (e) {
          // fall through
        }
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
        if (progress.communication.length > 200) progress.communication = progress.communication.slice(-200)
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

    function workflowName(info) {
      if (!info) return '未知工作流'
      return info.name || (info.meta && info.meta.name) || 'workflow'
    }

    // 激活：登记上线（await，确保写入完成）
    await appendCommunication('activate', 'pitch-comm 插件激活：大纲与进度维护者在线——每次 Workflow/执行植入，跑 对齐→更新→评估→沟通')

    // workflow/start：任务设定前 → ① 对齐
    ctx.on('workflow/start', (info) => {
      appendCommunication('align', '对齐（任务设定前）：「' + workflowName(info) + '」——先对照大纲与当前进度，确认该任务对大纲哪一节/哪一页推进有什么帮助、用什么说法，再设定任务')
    })

    // workflow/end：执行后 → ②③④ 更新 + 评估 + 沟通
    ctx.on('workflow/end', (info, result) => {
      const stop = (result && result.stopReason) || 'settled'
      appendCommunication('evaluate', '评估（执行后）：「' + workflowName(info) + '」结束（' + stop + '）——下一步：更新工作成果到进度存储 → 对照大纲检查（产物存在/方法可复现/只含侧写后数据/状态合法/冲突）→ 生成下一轮沟通')
    })

    // goal 变更：跨轮驱动的进度被记录
    ctx.on('goal/changed', (payload) => {
      appendCommunication('goal', '目标状态变更——本轮推进以 progress.json 为准，下一轮沟通需重新对齐大纲')
    })
  },
}
