import { StrictMode, useEffect, useReducer, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/outfit'
import '@fontsource-variable/figtree'
import '../tokens.css'
import '../styles.css'
import './app.css'
import { FIXTURES } from './fixtures'
import { initial, reduce } from './game'
import type { Action, Screen, State } from './game'
import { ForBank, Logo, LogoPair } from '../logo'
import { Playing, SCREENS } from './screens'
import { CheerCard } from './cheer'
import { feel } from './feel'
import { usePhoneSize } from './phone'
import { Dock, tabOf } from './dock'
import { reducedMotion } from '../motion'
import { NetBar, useOnline } from './net'
import { keepPhotos } from '../photos'
import type { BadgeId } from './game'

const KEY = 'tunga-game-v1'
const preset = FIXTURES.find((f) => f.id === new URLSearchParams(location.search).get('screen'))
function loadSaved(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved && saved.screen in SCREENS) {
      // Games saved before badges existed get the ones they had already earned.
      const badges: BadgeId[] = saved.badges ?? [...(saved.quiz ? ['first' as const] : []), ...(saved.bought ? ['pledge' as const] : []), ...(saved.assets?.length ? ['asset' as const] : []), ...(saved.level === 3 ? ['wealth' as const] : [])]
      return { ...initial, ...saved, arrived: saved.arrived ?? !!saved.deposited, badges, prefs: { ...initial.prefs, ...saved.prefs } }
    }
  } catch { /* unreadable save: start fresh */ }
  return initial
}

type AppAction = Action | { type: 'load'; state: State }
const step = (s: State, a: AppAction): State => (a.type === 'load' ? a.state : reduce(s, a))

const GROUPS = [...new Set(FIXTURES.map((f) => f.group))]

/* The status bar takes the colour of each screen. "sky" lays it over the picture. */
const BAR: Partial<Record<Screen, string>> = {
  quiz: 'light', learn: 'light', welcome: 'sky', level2: 'sky', done: 'sky', home: 'home', result: 'navy', medal: 'navy', badge: 'blue', badge2: 'blue', leaderboard: 'board',
}

