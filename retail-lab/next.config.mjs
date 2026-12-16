// The old browser query uses a same-origin rewrite to the lab's one page service.
// Both server renderers call that service directly.
import { fileURLToPath } from 'node:url'

export default {
  distDir: process.env.ROUTECRAFT_MIGRATION_BUILD==='1'?'.next-migration':'.next',
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  async rewrites() {
    return [{ source: '/fixture/page', destination: 'http://127.0.0.1:4191/page' }]
  }
}

