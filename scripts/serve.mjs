import http from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist')
const index = process.argv.indexOf('--port')
const port = index === -1 ? 8090 : Number(process.argv[index + 1])
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Invalid port')
  process.exit(1)
}
if (!existsSync(path.join(root, 'index.html'))) {
  console.error('dist/index.html is missing. Run pnpm build first.')
  process.exit(1)
}
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
}
const server = http.createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405)
    res.end()
    return
  }
  let target
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    target = path.resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`)
  } catch {
    res.writeHead(400)
    res.end('Bad request')
    return
  }
  if (!target.startsWith(root + path.sep)) {
    res.writeHead(403)
    res.end('Forbidden')
    return
  }
  try {
    if (!statSync(target).isFile()) throw new Error()
  } catch {
    res.writeHead(404)
    res.end('Not found')
    return
  }
  res.writeHead(200, {
    'Content-Type': types[path.extname(target)] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  })
  if (req.method === 'HEAD') res.end()
  else
    createReadStream(target)
      .on('error', () => res.destroy())
      .pipe(res)
})
server.on('error', (e) => {
  console.error(`Unable to start: ${e.message}`)
  process.exit(1)
})
server.listen(port, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${port}`
  console.log(`IceLunaCat: ${url}\nPress Ctrl+C to stop.`)
  if (process.argv.includes('--open')) {
    const child =
      process.platform === 'win32'
        ? spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore' })
        : process.platform === 'darwin'
          ? spawn('open', [url], { stdio: 'ignore' })
          : spawn('xdg-open', [url], { stdio: 'ignore' })
    child.on('error', () => {})
    child.unref()
  }
})