function Game() {
  const [s, act] = useReducer(step, undefined, () => preset?.state ?? loadSaved())
  // Screens opened from the list are examples, so they never overwrite the player's own game.
  const [example, setExample] = useState(!!preset)
  const stage = useRef<HTMLElement>(null)
  const { height, zoom } = usePhoneSize()
  useEffect(() => { if (!example) try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage unavailable */ } }, [s, example])
  const first = useRef(true)
  const fromList = useRef(false)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (fromList.current) { fromList.current = false; return }
    // Someone using the keyboard stays on the bottom bar when they change tab
    if (document.activeElement?.closest('.tabbar') && tabOf(s.screen) >= 0) return
    stage.current?.focus({ preventScroll: true })
  }, [s.screen])

  // Sounds for moments that happen between screens. Quiz answers make their own.
  const heard = useRef({ screen: s.screen, month: s.month })
  useEffect(() => {
    const was = heard.current
    heard.current = { screen: s.screen, month: s.month }
    if (was.screen !== s.screen && ['badge', 'badge2', 'medal', 'done'].includes(s.screen)) feel('win', s.prefs)
    else if (was.screen !== s.screen && s.screen === 'result') feel(s.score >= 2 ? 'win' : 'coin', s.prefs)
    else if (s.month > was.month) feel('coin', s.prefs)
  }, [s.screen, s.month])

  useEffect(() => { const t = setTimeout(keepPhotos, 2500); return () => clearTimeout(t) }, [])
  // The bank's side is simulated: a deposit arrives a few seconds after it is sent, once there is internet.
  const online = useOnline()
  useEffect(() => {
    if (!s.deposited || s.arrived || !online) return
    const t = setTimeout(() => act({ type: 'arrived' }), 4500)
    return () => clearTimeout(t)
  }, [s.deposited, s.arrived, online])

  const [opened, setOpened] = useState(preset?.id)
  const open = (id: string) => {
    const f = FIXTURES.find((x) => x.id === id)
    if (!f) return
    fromList.current = s.screen !== f.screen
    setExample(true)
    setOpened(id)
    act({ type: 'load', state: f.state })
  }
  const resume = () => { act({ type: 'load', state: loadSaved() }); setExample(false) }
  const restart = () => { setExample(false); act({ type: 'reset' }) }

  const picked = FIXTURES.find((f) => f.id === opened && f.screen === s.screen && (f.id !== 'cheer' || s.cheers.length))
  const current = picked ?? FIXTURES.find((f) => f.screen === s.screen)

  // Moving between tabs: the old screen stays for a moment and slides out as the new one slides in.
  const [trip, setTrip] = useState({ now: s, from: null as State | null, dir: 0 })
  if (trip.now !== s) {
    const [a, b] = [tabOf(trip.now.screen), tabOf(s.screen)]
    const dir = a >= 0 && b >= 0 ? Math.sign(b - a) : 0
    setTrip(trip.now.screen === s.screen ? { ...trip, now: s } : { now: s, from: dir && !reducedMotion() ? trip.now : null, dir })
  }
  useEffect(() => {
    if (!trip.from) return
    const t = setTimeout(() => setTrip((x) => ({ ...x, from: null })), 460)
    return () => clearTimeout(t)
  }, [trip.from])
  const panels = trip.from && trip.from.screen !== s.screen ? [trip.from, s] : [s]
  return (
    <div className="desk">
      <aside className="desk-info">
        <a className="logo" href="/"><LogoPair /></a>
        <h1>Play it on the phone</h1>
        <p>{example ? 'You’re looking at an example screen. You can play on from here, and your own game is kept.' : 'Tap through it like a real app. Your progress is saved in this browser.'}</p>
        <div className="desk-actions">
          {example && <button className="text-button" onClick={resume}>Go to my game</button>}
          <button className="text-button" onClick={restart}>Start over</button>
          <a className="text-button" href="/">Back to the website</a>
        </div>
      </aside>
      <div className="device" style={{ zoom }}>
        <main className="phone" ref={stage} tabIndex={-1} style={{ height }} data-bar={BAR[s.screen] ?? 'bk'} data-look={s.prefs.look} data-text={s.prefs.text}>
          <div className="status" aria-hidden="true"><span>9:41</span><i /><svg viewBox="0 0 46 14"><path d="M0 14 14 0v14ZM20 5h2V3h16v10H20Z" /></svg></div>
          <NetBar />
          <div className={`panels ${panels.length > 1 ? 'is-moving' : ''}`}>
            {panels.map((p) => {
              const View = SCREENS[p.screen], old = p !== s
              return <div key={p.screen} className={`screen ${old ? 'is-leaving' : ''} ${trip.dir > 0 ? 'to-right' : trip.dir < 0 ? 'to-left' : ''}`} data-bar={BAR[p.screen] ?? 'bk'} inert={old || s.cheers.length > 0}><Playing.Provider value><View s={p} act={act} /></Playing.Provider></div>
            })}
          </div>
          <Dock s={s} act={act} hidden={tabOf(s.screen) < 0 || s.cheers.length > 0} />
          <CheerCard s={s} act={act} />
        </main>
      </div>
      <nav className="desk-screens" aria-label="Screens">
        {GROUPS.map((g) => {
          const [level, name] = g.split(': ')
          const items = FIXTURES.filter((f) => f.group === g)
          const on = current?.group === g
          return (
            <section key={g}>
              <button className="desk-level" aria-expanded={on} onClick={() => open(items[0].id)}><b>{level}</b><span>{name}</span></button>
              {on && <ul>{items.map((f) => <li key={f.id}><button aria-current={f.id === current?.id || undefined} onClick={() => open(f.id)}>{f.label}</button></li>)}</ul>}
            </section>
          )
        })}
        <div className="desk-actions">
          <a className="text-button" href="/screens.html">See every screen at once</a>
          <a className="text-button" href="/design-system.html">Design system</a>
        </div>
      </nav>
    </div>
  )
}

/** Finishes the curtain that the landing page started. */
function Arrival() {
  const [show, setShow] = useState(() => { try { return sessionStorage.getItem('tunga-enter') === '1' } catch { return false } })
  useEffect(() => { try { sessionStorage.removeItem('tunga-enter') } catch { /* storage unavailable */ } const t = setTimeout(() => setShow(false), 1300); return () => clearTimeout(t) }, [])
  return show ? <div className="curtain is-arriving" aria-hidden="true"><div><Logo light /></div><ForBank /></div> : null
}
createRoot(document.getElementById('root')!).render(<StrictMode><Arrival /><Game /></StrictMode>)
