// Palet foto + tema -> token warna adegan (OKLCH). Larangan ungu: hue 255 sampai 335 tidak pernah dipakai.
// Kontras dihitung sungguhan (WCAG): teks >= 7:1, aksen >= 3.2:1 terhadap latar.
export type ThemeId = 'golden' | 'rose' | 'sea' | 'night'
export type Tone = { bg: string; accent: string; glow: string; ink: string; wash: string }
type Ok = { L: number; C: number; h: number }

export const THEMES: Record<ThemeId, { name: string; dark: boolean; L: number; C: number; inkL: number; hue: number; dot: string }> = {
  golden: { name: 'Golden Hour', dark: false, L: 0.955, C: 0.045, inkL: 0.24, hue: 75, dot: '#F2B35E' },
  rose: { name: 'Rose Linen', dark: false, L: 0.945, C: 0.05, inkL: 0.26, hue: 22, dot: '#EE8E86' },
  sea: { name: 'Sea Glass', dark: false, L: 0.95, C: 0.04, inkL: 0.26, hue: 195, dot: '#4FB3AE' },
  night: { name: 'Ember Night', dark: true, L: 0.21, C: 0.03, inkL: 0.94, hue: 55, dot: '#3A2A22' },
}

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
export function hexToOklch(hex: string): Ok {
  const n = parseInt(hex.slice(1), 16)
  const r = lin(((n >> 16) & 255) / 255), g = lin(((n >> 8) & 255) / 255), b = lin((n & 255) / 255)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { L, C: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 }
}
const isPurple = (h: number) => h >= 255 && h <= 335
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const css = (L: number, C: number, h: number) => `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${h.toFixed(1)})`
const lerpHue = (a: number, b: number, t: number) => (a + (((b - a + 540) % 360) - 180) * t + 360) % 360

// luminans relatif (WCAG) dari OKLCH
function lum(L: number, C: number, h: number) {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const r = clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, 0, 1)
  const g = clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, 0, 1)
  const bl = clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s, 0, 1)
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl
}
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
const FALLBACK = hexToOklch('#D9532B')

export function toTone(palette: string[], id: ThemeId): Tone {
  const th = THEMES[id], dir = th.dark ? 0.02 : -0.02
  const vivid = palette.map(hexToOklch).filter((c) => !isPurple(c.h) && c.C >= 0.05).sort((a, b) => b.C - a.C)
  const lead = vivid[0] ?? FALLBACK
  const second = vivid[1] ?? { ...lead, h: (lead.h + 30) % 360 }

  let bh = lerpHue(th.hue, lead.h, 0.5); if (isPurple(bh)) bh = th.hue
  const bgC = th.C * (0.65 + Math.min(lead.C / 0.2, 1) * 0.55), bgY = lum(th.L, bgC, bh)

  let iL = th.inkL; for (let i = 0; i < 30 && ratio(lum(iL, 0.035, bh), bgY) < 7; i++) iL = clamp(iL + (th.dark ? 0.02 : -0.02), 0, 1)
  let aL = clamp(lead.L, th.dark ? 0.68 : 0.54, th.dark ? 0.82 : 0.68), aC = clamp(lead.C, 0.13, 0.22)
  for (let i = 0; i < 20 && ratio(lum(aL, aC, lead.h), bgY) < 3.2; i++) aL = clamp(aL + dir, 0.3, 0.9)

  return {
    bg: css(th.L, bgC, bh),
    ink: css(iL, 0.035, bh),
    accent: css(aL, aC, lead.h),
    glow: css(th.dark ? 0.62 : 0.86, clamp(second.C, 0.09, 0.16), second.h),
    wash: css(th.dark ? 0.4 : 0.85, 0.1, lead.h),
  }
}
