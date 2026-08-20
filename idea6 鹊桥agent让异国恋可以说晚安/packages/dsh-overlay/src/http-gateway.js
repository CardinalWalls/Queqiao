/**
 * Queqiao walking skeleton: HTTP on the DSH Cordis host.
 * Named exports only — Cordis Loader unwraps default exports and would drop inject/apply.
 */
import http from 'node:http'

export const name = 'queqiao-http-gateway'
export const inject = ['agents']

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{ host?: string, port?: number }} config
 */
export function apply(ctx, config) {
  const host = process.env.QUEQIAO_HTTP_HOST ?? config?.host ?? '127.0.0.1'
  const port = Number(process.env.QUEQIAO_HTTP_PORT ?? config?.port ?? 8787)
  const bootAt = new Date().toISOString()
  const pid = process.pid

  const server = http.createServer((req, res) => {
    const url = req.url?.split('?')[0] ?? ''
    if (req.method === 'GET' && url === '/health') {
      json(res, 200, {
        ok: true,
        product: 'queqiao',
        surface: 'queqiao-http',
        pid,
        bootAt,
        host,
        port,
      })
      return
    }
    if (req.method === 'GET' && url === '/probe/seam') {
      const agents = ctx.agents
      let listed = null
      let listError = null
      try {
        listed = typeof agents?.list === 'function' ? agents.list() : null
      } catch (error) {
        listError = String(error)
      }
      json(res, 200, {
        ok: Array.isArray(listed) && typeof agents?.create === 'function' && typeof agents?.resume === 'function',
        seam: 'http→ctx.agents',
        product: 'queqiao',
        profile: 'queqiao',
        pid,
        bootAt,
        hasCreate: typeof agents?.create === 'function',
        hasResume: typeof agents?.resume === 'function',
        hasList: typeof agents?.list === 'function',
        liveAgentCount: Array.isArray(listed) ? listed.length : -1,
        listError,
      })
      return
    }
    json(res, 404, { ok: false, error: 'not_found' })
  })

  server.listen(port, host, () => {
    process.stderr.write(`queqiao-http-gateway listening on http://${host}:${port}\n`)
  })
  ctx.effect(() => () => {
    server.close()
  })
}

function json(res, status, body) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
  })
  res.end(payload)
}
