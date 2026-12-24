import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { createAdmin } from './server/admin.js'

const SITE = 'https://tobithedev.vercel.app'

/** Lists every project page for search engines, so new projects are found without extra work. */
function sitemap() {
  return {
    name: 'sitemap',
    generateBundle() {
      const projects = JSON.parse(readFileSync(new URL('./content/projects.json', import.meta.url)))
      const paths = ['/', '/projects', '/tools', ...projects.map((p) => `/projects/${p.slug}`)]
      const urls = paths.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
    },
  }
}

/** Runs the /api/admin functions during `npm run dev`. On the live site, Vercel runs them. */
function adminApi(env) {
  return {
    name: 'admin-api',
    configureServer(server) {
      const admin = createAdmin(env)
      server.middlewares.use('/api/admin', async (req, res) => {
        const handler = admin[req.url.split('?')[0].slice(1)]?.[req.method]
        if (!handler) return res.writeHead(404).end()
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const response = await handler(new Request(`http://${req.headers.host}${req.originalUrl}`, {
          method: req.method,
          headers: req.headers,
          body: chunks.length ? Buffer.concat(chunks) : undefined,
        }))
        res.writeHead(response.status, Object.fromEntries(response.headers))
        res.end(Buffer.from(await response.arrayBuffer()))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), sitemap(), adminApi({ ...loadEnv(mode, process.cwd(), ''), ...process.env })],
}))
