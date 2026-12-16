// Local launcher for the exported workshop and the optional Next.js lab.
import { createServer } from 'node:http'
import { existsSync, readFile } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'

const root = fileURLToPath(new URL('./', import.meta.url))
const lab = join(root, 'retail-lab')
const workshop = join(root, 'dist')
const withLab = !process.argv.includes('--workshop-only')
const production = process.argv.includes('--production')
const next = join(lab, 'node_modules', 'next', 'dist', 'bin', 'next')
const host = '127.0.0.1'
const children = new Set()
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8', '.zip': 'application/zip'
}
if (withLab && !existsSync(next)) {
  console.error('Run npm --prefix retail-lab ci first, or use npm run workshop for just the course.')
  process.exit(1)
}
if (withLab && production && !existsSync(join(lab, '.next', 'BUILD_ID'))) {
  console.error('Build the lab first with npm run build.')
  process.exit(1)
}

const server = createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
  const path = req.url.split('?')[0]
  const name = path === '/' ? 'index.html' : path.slice(1)
  if (!/^(assets\/)?[A-Za-z0-9_-]+\.[A-Za-z0-9]+$/.test(name)) return res.writeHead(404).end()
  readFile(join(workshop, name), (error, body) => {
    if (error) return res.writeHead(404).end()
    res.writeHead(200, {
      'Content-Type': types[extname(name)] || 'application/octet-stream',
      'Content-Length': body.length,
      'Cache-Control': 'no-store'
    })
    res.end(req.method === 'HEAD' ? undefined : body)
  })
})

let stopping = false
function stop(code = 0) {
  if (stopping) return
  stopping = true
  process.exitCode = code
  server.close()
  server.closeAllConnections()
  for (const child of children) child.kill('SIGTERM')
}
function start(args) {
  const child = spawn(process.execPath, args, { cwd: lab, stdio: 'inherit' })
  children.add(child)
  child.on('error', error => { console.error(error.message); stop(1) })
  child.on('exit', (code, signal) => {
    children.delete(child)
    if (!stopping) stop(signal === 'SIGINT' ? 0 : code ?? 1)
  })
}
process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())
server.on('error', error => { console.error(error.message); stop(1) })
server.listen(4100, host, () => {
  console.log('Workshop    http://127.0.0.1:4100')
  if (withLab) {
    console.log('Storefront  http://127.0.0.1:3000')
    start(['fixture.mjs'])
    start([next, production ? 'start' : 'dev', '-H', host, '-p', '3000'])
  }
})
