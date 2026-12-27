import { useEffect, useRef, useState } from 'react'
import { Shield } from '../art'
import { Gaju } from '../mascot'
import { feel } from './feel'
import { dayKey, streakNow } from './game'
import type { Action, State } from './game'
import { QUESTS, UNITS, isOpen, nextNode, tallyToday } from './path'
import type { PathNode } from './path'

/** A woven basket, the reward along the path. */
export const RewardBasket = ({ open }: { open?: boolean }) => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M12 30h40c0 14-4 24-8 28H20c-4-4-8-14-8-28Z" fill="#e9c983" /><path d="M13 38l5-5 5 5 5-5 5 5 5-5 5 5 4-5 4 5" fill="none" stroke="#034ea2" strokeWidth="3" /><path d="M16 48l4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4" fill="none" stroke="#c4532d" strokeWidth="3" />
    <g className={open ? 'lid-open' : ''}><path d="M9 30C14 18 26 9 32 7c6 2 18 11 23 23Z" fill="#d9b160" /><path d="M20 23l4-4 4 4 4-4 4 4 4-4 4 4" fill="none" stroke="#0a2549" strokeWidth="3" /><circle cx="32" cy="7" r="3.500" fill="#a87a2c" /></g>
  </svg>
)
const ICON = {
  lesson: 'M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500L12 16.300 7 19l1.100-5.500L4 9.700 9.600 9Z',
  run: 'M14 5.500a1.600 1.600 0 1 0 0-.1M6 12l3.500-3.500 4 1.500-2.500 4 3 2.500-1 4.500M11 14l-2 3.500H5.500M13.500 10l2 2.500H19',
  done: 'M5.500 12.500l4.200 4.200L18.500 8',
  lock: 'M7 11h10v8H7zM9 11V8.500a3 3 0 0 1 6 0V11',
}
// How far each place sits from the middle, so the path winds
const WIND = [0, 46, 68, 30, -30, -62]

function Place({ node, s, act, color, lip, x, now }: { node: PathNode; s: State; act: (a: Action) => void; color: string; lip: string; x: number; now: boolean }) {
  const stars = s.done[node.id] ?? 0
  const open = isOpen(node.id, s.done, s.level)
  const chest = node.kind === 'chest'
  const label = `${node.title}${chest ? (stars ? ', opened' : open ? ', ready to open' : ', locked') : stars ? `, finished with ${stars} of 3 stars` : open ? ', open' : ', locked'}`
  return (
    <li className={`spot ${now ? 'is-now' : ''}`} style={{ '--x': `${x}px` } as React.CSSProperties} data-node={node.id}>
      {now && <span className="start">{chest ? 'Open' : 'Start'}</span>}
      <button className={`node is-${node.kind} ${stars ? 'is-done' : open ? 'is-open' : 'is-locked'}`} style={open ? { '--c': color, '--lip': lip } as React.CSSProperties : undefined} aria-label={label} disabled={!open || (chest && !!stars)} onClick={() => { if (chest) feel('win', s.prefs); act({ type: 'openNode', id: node.id }) }}>
        {chest ? <RewardBasket open={!!stars} /> : <svg viewBox="0 0 24 24" aria-hidden="true" className={node.kind === 'lesson' && !stars && open ? 'is-solid' : ''}><path d={ICON[!open ? 'lock' : stars ? 'done' : node.kind === 'run' ? 'run' : 'lesson']} /></svg>}
      </button>
      {!chest && stars > 0 && <span className="stars" aria-hidden="true">{[1, 2, 3].map((n) => <svg key={n} viewBox="0 0 24 24" className={stars >= n ? 'is-on' : ''}><path d={ICON.lesson} /></svg>)}</span>}
      <b>{node.title}</b>
    </li>
  )
}

/** The path: where to go next is always the brightest thing on the screen. */
export function LearnPath({ s, act }: { s: State; act: (a: Action) => void }) {
  const next = nextNode(s.done, s.level)
  const root = useRef<HTMLDivElement>(null)
  const streak = streakNow(s, dayKey())
  useEffect(() => {
    // Bring the next place into view without moving the page around the phone
    const el = root.current, at = el?.querySelector<HTMLElement>('.is-now')
    if (el && at) el.scrollTop = Math.max(0, at.offsetTop - el.clientHeight * 0.42)
  }, [])
  return (
    <div className="learn">
      <header className="learn-top">
        <span className="chip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c1 4 6 6 6 11.500a6 6 0 0 1-12 0c0-2.500 1.200-4 2.600-5.300.3 1.500 1 2.300 1.900 2.800C10 8.500 10.500 5 12 2.500Z" fill="#c4532d" /></svg><b>{streak}</b><span className="sr-only">day streak</span></span>
        <b>Learn</b>
        <span className="chip"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f2b145" /><path d="M12 6l4 6-4 6-4-6Z" fill="#0a2549" /></svg><b>{s.coins.toLocaleString('en')}</b><span className="sr-only">coins</span></span>
      </header>
      <div className="learn-body" ref={root}>
        {UNITS.map((u) => {
          const locked = u.level > s.level
          const done = u.nodes.filter((x) => s.done[x.id]).length
          return (
            <section key={u.level} className={locked ? 'is-locked' : ''} style={{ '--c': u.color, '--lip': u.lip } as React.CSSProperties}>
              <div className="unit"><div><h1>{u.name}</h1><p>{locked ? `Opens at Level ${u.level}` : u.goal}</p></div><span>{done}/{u.nodes.length}</span></div>
              <ol className="trail">
                {u.nodes.map((node, i) => <Place key={node.id} node={node} s={s} act={act} color={u.color} lip={u.lip} x={WIND[(i + (u.level - 1) * 3) % WIND.length]} now={next?.id === node.id} />)}
                {!locked && <li className={`guide ${u.level % 2 ? 'is-left' : 'is-right'}`} aria-hidden="true"><Gaju mood={done === u.nodes.length ? 'cheer' : 'happy'} /></li>}
              </ol>
            </section>
          )
        })}
        {!next && <p className="all-done">You finished every lesson that’s open. Tap any one to practise it again.</p>}
      </div>
    </div>
  )
}

/** Three small promises for today. */
export function Quests({ s, act }: { s: State; act: (a: Action) => void }) {
  const day = dayKey()
  const t = tallyToday(s.tally, day)
  const [got, setGot] = useState('')
  return (
    <section className="quests">
      <h1>Today’s <i lang="rw">imihigo</i></h1>
      <p>Three promises to yourself. New ones come tomorrow.</p>
      <ul>{QUESTS.map((q) => {
        const n = Math.min(q.need, t[q.of]), ready = n === q.need, taken = t.claimed.includes(q.id)
        return (
          <li key={q.id} className={taken ? 'is-taken' : ready ? 'is-ready' : ''}>
            <RewardBasket open={taken} />
            <div><b>{q.title}</b><div className="quest-bar" role="progressbar" aria-label={q.title} aria-valuemin={0} aria-valuemax={q.need} aria-valuenow={n}><i style={{ width: `${(n / q.need) * 100}%` }} /><span>{n} / {q.need}</span></div></div>
            <button disabled={!ready || taken} onClick={() => { setGot(q.id); feel('win', s.prefs); act({ type: 'claimQuest', id: q.id, day }) }} className={got === q.id ? 'is-new' : ''} aria-label={taken ? 'Collected' : `Collect ${q.coins} coins`}>{taken ? <Shield color="var(--gold)" /> : `+${q.coins}`}</button>
          </li>
        )
      })}</ul>
    </section>
  )
}
