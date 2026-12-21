// Musik latar: memutar berkas lagu (public/music/track.m4a), berulang. Browser memblokir suara sebelum ada sentuhan,
// jadi musik mulai otomatis pada sentuhan pertama pengunjung.
export type Music = { start: () => void; toggle: () => boolean; playing: () => boolean; destroy: () => void; onchange?: () => void }

export function createMusic(): Music {
  const VOL = 0.8
  let a: HTMLAudioElement | null = null, url = '', on = false, muted = false, fade = 0

  const source = () => {
    const w = window as unknown as { __MUSIC__?: string }
    if (!w.__MUSIC__) return '/music/track.m4a'
    const bin = atob(w.__MUSIC__.split(',')[1]), u8 = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i)
    return (url = URL.createObjectURL(new Blob([u8], { type: 'audio/mp4' })))
  }
  const init = () => {
    if (a) return
    a = new Audio(); a.loop = true; a.preload = 'auto'; a.volume = 0; a.src = source()
    for (const e of ['play', 'pause']) a.addEventListener(e, () => api.onchange?.())
  }
  const ramp = (to: number, ms: number, done?: () => void) => {
    cancelAnimationFrame(fade)
    const from = a!.volume, t0 = performance.now()
    const f = (n: number) => {
      const k = Math.min(1, Math.max(0, (n - t0) / ms)); a!.volume = from + (to - from) * k
      if (k < 1) fade = requestAnimationFrame(f); else done?.()
    }
    fade = requestAnimationFrame(f)
  }
  const vis = () => {
    if (!a) return
    if (document.hidden) a.pause(); else if (on && !muted) a.play().catch(() => {})
  }
  document.addEventListener('visibilitychange', vis)

  const api: Music = {
    start() {
      if (muted) return
      on = true; init()
      a!.play().then(() => ramp(VOL, 2500)).catch(() => {})
    },
    toggle() {
      if (api.playing()) { muted = true; on = false; ramp(0, 500, () => a!.pause()); return false }
      muted = false; api.start(); return true
    },
    playing: () => !!a && !a.paused && on,
    destroy() {
      cancelAnimationFrame(fade); document.removeEventListener('visibilitychange', vis)
      a?.pause(); if (a) a.src = ''; if (url) URL.revokeObjectURL(url); a = null
    },
  }
  return api
}
