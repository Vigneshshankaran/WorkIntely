import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

/* Vercel runs /api/*.js as serverless functions; Vite doesn't, so in `npm run dev`
   this mounts the same handlers (and loads .env.local into process.env) so the CV
   checker works locally exactly as it will in production. */
function devApi() {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      /* Server-side keys only. VITE_ settings are Vite's own job — copying them here
         would leave a removed one stuck in memory across dev-server restarts. */
      for (const [key, value] of Object.entries(env)) {
        if (!key.startsWith('VITE_') && process.env[key] === undefined) process.env[key] = value
      }

      server.middlewares.use(async (req, res, next) => {
        const match = req.url?.match(/^\/api\/([a-z0-9-]+)(\?.*)?$/i)
        if (!match) return next()

        if (!existsSync(join(process.cwd(), 'api', `${match[1]}.js`))) {
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json')
          return res.end(JSON.stringify({ ok: false, error: 'Not found.' }))
        }

        try {
          const mod = await server.ssrLoadModule(`/api/${match[1]}.js`)
          await mod.default(req, res)
        } catch (error) {
          console.error(`[dev-api] /api/${match[1]} failed:`, error)
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: 'Server error.' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devApi()],
})
