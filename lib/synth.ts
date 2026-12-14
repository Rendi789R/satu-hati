// Musik latar buatan sendiri (Web Audio), 100 BPM, nuansa pop piano yang hangat dan ceria.
// 8 bar berulang: C G Am F | C G F G. Piano arpeggio + melodi yang ditulis sendiri + bass + pad + ketukan lembut
// (drum masuk setelah 2 bar). Tanpa file audio, jadi tanpa masalah hak cipta. Browser memblokir suara sebelum
// ada sentuhan, jadi musik mulai otomatis pada sentuhan pertama pengunjung.
export type Music = { start: () => void; toggle: () => boolean; playing: () => boolean; destroy: () => void; onchange?: () => void }

export function createSynth(): Music {
  const BPM = 100, eighth = 30 / BPM, bar = eighth * 8, hz = (m: number) => 440 * 2 ** ((m - 69) / 12), VOL = 0.5
  const CH: Record<string, { bass: number; arp: number[] }> = {
    C: { bass: 48, arp: [55, 60, 64, 67] }, G: { bass: 43, arp: [55, 59, 62, 67] },
    Am: { bass: 45, arp: [57, 60, 64, 69] }, F: { bass: 41, arp: [57, 60, 65, 69] },
  }
  const PROG = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'], ARP = [0, 1, 2, 3, 2, 3, 1, 2]
  // melodi: [bar, langkah (1/8), nada MIDI, panjang (1/8)]
  const MEL: number[][] = [
    [0, 0, 76, 3], [0, 3, 74, 1], [0, 4, 72, 2], [0, 6, 76, 2],
    [1, 0, 74, 3], [1, 3, 71, 1], [1, 4, 67, 2], [1, 6, 71, 2],
    [2, 0, 72, 3], [2, 3, 76, 1], [2, 4, 74, 2], [2, 6, 72, 2],
    [3, 0, 69, 3], [3, 3, 72, 1], [3, 4, 77, 4],
    [4, 0, 79, 3], [4, 3, 76, 1], [4, 4, 72, 2], [4, 6, 76, 2],
    [5, 0, 74, 2], [5, 2, 79, 2], [5, 4, 77, 2], [5, 6, 74, 2],
    [6, 0, 72, 2], [6, 2, 69, 2], [6, 4, 72, 2], [6, 6, 77, 2],
    [7, 0, 74, 3], [7, 3, 71, 1], [7, 4, 67, 2], [7, 6, 74, 2],
  ]
  const mel = new Map<number, number[]>(); MEL.forEach((m) => mel.set(m[0] * 8 + m[1], m))
  let ctx: AudioContext | null = null, master!: GainNode, dry!: GainNode, send!: GainNode, nbuf!: AudioBuffer
  let timer = 0, step = 0, next = 0, on = false, muted = false

  const init = () => {
    if (ctx) return ctx
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const c = (ctx = new AC())
    master = c.createGain(); master.gain.value = 0
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.2
    master.connect(comp); comp.connect(c.destination)
    dry = c.createGain(); dry.gain.value = 0.85; dry.connect(master)
    send = c.createGain(); send.gain.value = 0.35
    const conv = c.createConvolver(), len = Math.floor(c.sampleRate * 2.4), ir = c.createBuffer(2, len, c.sampleRate)
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6 }
    conv.buffer = ir; send.connect(conv); conv.connect(master)
    nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const nd = nbuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
    c.onstatechange = () => {
      if (c.state === 'running' && on && !muted) master.gain.setTargetAtTime(VOL, c.currentTime, 1.5)
      api.onchange?.()
    }
    return c
  }

  const noise = (t: number, dur: number, type: BiquadFilterType, freq: number, v: number, q = 1) => {
    const c = ctx!, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
    n.buffer = nbuf; f.type = type; f.frequency.value = freq; f.Q.value = q
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    n.connect(f); f.connect(g); g.connect(dry); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02)
  }
  // piano: 4 harmonik dengan peluruhan berbeda, filter yang menutup, dan ketukan palu
  const piano = (m: number, t: number, vel: number, dur: number) => {
    const c = ctx!, f = hz(m), out = c.createGain(), lp = c.createBiquadFilter()
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(Math.max(700, f * 2), t + dur * 0.7)
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(vel, t + 0.006); out.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    const parts: [number, number, number][] = [[1, 1, 0], [2, 0.38, -2], [3, 0.16, 3], [4, 0.07, 0]]
    for (const [k, a, d] of parts) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f * k; o.detune.value = d
      g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur / (k * 0.7 + 0.3))
      o.connect(g); g.connect(lp); o.start(t); o.stop(t + dur + 0.1)
    }
    lp.connect(out); out.connect(dry); out.connect(send)
    noise(t, 0.04, 'bandpass', Math.min(4000, f * 3), vel * 0.3)
  }
  const bass = (m: number, t: number, vel: number, dur: number) => {
    const c = ctx!, f = hz(m), g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    for (const [k, a] of [[1, 1], [2, 0.35]] as [number, number][]) {
      const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = f * k; og.gain.value = a
      o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 0.1)
    }
    lp.connect(g); g.connect(dry)
  }
  // pad senar hangat: dua gelombang gergaji yang sedikit berbeda nada, disaring lembut
  const pad = (notes: number[], t: number) => {
    const c = ctx!, lp = c.createBiquadFilter(), g = c.createGain(), end = t + bar + 0.6
    lp.type = 'lowpass'; lp.frequency.value = 900
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.02, t + 0.8); g.gain.linearRampToValueAtTime(0, end)
    for (const m of notes) for (const d of [-7, 7]) {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = d
      o.connect(lp); o.start(t); o.stop(end + 0.1)
    }
    lp.connect(g); g.connect(dry); g.connect(send)
  }
  const kick = (t: number, v: number) => {
    const c = ctx!, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.12)
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.35)
  }

  const schedule = (s: number, t: number) => {
    const gb = Math.floor(s / 8), b = gb % 8, i = s % 8, ch = CH[PROG[b]]
    const hu = () => 1 + (Math.random() - 0.5) * 0.2, tt = t + (i % 2 ? eighth * 0.05 : 0)
    piano(ch.arp[ARP[i]], tt, (i % 4 === 0 ? 0.17 : 0.12) * hu(), 2.2)
    if (i === 0) { bass(ch.bass, t, 0.22, bar * 0.9); pad(ch.arp.slice(0, 3), t) }
    const m = mel.get(b * 8 + i); if (m) piano(m[2], tt, 0.2, Math.min(3.2, m[3] * eighth * 1.6))
    if (gb >= 2) {
      if (i === 0 || i === 4) kick(t, i === 0 ? 0.34 : 0.26)
      if (i === 2 || i === 6) noise(t, 0.13, 'bandpass', 1900, 0.05, 0.9)
      if (i % 2 === 1) noise(tt, 0.05, 'highpass', 7000, 0.03)
    }
  }
  const tick = () => {
    if (!ctx || !on || ctx.state !== 'running') return
    if (!next) next = ctx.currentTime + 0.15
    while (next < ctx.currentTime + 0.5) { schedule(step++, next); next += eighth }
  }
  const vis = () => {
    if (!ctx) return
    if (document.hidden) ctx.suspend(); else if (on && !muted) ctx.resume().catch(() => {})
  }
  document.addEventListener('visibilitychange', vis)

  const api: Music = {
    start() {
      if (muted) return
      on = true
      const c = init(); c.resume().catch(() => {})
      if (!timer) timer = window.setInterval(tick, 120)
      if (c.state === 'running') master.gain.setTargetAtTime(VOL, c.currentTime, 1.5)
    },
    toggle() {
      if (api.playing()) {
        muted = true; on = false; master.gain.setTargetAtTime(0, ctx!.currentTime, 0.3)
        setTimeout(() => { if (muted) ctx?.suspend() }, 1200)
        return false
      }
      muted = false; api.start(); return true
    },
    playing: () => !!ctx && ctx.state === 'running' && on,
    destroy() { clearInterval(timer); document.removeEventListener('visibilitychange', vis); ctx?.close(); ctx = null },
  }
  return api
}
