import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { dayKey } from './game'
import type { Action, Screen, State } from './game'
import { QUESTS, tallyToday } from './path'

type Tab = { label: string; screens: Screen[]; level: 1 | 2 | 3; icon: string }
const TABS: Tab[] = [
  { label: 'Hills', screens: ['home'], level: 1, icon: 'M2.500 19.500C4.500 12.500 9.500 8.500 13 15c2-4 6.500-3.500 8.500 4.500ZM17 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z' },
  { label: 'Learn', screens: ['learn'], level: 1, icon: 'M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.500 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500ZM12 6.500V20' },
  { label: 'Assets', screens: ['invest', 'portfolio'], level: 2, icon: 'M4 20V10.500L12 4l8 6.500V20ZM9.500 20v-6h5v6' },
  { label: 'Ranking', screens: ['leaderboard'], level: 3, icon: 'M3.500 20v-7H9v7ZM9 20V4.500h6V20ZM15 20v-10h5.500v10Z' },
  { label: 'Rewards', screens: ['badges'], level: 1, icon: 'M12 2.500C17 6 19 9 19 12s-2 6-7 9.500C7 18 5 15 5 12s2-6 7-9.500ZM12 8l3 4-3 4-3-4Z' },
]
/** Which tab a screen belongs to, or -1 when the screen has no bottom bar. */
export const tabOf = (screen: Screen) => TABS.findIndex((t) => t.screens.includes(screen))

/** The bottom bar. Its top edge rises into a hill under the current tab, and the hill travels when the tab changes. */
export function Dock({ s, act, hidden = false }: { s: State; act: (a: Action) => void; hidden?: boolean }) {
  const here = tabOf(s.screen)
  // While hidden, stay where it was, so the bar doesn't jump as it slides away
  const last = useRef(Math.max(0, here))
  if (here >= 0) last.current = here
  const at = last.current

  const [told, setTold] = useState<{ i: number; n: number } | null>(null)
  useEffect(() => { if (!told) return; const t = setTimeout(() => setTold(null), 2600); return () => clearTimeout(t) }, [told])
  useEffect(() => setTold(null), [s.screen, s.level])
  // Tabs that open while the player is watching get a small celebration
  const [level] = useState(s.level)

  const tally = tallyToday(s.tally, dayKey())
  const ready = QUESTS.filter((q) => tally[q.of] >= q.need && !tally.claimed.includes(q.id)).length

  const press = (t: Tab, i: number) => {
    if (s.prefs.vibrate) navigator.vibrate?.(8)
    if (t.level > s.level) { setTold({ i, n: (told?.n ?? 0) + 1 }); return }
    if (i !== here) act({ type: 'go', screen: t.label === 'Assets' && s.assets.length ? 'portfolio' : t.screens[0] })
  }
  return (
    <nav className={`tabbar ${hidden ? 'is-away' : ''}`} aria-label="Main" inert={hidden} style={{ '--at': at } as CSSProperties}>
      <span className="rider" aria-hidden="true">
        <svg viewBox="0 0 150 34"><path d="M0 34C34 34 38 2 75 2s41 32 75 32Z" fill="#fff" /><path d="M0 33C34 33 38 1 75 1s41 32 75 32" fill="none" stroke="#dfe5ef" strokeWidth="2" /></svg>
        <i key={at} />
      </span>
      {TABS.map((t, i) => {
        const locked = t.level > s.level
        const count = t.label === 'Rewards' ? ready : 0
        return (
          <button key={t.label} className={`${locked ? 'is-locked' : t.level > level ? 'is-new' : ''} ${told?.i === i ? 'is-told' : ''}`} aria-disabled={locked || undefined} aria-current={i === here ? 'page' : undefined} onClick={() => press(t, i)}>
            <span className="tab-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
              {locked && <svg className="tab-lock" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5.500a3 3 0 0 1 6 0V7" fill="none" stroke="currentColor" strokeWidth="1.800" /><rect x="3" y="7" width="10" height="7" rx="2" fill="currentColor" /></svg>}
              {count > 0 && <em key={count} aria-hidden="true">{count}</em>}
            </span>
            {t.label}
            {locked && <span className="sr-only"> (opens at Level {t.level})</span>}
            {count > 0 && <span className="sr-only"> ({count} ready to collect)</span>}
          </button>
        )
      })}
      <p className="tab-note" role="status" style={{ '--note': told?.i ?? 2 } as CSSProperties}>{told && <span key={told.n}>{TABS[told.i].level === 2 ? 'Opens after your first goal' : 'Opens after Level 2'}</span>}</p>
    </nav>
  )
}
