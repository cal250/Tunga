import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { Gaju } from '../mascot'
import { Button } from '../motion'
import { feel } from './feel'
import type { Action, State } from './game'

const COLORS = ['var(--amber-500)', 'var(--white)', 'var(--blue-300)', 'var(--amber-700)']
/** Falling Imigongo-style diamonds and zigzags. Hidden when motion is reduced. */
export const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {Array.from({ length: 34 }, (_, i) => (
      <svg key={i} viewBox="0 0 20 20" style={{ left: `${(i * 37) % 101}%`, width: 10 + ((i * 7) % 10), animationDelay: `${((i * 53) % 90) / 100}s`, animationDuration: `${2.2 + ((i * 29) % 14) / 10}s`, '--drift': `${((i * 41) % 90) - 45}px`, '--turn': `${((i * 83) % 700) - 350}deg` } as CSSProperties}>
        {i % 3 ? <path d="M10 0l8 10-8 10L2 10Z" fill={COLORS[i % 4]} /> : <path d="M1 14l6-8 6 8 6-8" fill="none" stroke={COLORS[i % 4]} strokeWidth="4" />}
      </svg>
    ))}
  </div>
)

/** Congratulates the player for everything they have just achieved, in one card. */
export function CheerCard({ s, act, live = true }: { s: State; act: (a: Action) => void; live?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const open = s.cheers.length > 0
  useEffect(() => {
    if (!open || !live) return
    const before = document.activeElement as HTMLElement | null
    const t = setTimeout(() => { ref.current?.querySelector('button')?.focus({ preventScroll: true }); feel('win', s.prefs) }, 750)
    return () => { clearTimeout(t); before?.isConnected && before.focus({ preventScroll: true }) }
  }, [open])
  if (!open) return null
  const coins = s.cheers.reduce((t, c) => t + (c.coins ?? 0), 0)
  const close = () => act({ type: 'cheered' })
  return (
    <div className="cheer" role="dialog" aria-modal="true" aria-labelledby="cheer-title" ref={ref} onKeyDown={(e) => { if (e.key === 'Escape') close(); if (e.key === 'Tab') e.preventDefault() }}>
      {s.prefs.confetti && <Confetti />}
      <div className="cheer-card">
        <Gaju mood="cheer" className="cheer-shield" />
        <h1 id="cheer-title">Well done{s.name.trim() ? `, ${s.name.trim()}` : ''}!</h1>
        <ul>{s.cheers.map((c) => <li key={c.title}><b>{c.title}</b>{c.badge && <em>New badge</em>}<p>{c.text}</p></li>)}</ul>
        <Button onClick={close}>{coins ? `Collect ${coins} coins` : 'Keep going'}</Button>
      </div>
    </div>
  )
}
