'use client'
import { useEffect, useRef, useState } from 'react'

// Efek ketik saat kartu masuk layar. Teks lengkap tetap tersedia untuk pembaca layar.
export default function Typewriter({ text, speed = 16 }: { text: string; speed?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [n, setN] = useState(0)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setStarted(true); setN(text.length); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStarted(true); io.disconnect() } }, { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [text])

  useEffect(() => {
    if (!started || n >= text.length) return
    const t = setTimeout(() => setN((v) => Math.min(text.length, v + 2)), speed)
    return () => clearTimeout(t)
  }, [started, n, text, speed])

  const typing = started && n < text.length
  return (
    <span ref={ref} className="tw">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, n)}{typing && <i className="caret" />}</span>
    </span>
  )
}
