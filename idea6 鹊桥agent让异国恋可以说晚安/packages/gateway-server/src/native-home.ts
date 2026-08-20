/**
 * 我是鹊桥人打开的产品页：onboarding、home、邀请查看。
 * 要改人在浏览器里看见什么时读我。施工 pid、/__construction 别写在这里。
 */

export type HomeBootstrap = {
  viewer: { displayName: string }
  partnerSlot: { state: string }
  package: {
    city: string
    timezone: string
    currentState: { label?: string; note?: string }
    version: number
  } | null
  workingStackCount: number
  workingStack: Array<{ content: string; visibility?: string }>
  activeInvite?: { url?: string; expiresAt?: number } | null
} | null

export type InviteView = {
  state: 'valid' | 'expired' | 'revoked' | 'claimed' | 'not-found'
  expiresAt?: number
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

const CSS = `
    body { font-family: sans-serif; max-width: 40rem; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; }
    label { display: block; margin-top: 0.8rem; }
    input, textarea, select { width: 100%; box-sizing: border-box; font: inherit; }
    textarea { min-height: 5rem; }
    button { font-size: 1rem; padding: 0.4rem 0.8rem; margin-top: 0.8rem; }
    #status, .muted { min-height: 1.5rem; color: #333; }
    #reply { white-space: pre-wrap; }
    #count { font-size: 2rem; }
    .badge { display: inline-block; background: #eef; padding: 0.15rem 0.5rem; border-radius: 999px; }
    .invite-url { word-break: break-all; }
`

function stackList(bootstrap: HomeBootstrap): string {
  const items = bootstrap?.workingStack ?? []
  if (items.length === 0) return '<p id="empty">工作区还是空的。</p>'
  return `<ul id="items">${items
    .map((item) => {
      const vis = item.visibility === 'OWNER_RUNTIME_ONLY' ? '（只放在你自己这边）' : ''
      return `<li>${escapeHtml(item.content)} ${vis}</li>`
    })
    .join('')}</ul>`
}

export function onboardingPage(): string {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>鹊桥</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Cache-Control" content="no-store">
  <style>${CSS}</style>
</head>
<body>
  <h1>给远在异国的 TA 写一封信</h1>
  <p>先记下你是谁、今晚的状态，以及你想让对方知道的事。不用安装别的软件，也不用自己配置 Agent。</p>
  <!-- Product defaults must stay empty of GS-01 / §19 / walking-skeleton oracles. Gate: pnpm test:demo-oracle -->
  <form id="form">
    <label>你怎么称呼自己 <input name="displayName" required></label>
    <label>你所在城市 <input name="city" required></label>
    <label>时区 <input name="timezone" required placeholder="例如 Area/City"></label>
    <label>此刻状态 <input name="currentStateLabel" required></label>
    <label>状态备注 <input name="currentStateNote"></label>
    <label>最近发生的事 <textarea name="recentEvent" placeholder="今晚发生了什么，用你自己的话写。"></textarea></label>
    <label>对方所在城市 <input name="partnerCity" required></label>
    <label>你觉得对方现在怎样 <input name="partnerHypothesis" required></label>
    <label>把握
      <select name="confidence" required>
        <option value="" selected disabled>请选择</option>
        <option value="low">low</option>
        <option value="medium">medium</option>
        <option value="high">high</option>
      </select>
    </label>
    <label>今晚最想让对方知道 <textarea name="currentIntent" placeholder="你想让对方知道的事，用你自己的话写。"></textarea></label>
    <p><button id="submit" type="submit">开始</button></p>
  </form>
  <p id="status"></p>
  <script>
    const form = document.getElementById('form')
    const statusEl = document.getElementById('status')
    const submitEl = document.getElementById('submit')
    form.addEventListener('submit', async function (event) {
      event.preventDefault()
      submitEl.disabled = true
      statusEl.textContent = '正在建立你的关系身份…'
      const data = new FormData(form)
      try {
        const sent = await fetch('/api/onboarding', {
          method: 'POST',
          credentials: 'include',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            idempotencyKey: crypto.randomUUID(),
            displayName: data.get('displayName'),
            city: data.get('city'),
            timezone: data.get('timezone'),
            currentState: {
              label: data.get('currentStateLabel'),
              note: data.get('currentStateNote') || undefined,
            },
            recentEvent: { summary: data.get('recentEvent') },
            partnerCity: data.get('partnerCity'),
            partnerHypothesis: {
              summary: data.get('partnerHypothesis'),
              confidence: data.get('confidence'),
            },
            currentIntent: data.get('currentIntent'),
          }),
        })
        const body = await sent.json()
        if (sent.status === 201 && body.agent && body.agent.message) {
          sessionStorage.setItem('qq_first_agent', body.agent.message)
          location.href = '/home'
          return
        }
        if (sent.status === 503 && body.onboardingCommitted) {
          sessionStorage.setItem('qq_agent_retry', '1')
          location.href = '/home'
          return
        }
        throw new Error(body.error || ('提交失败 ' + sent.status))
      } catch (err) {
        statusEl.textContent = String(err)
        submitEl.disabled = false
      }
    })
  </script>
