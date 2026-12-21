'use client'
import { useEffect, useRef, useState } from 'react'
import { content, type Photo } from '@/data/content'
import { createMusic, type Music } from '@/lib/music'
import Typewriter from './Typewriter'
import { Confetti, makeBurst, type Burst } from './Confetti'

const style = (o: Record<string, string | number>) => o as React.CSSProperties
const focusStyle = (p: Photo) => style({ objectPosition: `${p.focus.x * 100}% ${p.focus.y * 100}%` })
const STICKERS = ['💖', '✨', '🌸', '🎀', '⭐', '🦋', '🍓', '🌷', '💫', '💗', '🎈', '🌟']
const STORY_EMOJI = ['🌷', '🤝', '😆', '🍽️']
const FLOATERS = [
  { e: '💖', x: '7%', y: '13%', d: '0s', s: 26 },
  { e: '✨', x: '87%', y: '9%', d: '.8s', s: 24 },
  { e: '🎈', x: '12%', y: '74%', d: '1.4s', s: 28 },
  { e: '🌸', x: '89%', y: '68%', d: '.4s', s: 26 },
  { e: '💫', x: '80%', y: '42%', d: '1.8s', s: 22 },
  { e: '💗', x: '5%', y: '46%', d: '1.1s', s: 24 },
]

