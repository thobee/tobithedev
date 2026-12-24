import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/** Runs the Cloudflare back end during `npm run dev`, with a database that starts empty each time. */
function backEnd() {
  return {
    name: 'back-end',
    apply: 'serve',
    async configureServer(server) {
      const [{ default: worker }, { fakeCloudflare }, { sha256 }] = await Promise.all([
        import('./worker/index.js'), import('./tests/fake-cloudflare.js'), import('./worker/auth.js'),
      ])
      const env = fakeCloudflare()
      await env.DB.prepare('INSERT INTO settings (name, value) VALUES (?1, ?2)')
        .bind('setup', JSON.stringify({ hash: await sha256('local'), expires: Date.now() })).run()
      server.config.logger.info('Set a local admin password at /admin#setup=local')

      server.middlewares.use(async (req, res, next) => {
        const path = req.url.split('?')[0]
        if (!path.startsWith('/api/') && !env.pictures.has(path)) return next()
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const response = await worker.fetch(new Request(`http://${req.headers.host}${req.url}`, {
          method: req.method,
          headers: req.headers,
          body: chunks.length ? Buffer.concat(chunks) : undefined,
        }), env)
        res.writeHead(response.status, Object.fromEntries(response.headers))
        res.end(Buffer.from(await response.arrayBuffer()))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), backEnd()],
})