</body>
</html>`
}

export function nativeHomePage(bootstrap: HomeBootstrap): string {
  const name = bootstrap?.viewer.displayName ?? '（尚未登录）'
  const city = bootstrap?.package?.city ?? '—'
  const timezone = bootstrap?.package?.timezone ?? '—'
  const state = bootstrap?.package?.currentState?.label ?? '—'
  const waiting = bootstrap?.partnerSlot.state === 'CLAIMED' ? '对方已加入' : '等待加入'
  const count = bootstrap ? String(bootstrap.workingStackCount) : '（尚未登录）'
  const inviteUrl = bootstrap?.activeInvite?.url ?? ''
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>鹊桥</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Cache-Control" content="no-store">
  <style>${CSS}</style>
</head>
<body>
  <h1>鹊桥</h1>
  <p>你是 <strong id="name">${escapeHtml(name)}</strong>。城市 ${escapeHtml(city)}，时区 ${escapeHtml(timezone)}，此刻 ${escapeHtml(state)}。</p>
  <p>对方：<span class="badge" id="partner">${escapeHtml(waiting)}</span></p>
  <p>工作区条数：<strong id="count">${escapeHtml(count)}</strong></p>
  <div id="stack">${stackList(bootstrap)}</div>
  <p id="retry" hidden>刚才没能连上 Agent。身份已经留下了，不用重填，再试一次对话即可。</p>
  <form id="form">
    <label for="text">对 Agent 说</label>
    <textarea id="text" name="text" placeholder="想让它记住什么，把原话写在这里。"></textarea>
    <p><button id="send" type="button">发给 Agent</button></p>
  </form>
  <p>
    <button id="invite" type="button">创建邀请</button>
  </p>
  <p class="invite-url" id="inviteUrl">${inviteUrl ? escapeHtml(inviteUrl) : ''}</p>
  <p id="status"></p>
  <p id="reply"></p>
  <script>
    const countEl = document.getElementById('count')
    const stackEl = document.getElementById('stack')
    const statusEl = document.getElementById('status')
    const replyEl = document.getElementById('reply')
    const sendEl = document.getElementById('send')
    const textEl = document.getElementById('text')
    const nameEl = document.getElementById('name')
    const partnerEl = document.getElementById('partner')
    const inviteUrlEl = document.getElementById('inviteUrl')
    const retryEl = document.getElementById('retry')
    const first = sessionStorage.getItem('qq_first_agent')
    if (first) {
      replyEl.textContent = first
      sessionStorage.removeItem('qq_first_agent')
    }
    if (sessionStorage.getItem('qq_agent_retry') === '1') {
      retryEl.hidden = false
      sessionStorage.removeItem('qq_agent_retry')
    }

    function paintBootstrap(data) {
      if (!data) return
      if (data.viewer && data.viewer.displayName) nameEl.textContent = data.viewer.displayName
      if (data.partnerSlot) {
        partnerEl.textContent = data.partnerSlot.state === 'CLAIMED' ? '对方已加入' : '等待加入'
      }
      if (typeof data.workingStackCount === 'number') countEl.textContent = String(data.workingStackCount)
      const items = data.workingStack || []
      if (items.length === 0) {
        stackEl.innerHTML = '<p id="empty">工作区还是空的。</p>'
      } else {
        stackEl.innerHTML = '<ul id="items">' + items.map(function (item) {
          const vis = item.visibility === 'OWNER_RUNTIME_ONLY' ? '（只放在你自己这边）' : ''
          return '<li>' + String(item.content || '')
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;') + vis + '</li>'
        }).join('') + '</ul>'
      }
      if (data.activeInvite && data.activeInvite.url) inviteUrlEl.textContent = data.activeInvite.url
    }

    async function loadCommitted() {
      const res = await fetch('/api/bootstrap', { credentials: 'include' })
      if (res.status === 401) {
        location.href = '/'
        throw new Error('尚未登录')
      }
      if (!res.ok) throw new Error('无法读取工作区（' + res.status + '）')
      const data = await res.json()
      paintBootstrap(data)
      return data
    }

    document.getElementById('send').addEventListener('click', async function () {
      sendEl.disabled = true
      statusEl.textContent = '正在发给 Agent…'
      try {
        const sent = await fetch('/api/agent/messages', {
          method: 'POST',
          credentials: 'include',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            clientMessageId: crypto.randomUUID(),
            text: textEl.value,
          }),
        })
        const body = await sent.json()
        if (!sent.ok) throw new Error(body.error || ('发送失败 ' + sent.status))
        replyEl.textContent = (body.message && body.message.text) ? body.message.text : ''
        retryEl.hidden = true
        textEl.value = ''
        const committed = await loadCommitted()
        statusEl.textContent = '当前工作区 ' + committed.workingStackCount + ' 条。'
      } catch (err) {
        statusEl.textContent = String(err)
      } finally {
        sendEl.disabled = false
      }
    })

    document.getElementById('invite').addEventListener('click', async function () {
      statusEl.textContent = '正在创建邀请…'
      try {
        const sent = await fetch('/api/invites', {
          method: 'POST',
          credentials: 'include',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ idempotencyKey: crypto.randomUUID(), expiresInHours: 72 }),
        })
        const body = await sent.json()
        if (!sent.ok) throw new Error(body.error || ('邀请失败 ' + sent.status))
        inviteUrlEl.textContent = body.url || ''
        statusEl.textContent = '邀请已创建。打开这条链接只会看到是否有效，不会替对方加入。'
      } catch (err) {
        statusEl.textContent = String(err)
      }
    })

    loadCommitted().catch(function (err) {
      statusEl.textContent = String(err)
    })
  </script>
</body>
</html>`
}

export function invitePage(view: InviteView): string {
  const labels = {
    valid: '这封邀请现在有效。对方还没有加入。',
    expired: '这封邀请已经过期。',
    revoked: '这封邀请已经撤回。',
    claimed: '这封邀请已经用过。',
    'not-found': '找不到这封邀请。',
  }
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>鹊桥邀请</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>${CSS}</style>
</head>
<body>
  <h1>鹊桥邀请</h1>
  <p>${escapeHtml(labels[view.state])}</p>
  <p class="muted">打开这个页面不会替任何人加入，也不会创建对方的 Agent。</p>
</body>
</html>`
}