export default function Film() {
  const [name, setName] = useState(content.recipient)
  const [opened, setOpened] = useState(false)
  const [closing, setClosing] = useState(false)
  const [sound, setSound] = useState(false)
  const [burst, setBurst] = useState<Burst | null>(null)
  const [shot, setShot] = useState<Photo | null>(null)
  const [wishMade, setWishMade] = useState(false)
  const musicRef = useRef<Music | null>(null)
  const chapters = content.chapters
  const allPhotos = [content.cover, ...chapters.flatMap((c) => c.photos)]

  useEffect(() => {
    try { const h = decodeURIComponent(location.hash.slice(1)); if (h) setName(h.slice(0, 24)) } catch {}
  }, [])

  useEffect(() => {
    const m = createMusic(); musicRef.current = m
    m.onchange = () => setSound(m.playing())
    return () => { m.destroy(); musicRef.current = null }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('intro-lock', !opened)
    return () => document.documentElement.classList.remove('intro-lock')
  }, [opened])

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.12 })
    document.querySelectorAll('.rv').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!shot) return
    document.documentElement.classList.add('shot-open')
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setShot(null) }
    addEventListener('keydown', key)
    return () => { document.documentElement.classList.remove('shot-open'); removeEventListener('keydown', key) }
  }, [shot])

  const fire = (count = 70) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setBurst(makeBurst(Date.now(), count))
  }

  const begin = () => {
    if (closing) return
    setClosing(true)
    const m = musicRef.current
    if (m && !m.playing()) { m.start(); setSound(true) }
    fire(90)
    setTimeout(() => setOpened(true), 750)
  }

  return (
    <main>
      {!opened && (
        <div className={'intro' + (closing ? ' closing' : '')}>
          <div className="intro-inner">
            <div className="intro-title">
              <h1>{content.hero.line1}</h1>
              <h1>{content.hero.line2}</h1>
            </div>
            <p className="intro-sub">Siap-siap ya, ada kejutan kecil buat kamu. 💖</p>
            <div className="cake-wrap">
              <span className="floaty" style={style({ left: '2%', top: '12%', fontSize: 24, animationDelay: '.2s' })} aria-hidden="true">💕</span>
              <span className="floaty" style={style({ right: '0%', top: '22%', fontSize: 22, animationDelay: '.9s' })} aria-hidden="true">✨</span>
              <span className="floaty" style={style({ left: '4%', bottom: '12%', fontSize: 22, animationDelay: '1.4s' })} aria-hidden="true">🎈</span>
              <span className="floaty" style={style({ right: '4%', bottom: '8%', fontSize: 22, animationDelay: '.6s' })} aria-hidden="true">💫</span>
              <svg className="cake" viewBox="0 0 260 260" aria-hidden="true">
                <ellipse cx="130" cy="220" rx="106" ry="20" fill="#f9d5e8" opacity=".7" />
                <ellipse cx="130" cy="216" rx="90" ry="16" fill="#fff" opacity=".92" />
                <rect x="64" y="126" width="132" height="86" rx="18" fill="#fff7fb" />
                <rect x="64" y="126" width="132" height="26" rx="13" fill="#fbcfe8" />
                <path d="M70 150 C84 174 104 140 118 164 C132 188 150 148 164 168 C176 184 190 158 194 172 L196 150 L70 150 Z" fill="#f472b6" />
                <rect x="88" y="170" width="10" height="3" rx="2" fill="#c084fc" />
                <rect x="112" y="182" width="10" height="3" rx="2" fill="#22c55e" />
                <rect x="146" y="174" width="10" height="3" rx="2" fill="#f59e0b" />
                <rect x="168" y="188" width="10" height="3" rx="2" fill="#38bdf8" />
                <rect x="122" y="78" width="16" height="50" rx="6" fill="#f472b6" />
                <path d="M130 78 V128" stroke="#fff" strokeWidth="3" opacity=".6" />
                <circle className="flame-glow" cx="130" cy="58" r="22" fill="#fbbf24" opacity=".18" />
                <path className="flame" d="M130 44 C119 56 124 70 130 74 C136 70 141 56 130 44 Z" fill="#fbbf24" />
                <path className="flame flame-in" d="M130 52 C124 59 126 68 130 70 C134 68 136 59 130 52 Z" fill="#f97316" />
              </svg>
            </div>
            <button className="btn-main intro-btn" onClick={begin} disabled={closing}>{closing ? 'Merayakan...' : 'Mulai'}</button>
            <p className="intro-hint">Klik tombol untuk memulai</p>
          </div>
        </div>
      )}

      <Confetti burst={burst} />

      <button className="sound" aria-pressed={sound} aria-label={sound ? 'Matikan musik' : 'Nyalakan musik'} title={sound ? 'Matikan musik' : 'Nyalakan musik'} onClick={() => { const m = musicRef.current; if (m) setSound(m.toggle()) }}>
        <span aria-hidden="true">{sound ? '🔊' : '🔇'}</span>
      </button>

      <header className="hero" id="atas">
        {FLOATERS.map((f, i) => (
          <span key={i} className="floaty" style={style({ left: f.x, top: f.y, fontSize: f.s, animationDelay: f.d })} aria-hidden="true">{f.e}</span>
        ))}
        <div className="hero-inner rv in">
          <p className="pill">{content.hero.pill}</p>
          <h1 className="hero-title"><span>{content.hero.line1}</span><span>{content.hero.line2}</span></h1>
          <div className="hero-bar" />
          <p className="hero-emoji" aria-hidden="true">🎉 💖 🎉</p>
          <p className="hero-name hand">untuk {name} 💌</p>
          <p className="hero-desc">{content.hero.sub}</p>
          <nav className="nav-cards" aria-label="Navigasi cepat">
            {content.nav.map((n) => (
              <a key={n.href} href={n.href} className="nav-card">
                <span className="nav-emoji" aria-hidden="true">{n.emoji}</span>
                <span>{n.label}</span>
              </a>
            ))}
          </nav>
          <p className="scroll-hint">{content.hero.scroll} <span aria-hidden="true">↓</span></p>
        </div>
      </header>

      <section id="pesan" className="section">
        <div className="wrap narrow">
          <div className="sec-head rv">
            <p className="pill">{content.message.label}</p>
            <h2>{content.message.title}</h2>
            <div className="bar" />
            <p className="sec-sub">{content.message.subtitle}</p>
          </div>
          <div className="msg-list">
            {content.message.cards.map((c, i) => (
              <article className="msg-card rv" key={i}>
                <div className="msg-head">
                  <span className="badge" aria-hidden="true">{c.emoji}</span>
                  <h3>{c.title}</h3>
                </div>
                <p className="msg-text"><Typewriter text={c.text} /></p>
              </article>
            ))}
          </div>
          <blockquote className="quote rv">“{content.message.quote}”</blockquote>
          <div className="center rv"><a className="btn-main small" href="#galeri">{content.message.cta}</a></div>
        </div>
      </section>

      <section id="galeri" className="section">
        <div className="wrap">
          <div className="sec-head rv">
            <p className="pill">{content.gallery.pill}</p>
            <h2>{content.gallery.title}</h2>
            <div className="bar" />
            <p className="sec-sub">{content.gallery.sub}</p>
            <p className="hand-note">{content.gallery.hint} 💕</p>
          </div>
          <div className="scrapbook">
            {allPhotos.map((p, i) => (
              <div key={p.id} className="cell rv" style={style({ '--i': i })}>
                <button className="polaroid" onClick={() => setShot(p)} aria-label={`Buka foto: ${p.caption}`}>
                  <span className="tape" aria-hidden="true" />
                  <span className="sticker" aria-hidden="true">{STICKERS[i % STICKERS.length]}</span>
                  <span className="ph-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt={p.alt} loading="lazy" style={focusStyle(p)} />
                  </span>
                  <span className="ph-cap hand">{p.caption}</span>
                  <span className="ph-meta">• memory #{String(i + 1).padStart(2, '0')} •</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="cerita" className="section">
        <div className="wrap">
          <div className="sec-head rv">
            <p className="pill">{content.story.pill}</p>
            <h2>{content.story.title}</h2>
            <div className="bar" />
            <p className="sec-sub">{content.story.sub}</p>
          </div>
          <div className="timeline">
            {chapters.map((c, i) => (
              <article key={c.id} className="story-item rv">
                <div className="story-side">
                  <button className="polaroid story-photo" onClick={() => setShot(c.photos[0])} aria-label={`Buka foto: ${c.photos[0].caption}`}>
                    <span className="tape" aria-hidden="true" />
                    <span className="ph-frame">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.photos[0].src} alt={c.photos[0].alt} loading="lazy" style={focusStyle(c.photos[0])} />
                    </span>
                    <span className="ph-cap hand">{c.photos[0].caption}</span>
                  </button>
                </div>
                <div className="story-card">
                  <span className="badge story-badge" aria-hidden="true">{STORY_EMOJI[i % STORY_EMOJI.length]}</span>
                  <p className="label">Momen {String(i + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}</p>
                  <h3>{c.title}</h3>
                  <div className="story-line" />
                  <p className="story-text">{c.story}</p>
                  {c.photos.length > 1 && (
                    <div className="story-thumbs">
                      {c.photos.slice(1).map((p) => (
                        <button key={p.id} className="thumb" onClick={() => setShot(p)} aria-label={`Buka foto: ${p.caption}`} title={p.caption}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.src} alt={p.alt} loading="lazy" style={focusStyle(p)} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="harapan" className="section">
        <div className="wrap narrow">
          <div className="sec-head rv">
            <p className="pill">{content.wish.pill}</p>
            <h2>{content.wish.title}</h2>
            <div className="bar" />
            <p className="sec-sub">{content.wish.sub}</p>
          </div>
          <div className="wish-intro rv"><p>{content.wish.intro}</p></div>
          <div className="wish-make rv">
            <div className="wish-make-head">
              <span className="badge" aria-hidden="true">🎂</span>
              <h3>{content.wish.makeTitle}</h3>
              <span className="label">wish mode</span>
            </div>
            <p>{content.wish.makeText}</p>
            {wishMade
              ? <p className="wish-done" role="status">{content.wish.made}</p>
              : <button className="btn-main small" onClick={() => { setWishMade(true); fire(90) }}>{content.wish.makeButton}</button>}
            <p className="wish-support"><span className="dot" aria-hidden="true" />{content.wish.support}</p>
          </div>
          <div className="wish-grid">
            {content.wish.cards.map((w, i) => (
              <article key={i} className="wish-card rv" style={style({ '--i': i })}>
                <span className="badge" aria-hidden="true">{w.emoji}</span>
                <p className="label">Wish #{i + 1}</p>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
                <div className="wish-line" />
                <p className="wish-foot">{content.wish.footer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="closing">
        <div className="closing-card rv">
          <p className="label">{content.closing.label}</p>
          <h2>{content.closing.title}</h2>
          <p className="closing-text">{content.closing.text}</p>
          <div className="closing-hearts" aria-hidden="true"><span>—</span><span>💖</span><span>—</span></div>
          <p className="closing-sign">{content.closing.sign}</p>
          <p className="closing-name hand">{content.from}</p>
          <p className="closing-big">{content.closing.big}<br /><em>{name} 💖</em></p>
          <div className="closing-emoji" aria-hidden="true">✨ 🌸 💖 🎀 🎂</div>
          <button className="back" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>{content.closing.back}</button>
        </div>
        <p className="closing-footer">{content.closing.footer}</p>
      </section>

      {shot && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={shot.caption} onClick={() => setShot(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shot.src} alt={shot.alt} />
            <figcaption className="hand">{shot.caption}</figcaption>
          </figure>
          <button className="close" aria-label="Tutup foto" autoFocus onClick={() => setShot(null)}>×</button>
        </div>
      )}
    </main>
  )
}
