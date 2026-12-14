// Bunga canvas: tumbuh dari bawah, mekar, lalu memudar. Warna diambil dari palet foto aktif (tanpa ungu).
import { hexToOklch } from './color'

type Sp = { c: HTMLCanvasElement; w: number; h: number; pad: number; hh: number }
type Ring = { n: number; off: number; s: Sp }
type F = {
  x0: number; x: number; y: number; bend: number; r: number; rings: Ring[]; ctr: Sp | null
  leaves: { u: number; side: number; sc: number }[]
  born: number; grow: number; bloom: number; life: number; rot: number; ph: number
}
export type PlantOpts = { life?: number; delay?: number; scale?: number }
export type Flowers = {
  plant: (x: number, y: number, palette: string[], o?: PlantOpts) => void
  burst: (palette: string[], n: number, zone: 'wide' | 'side') => void
  destroy: () => void
}

const rnd = Math.random
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const easeOut = (x: number) => 1 - (1 - x) ** 3
const back = (x: number) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2 }
const mix = (a: string, b: string, t: number) => {
  const f = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const A = f(a), B = f(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')
}
const pickColor = (palette: string[]) => {
  const vivid = palette.filter((h) => { const o = hexToOklch(h); return o.C >= 0.06 && !(o.h >= 255 && o.h <= 335) })
  const pool = vivid.length ? vivid : ['#D9532B', '#EFA62F', '#E8696F']
  return pool[Math.floor(rnd() * pool.length)]
}

export function createFlowers(cv: HTMLCanvasElement): Flowers {
  const ctx = cv.getContext('2d')!
  const dpr = Math.min(window.devicePixelRatio || 1, 2), K = Math.max(dpr, 2), FADE = 1800
  let W = 0, H = 0, raf = 0, dirty = false
  const list: F[] = []
  const resize = () => { W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
  resize(); addEventListener('resize', resize)

  const path = (g: CanvasRenderingContext2D, L: number, Wd: number, rose: boolean) => {
    g.beginPath(); g.moveTo(0, 0)
    if (rose) { g.bezierCurveTo(L * .05, -Wd * 1.05, L * .95, -Wd * 1.25, L, -Wd * .1); g.quadraticCurveTo(L * 1.02, 0, L, Wd * .1); g.bezierCurveTo(L * .95, Wd * 1.25, L * .05, Wd * 1.05, 0, 0) }
    else { g.bezierCurveTo(L * .2, -Wd, L * .8, -Wd * 1.15, L, -Wd * .3); g.quadraticCurveTo(L * .93, 0, L, Wd * .3); g.bezierCurveTo(L * .8, Wd * 1.15, L * .2, Wd, 0, 0) }
    g.closePath()
  }
  const sprite = (L: number, Wd: number, pal: string[], rose: boolean): Sp => {
    const pad = 8, w = L + pad * 2, h = Wd * 2.6 + pad * 2, c = document.createElement('canvas')
    c.width = Math.ceil(w * K); c.height = Math.ceil(h * K)
    const g = c.getContext('2d')!; g.scale(K, K); g.translate(pad, h / 2)
    const gr = g.createLinearGradient(0, 0, L, 0)
    gr.addColorStop(0, pal[0]); gr.addColorStop(rose ? .55 : .4, pal[1]); gr.addColorStop(1, pal[2])
    g.shadowColor = 'rgba(20,0,10,.4)'; g.shadowBlur = 4 * K; g.shadowOffsetY = 1.5 * K
    path(g, L, Wd, rose); g.fillStyle = gr; g.fill(); g.shadowColor = 'transparent'
    g.save(); path(g, L, Wd, rose); g.clip()
    g.strokeStyle = 'rgba(60,10,30,.22)'; g.lineWidth = .6
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(L * .04, 0); g.quadraticCurveTo(L * .5, i * Wd * .26, L * .95, i * Wd * .3); g.stroke() }
    const hl = g.createLinearGradient(0, -Wd, 0, Wd); hl.addColorStop(0, 'rgba(255,255,255,.3)'); hl.addColorStop(.5, 'rgba(255,255,255,0)'); hl.addColorStop(1, 'rgba(0,0,0,.16)')
    g.fillStyle = hl; g.fillRect(0, -Wd * 1.5, L, Wd * 3); g.restore()
    path(g, L, Wd, rose); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = .7; g.stroke()
    return { c, w: c.width / K, h: c.height / K, pad, hh: h / 2 }
  }
  const centerSprite = (R: number): Sp => {
    const d = R * 2 + 6, c = document.createElement('canvas'); c.width = Math.ceil(d * K); c.height = Math.ceil(d * K)
    const g = c.getContext('2d')!; g.scale(K, K); g.translate(d / 2, d / 2)
    const gr = g.createRadialGradient(-R * .2, -R * .2, 0, 0, 0, R); gr.addColorStop(0, '#fff1a8'); gr.addColorStop(.6, '#f5b82e'); gr.addColorStop(1, '#a8620f')
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 3 * K; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 6.283); g.fill(); g.shadowColor = 'transparent'
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * R * .92; g.fillStyle = i % 3 ? 'rgba(120,60,10,.55)' : 'rgba(255,240,170,.8)'; g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, R * .07, 0, 6.283); g.fill() }
    return { c, w: d, h: d, pad: d / 2, hh: d / 2 }
  }
  const leaf = (() => {
    const L = 40, Wd = 12, pad = 6, c = document.createElement('canvas'); c.width = Math.ceil((L + pad * 2) * K); c.height = Math.ceil((Wd * 2 + pad * 2) * K)
    const g = c.getContext('2d')!; g.scale(K, K); g.translate(pad, Wd + pad)
    const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, '#1b5a3e'); gr.addColorStop(.6, '#3a9a68'); gr.addColorStop(1, '#7fd3a0')
    g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 3 * K
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .2, -Wd * 1.1, L * .7, -Wd * 1.1, L, 0); g.bezierCurveTo(L * .7, Wd * .9, L * .2, Wd * .9, 0, 0); g.fillStyle = gr; g.fill(); g.shadowColor = 'transparent'
    g.strokeStyle = 'rgba(220,255,230,.45)'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, -1, L * .95, 0); g.stroke()
    return { c, w: c.width / K, h: c.height / K, pad, hh: Wd + pad } as Sp
  })()
  const put = (s: Sp) => ctx.drawImage(s.c, -s.pad, -s.hh, s.w, s.h)

  const plant: Flowers['plant'] = (x, y, palette, o = {}) => {
    const c = pickColor(palette), pal = [mix(c, '#1a0a08', .38), c, mix(c, '#ffffff', .55)]
    const r = (27 + rnd() * 16) * (o.scale ?? (W < 600 ? .95 : 1.2)), rose = rnd() < .5
    const rings: Ring[] = rose
      ? [[6, 1, .48], [5, .82, .42], [4, .62, .38], [3, .42, .34]].map((q, i) => ({ n: q[0], off: i * .55 + rnd() * .3, s: sprite(r * q[1], r * q[1] * q[2], pal, true) }))
      : [{ n: 8, off: 0, s: sprite(r, r * .34, pal, false) }, { n: 8, off: Math.PI / 8, s: sprite(r * .78, r * .3, pal, false) }]
    list.push({
      x0: x + (rnd() - .5) * 60, x, y, bend: (rnd() - .5) * 110, r, rings, ctr: rose ? null : centerSprite(r * .2),
      leaves: [[.3, 1], [.5, -1], [.7, 1]].map((l) => ({ u: l[0], side: l[1], sc: .8 + rnd() * .4 })),
      born: performance.now() + (o.delay ?? 0), grow: 1700 + rnd() * 700, bloom: 2000, life: o.life ?? 8000, rot: rnd() * 6.28, ph: rnd() * 6.28,
    })
    if (list.length > 40) list.shift()
  }

  const draw = (f: F, now: number) => {
    const t = now - f.born; if (t < 0) return
    ctx.globalAlpha = 1 - clamp((t - f.life) / FADE)
    const g = easeOut(clamp(t / f.grow)), sw = (Math.sin(now * .0011 + f.ph) * 5 + Math.sin(now * .0023 + f.ph) * 1.5) * g
    const sx = f.x0, sy = H + 8, ex = f.x + sw, ey = f.y, cx = (sx + ex) / 2 + f.bend, cy = (sy + ey) / 2
    const pt = (u: number) => { const a = (1 - u) ** 2, b = 2 * (1 - u) * u, d = u * u; return [a * sx + b * cx + d * ex, a * sy + b * cy + d * ey] }
    const gr = ctx.createLinearGradient(sx, sy, ex, ey); gr.addColorStop(0, '#1b5a3e'); gr.addColorStop(1, '#5cc48c')
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? 'rgba(210,255,225,.35)' : gr; ctx.lineWidth = pass ? 1 : 4.4; ctx.beginPath()
      for (let i = 0; i <= 28; i++) { const q = pt(g * i / 28), o = pass ? -1.3 : 0; if (i) ctx.lineTo(q[0] + o, q[1]); else ctx.moveTo(q[0] + o, q[1]) }
      ctx.stroke()
    }
    for (const l of f.leaves) {
      if (g < l.u) continue
      const s = easeOut(clamp((g - l.u) / .3)), q = pt(l.u), q2 = pt(l.u + .01)
      const ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]) + l.side * .85 + Math.sin(now * .0015 + f.ph) * .06
      ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(ang); ctx.scale(s * l.sc, s * l.sc * l.side); put(leaf); ctx.restore()
    }
    const tip = pt(g), b = clamp((t - f.grow * .8) / f.bloom)
    if (b <= 0) { if (g > .9) { ctx.fillStyle = '#3f9f6e'; ctx.beginPath(); ctx.ellipse(tip[0], tip[1], 5, 7, 0, 0, 6.283); ctx.fill() } ctx.globalAlpha = 1; return }
    ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(f.rot + sw * .01 + now * .00003); ctx.scale(1, .93)
    f.rings.forEach((rg, i) => {
      const ki = Math.max(0, back(clamp(b * (f.ctr ? 1.25 : 1.4) - i * .17)))
      for (let j = 0; j < rg.n; j++) { ctx.save(); ctx.rotate(rg.off + j / rg.n * 6.283); ctx.scale(ki, .5 + .5 * Math.min(ki, 1.1)); put(rg.s); ctx.restore() }
    })
    if (f.ctr) { const kc = Math.max(0, back(clamp(b * 1.3))); ctx.scale(kc, kc); put(f.ctr) }
    else { ctx.fillStyle = 'rgba(60,0,20,.3)'; ctx.beginPath(); ctx.arc(0, 0, f.r * .1 * b, 0, 6.283); ctx.fill() }
    ctx.restore(); ctx.globalAlpha = 1
  }

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (!list.length) { if (dirty) { ctx.clearRect(0, 0, W, H); dirty = false } return }
    dirty = true; ctx.clearRect(0, 0, W, H)
    for (let i = list.length - 1; i >= 0; i--) {
      if (now - list[i].born > list[i].life + FADE) { list.splice(i, 1); continue }
      draw(list[i], now)
    }
  }
  raf = requestAnimationFrame(frame)

  return {
    plant,
    burst: (palette, n, zone) => {
      for (let i = 0; i < n; i++) {
        let x: number, y: number
        if (zone === 'wide') { x = (i + .5) / n * W + (rnd() - .5) * 30; y = H * (.3 + rnd() * .28) }
        else { x = i % 2 === 0 ? W * (.03 + rnd() * .17) : W * (.8 + rnd() * .17); y = H * (.5 + rnd() * .28) }
        plant(x, y, palette, { delay: i * 260, life: zone === 'wide' ? 10000 : 8000 })
      }
    },
    destroy: () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); list.length = 0; ctx.clearRect(0, 0, W, H) },
  }
}
