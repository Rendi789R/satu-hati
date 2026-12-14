'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import Lenis from 'lenis'
import { createFlowers, type Flowers } from '@/lib/flowers'
import { createMusic, type Music } from '@/lib/music'
import { content, type Photo } from '@/data/content'
import { toTone, THEMES, type ThemeId } from '@/lib/color'

const style = (o: Record<string, string | number>) => o as React.CSSProperties

function Words({ t, start = 0 }: { t: string; start?: number }) {
  return <>{t.split(' ').map((w, i) => <span className="w" key={i} style={style({ '--i': i + start })}><span>{w}&nbsp;</span></span>)}</>
}
function Img({ p, lazy = true }: { p: Photo; lazy?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={p.src} alt={p.alt} loading={lazy ? 'lazy' : 'eager'} style={{ objectPosition: `${p.focus.x * 100}% ${p.focus.y * 100}%`, transformOrigin: `${p.focus.x * 100}% ${p.focus.y * 100}%` }} />
}

export default function Film() {
  const [name, setName] = useState(content.recipient)
  const [theme, setTheme] = useState<ThemeId>('golden')
  const [active, setActive] = useState(0)
  const [sound, setSound] = useState(false)
  const musicRef = useRef<Music | null>(null)
  const lenisRef = useRef<Lenis | null>(null), canvasRef = useRef<HTMLCanvasElement>(null), flowersRef = useRef<Flowers | null>(null), prev = useRef(0)
  const chapters = content.chapters
  // indeks 0 = pembuka, 1..n = bab, n+1 = surat dan penutup
  const palettes = useMemo(() => [content.cover.palette, ...chapters.map((c) => c.photos[0].palette), chapters[chapters.length - 1].photos[0].palette], [chapters])

  useEffect(() => {
    try { const h = decodeURIComponent(location.hash.slice(1)); if (h) setName(h.slice(0, 24)) } catch {}
  }, [])

  useEffect(() => {
    const t = toTone(palettes[active], theme), s = document.documentElement.style
    document.documentElement.dataset.mode = THEMES[theme].dark ? 'night' : 'golden'
    s.setProperty('--tone-bg', t.bg); s.setProperty('--tone-accent', t.accent)
    s.setProperty('--tone-glow', t.glow); s.setProperty('--tone-ink', t.ink); s.setProperty('--tone-wash', t.wash)
  }, [active, theme, palettes])

  // Satu loop rAF: scroll halus (Lenis) + progress + parallax yang diperhalus (lerp)
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = reduce ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
    lenisRef.current = lenis
    const plx = Array.from(document.querySelectorAll<HTMLElement>('.plx')), cur = new Map<HTMLElement, number>()
    let raf = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      lenis?.raf(t)
      const vh = innerHeight, root = document.documentElement
      root.style.setProperty('--p', String(scrollY / Math.max(1, root.scrollHeight - vh)))
      if (reduce) return
      for (const el of plx) {
        const r = el.parentElement!.getBoundingClientRect()
        const target = -(r.top + r.height / 2 - vh / 2) * Number(el.dataset.speed || 0.06)
        const v = (cur.get(el) ?? target) + (target - (cur.get(el) ?? target)) * 0.12
        cur.set(el, v); el.style.setProperty('--py', `${v.toFixed(2)}px`)
      }
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); lenisRef.current = null }
  }, [])

  // Musik: dicoba otomatis; jika diblokir browser, mulai pada sentuhan pertama
  useEffect(() => {
    const m = createMusic(); musicRef.current = m
    m.onchange = () => setSound(m.playing())
    m.start()
    const unlock = () => { if (!m.playing()) m.start() }
    const ev = ['pointerup', 'touchend', 'keydown'] as const
    ev.forEach((e) => addEventListener(e, unlock))
    return () => { ev.forEach((e) => removeEventListener(e, unlock)); m.destroy(); musicRef.current = null }
  }, [])

  // Bunga: mekar di pembuka, di tiap pergantian bab, dan di penutup. Ketuk layar untuk menanam.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const f = createFlowers(canvasRef.current!); flowersRef.current = f
    const t = setTimeout(() => f.burst(palettes[0], 7, 'wide'), 700)
    const tap = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('button')) return
      f.plant(e.clientX, Math.min(e.clientY, innerHeight * 0.85), palettes[prev.current] ?? palettes[0], { life: 7000 })
    }
    addEventListener('click', tap)
    return () => { clearTimeout(t); removeEventListener('click', tap); f.destroy(); flowersRef.current = null }
  }, [palettes])
  useEffect(() => {
    if (active === prev.current) return
    prev.current = active
    const end = active === chapters.length + 1
    flowersRef.current?.burst(palettes[active], end ? 8 : 4, end ? 'wide' : 'side')
  }, [active, palettes, chapters.length])

  useEffect(() => {
    const a = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.tone)) }), { rootMargin: '-45% 0px -45% 0px' })
    const b = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); b.unobserve(e.target) } }), { threshold: 0.2 })
    document.querySelectorAll('[data-tone]').forEach((el) => a.observe(el))
    document.querySelectorAll('.rv').forEach((el) => b.observe(el))
    return () => { a.disconnect(); b.disconnect() }
  }, [])

  const first = content.cover
  const last = chapters.length + 1

  return (
    <main>
      <canvas ref={canvasRef} className="flowers" />
      <div className="bar" />
      <button className="sound" aria-pressed={sound} aria-label={sound ? 'Matikan musik' : 'Nyalakan musik'} onClick={() => { const m = musicRef.current; if (m) setSound(m.toggle()) }}>
        <span className={'eq' + (sound ? ' on' : '')} aria-hidden="true"><i /><i /><i /></span>
        <span className="label">{sound ? 'Musik' : 'Musik mati'}</span>
      </button>
      <div className="themes" role="group" aria-label="Tema warna">
        {(Object.keys(THEMES) as ThemeId[]).map((k) => (
          <button key={k} aria-label={THEMES[k].name} title={THEMES[k].name} aria-pressed={theme === k} style={style({ '--c': THEMES[k].dot })} onClick={() => setTheme(k)} />
        ))}
      </div>
      <nav className="ticks" aria-label="Navigasi momen">
        {chapters.map((c, i) => (
          <button key={c.id} aria-label={c.title} aria-current={active === i + 1} onClick={() => { const el = document.getElementById(c.id); if (el) lenisRef.current ? lenisRef.current.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView() }} />
        ))}
      </nav>

      <section className="title" data-tone={0}>
        <div className="bgph kb"><div className="plx" data-speed="0.05"><Img p={first} lazy={false} /></div></div>
        <div className="shade" />
        <div className="rv titlecopy">
          <p className="label fade">Momen yang kita lalui</p>
          <h1><Words t="Hai," /> <em><Words t={name + '.'} start={1} /></em></h1>
          <button className="go fade" onClick={() => { const el = document.getElementById(chapters[0].id); if (!el) return; if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.8 }); else el.scrollIntoView() }}>Mulai →</button>
          <p className="label fade credit">Dari {content.from} · dengan Cinta di dalam code nya</p>
        </div>
      </section>

      {chapters.map((c, i) => (
        <section key={c.id} id={c.id} className={'chapter' + (i % 2 ? ' alt' : '')} data-tone={i + 1}>
          <figure className="hero kb" style={style({ '--r': Math.min(1, Math.max(0.62, c.photos[0].ratio)) })}>
            <div className="plx" data-speed="0.06"><Img p={c.photos[0]} /></div>
            <div className="shade" />
            <p className="label slate">Momen {String(i + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}</p>
          </figure>
          <div className="copy rv">
            <span className="num fade" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <p className="label fade">{c.dateLabel}</p>
            <h2><Words t={c.title} /></h2>
            <div className="line" />
            <p className="story fade">{c.story}</p>
            <p className="label fade cap">{c.photos[0].caption}</p>
          </div>
          {c.photos.length > 1 && (
            <div className="diptych rv">
              {c.photos.slice(1, 3).map((p) => (
                <div key={p.id}><div className="ph kb"><Img p={p} /></div><p className="label cap">{p.caption}</p></div>
              ))}
            </div>
          )}
        </section>
      ))}

      <section className="letter" data-tone={last}>
        <div className="paper rv">
          <p className="label fade">Kata-kata dariku</p>
          {content.letter.map((p, i) => <p key={i} className="fade">{p}</p>)}
          <p className="sig fade">Dari aku, {content.from}</p>
        </div>
      </section>

      <section className="end rv" data-tone={last}>
        <h2><Words t={`Selamat ulang tahun, ${name}.`} /></h2>
        <p className="label fade">Terima kasih sudah tumbuh bareng aku</p>
      </section>
    </main>
  )
}
