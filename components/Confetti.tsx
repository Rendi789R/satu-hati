'use client'
import type { CSSProperties } from 'react'

const EMOJI = ['🎉', '💖', '✨', '🎈', '🌸', '💫', '💌', '💗']

export type Burst = { id: number; parts: { emoji: string; dx: number; dy: number; r: number; s: number; d: number; delay: number }[] }

export function makeBurst(id: number, count = 70): Burst {
  return {
    id,
    parts: Array.from({ length: count }, () => {
      const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 280
      return {
        emoji: EMOJI[Math.floor(Math.random() * EMOJI.length)],
        dx: Math.round(Math.cos(a) * v), dy: Math.round(Math.sin(a) * v - 160),
        r: Math.round(Math.random() * 720 - 360), s: Math.round(16 + Math.random() * 18),
        d: +(0.9 + Math.random() * 0.9).toFixed(2), delay: +(Math.random() * 0.12).toFixed(2),
      }
    }),
  }
}

export function Confetti({ burst }: { burst: Burst | null }) {
  if (!burst) return null
  return (
    <div className="confetti" aria-hidden="true">
      {burst.parts.map((p, i) => (
        <span key={`${burst.id}-${i}`} style={{
          '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--r': `${p.r}deg`, '--s': `${p.s}px`, '--d': `${p.d}s`, animationDelay: `${p.delay}s`,
        } as CSSProperties}>{p.emoji}</span>
      ))}
    </div>
  )
}
