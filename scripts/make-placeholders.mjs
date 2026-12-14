// Membuat 6 foto placeholder (SVG) + data/palettes.json. Ganti dengan fotomu lalu isi palet-nya.
import fs from 'node:fs'
const palettes = [
  ['#F2A65A', '#E4572E', '#FBE3C0', '#2F6F73', '#1E2A2B'],
  ['#1F7F83', '#7CC6C4', '#F3E3C6', '#E8A25C', '#16302F'],
  ['#4E8B5B', '#B9D68A', '#F6E7B4', '#E0703C', '#23372A'],
  ['#E8696F', '#F6B38A', '#FCE5C8', '#A8452F', '#2A1B18'],
  ['#EFA62F', '#F3D9A4', '#C9672F', '#6C8E7B', '#2B2218'],
  ['#2D8FA3', '#F2C078', '#FBEBD0', '#D9532B', '#1B2B33'],
]
fs.mkdirSync('public/photos', { recursive: true })
fs.writeFileSync('data/palettes.json', JSON.stringify(palettes, null, 2))
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647)
palettes.forEach((p, i) => {
  const land = i % 2 === 1
  const W = land ? 1600 : 1200, H = land ? 1000 : 1500, r = rnd(i + 7)
  const hy = H * (0.5 + r() * 0.12)
  const hill = (y, amp, col, op) => {
    let d = `M0,${H} L0,${y}`
    const f1 = 2 + r() * 2, f2 = 5 + r() * 3, ph = r() * 6
    for (let x = 0; x <= W; x += 20) d += ` L${x},${(y + Math.sin(x / W * f1 * 3.14 + ph) * amp + Math.sin(x / W * f2 * 3.14) * amp * 0.3).toFixed(1)}`
    return `<path d="${d} L${W},${H} Z" fill="${col}" opacity="${op}"/>`
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[2]}"/><stop offset=".75" stop-color="${p[1]}"/></linearGradient>
<radialGradient id="g"><stop offset="0" stop-color="${p[0]}" stop-opacity=".9"/><stop offset="1" stop-color="${p[0]}" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#s)"/>
<circle cx="${W * (0.3 + r() * 0.4)}" cy="${hy - H * 0.16}" r="${W * 0.34}" fill="url(#g)"/>
<circle cx="${W * 0.5}" cy="${hy - H * 0.14}" r="${W * 0.07}" fill="${p[0]}"/>
${hill(hy, H * 0.03, p[3], 0.85)}${hill(hy + H * 0.12, H * 0.05, p[4], 0.8)}${hill(hy + H * 0.26, H * 0.04, p[4], 1)}
<text x="${W * 0.06}" y="${H * 0.95}" font-family="ui-monospace,monospace" font-size="${W * 0.022}" letter-spacing="3" fill="#fff" fill-opacity=".7">FOTO ${String(i + 1).padStart(2, '0')} · GANTI DENGAN FOTOMU</text></svg>`
  fs.writeFileSync(`public/photos/photo-${i + 1}.svg`, svg)
})
