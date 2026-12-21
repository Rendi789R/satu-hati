// Menyajikan hasil static export (out/) di http://localhost:3000. Jalankan `npm run build` dulu.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve('out')
const port = Number(process.env.PORT) || 3000
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.txt': 'text/plain', '.woff2': 'font/woff2',
}

if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error('Folder out/ belum ada. Jalankan `npm run build` dulu.')
  process.exit(1)
}

http.createServer((req, res) => {
  let u
  try { u = decodeURIComponent(req.url.split('?')[0]) } catch { res.writeHead(400); res.end('Bad request'); return }
  let f = path.join(root, u === '/' ? 'index.html' : u)
  if (!f.startsWith(root + path.sep) && f !== path.join(root, 'index.html')) { res.writeHead(403); res.end('Forbidden'); return }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html')
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, '404.html')
  const code = f.endsWith('404.html') && !u.startsWith('/404') ? 404 : 200
  res.writeHead(code, { 'content-type': types[path.extname(f)] || 'application/octet-stream' })
  fs.createReadStream(f).pipe(res)
}).listen(port, '0.0.0.0', () => console.log(`Siap di http://localhost:${port}`))
