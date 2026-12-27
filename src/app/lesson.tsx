import { useEffect, useMemo, useRef, useState } from 'react'
import { Avatar } from '../art'
import { Gaju } from '../mascot'
import { Button } from '../motion'
import { feel } from './feel'
import { dayKey } from './game'
import type { Action, State } from './game'
import { isRight, mix, scoreFor, solution } from './path'
import type { Exercise, Lesson as LessonData } from './path'

type Of<K extends Exercise['k']> = Extract<Exercise, { k: K }>
/** Every activity reports its answer the same way. undefined means "not ready to check yet". */
type Ask<K extends Exercise['k']> = { e: Of<K>; locked: boolean; give: (answer: unknown) => void; tick: (right: boolean) => void }

function Choose({ e, locked, give }: Ask<'choose'>) {
  const [at, setAt] = useState<number | null>(null)
  return <div className="opts" role="radiogroup" aria-label={e.ask}>{e.options.map((o, i) => (
    <button key={o} role="radio" aria-checked={at === i} disabled={locked} className={`tap ${locked && i === e.answer ? 'is-right' : locked && at === i ? 'is-wrong' : ''}`} onClick={() => { setAt(i); give(i) }}>{o}</button>
  ))}</div>
}
function Say({ e, locked, give }: Ask<'say'>) {
  const [at, setAt] = useState<boolean | null>(null)
  return <>
    <div className="asker"><Avatar id={e.avatar} /><p><b>{e.who}</b>{e.says}</p></div>
    <div className="opts is-two" role="radiogroup" aria-label="Do you agree?">{[true, false].map((v) => (
      <button key={String(v)} role="radio" aria-checked={at === v} disabled={locked} className={`tap is-big ${locked && v === e.answer ? 'is-right' : locked && at === v ? 'is-wrong' : ''}`} onClick={() => { setAt(v); give(v) }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={v ? 'M5 12.500l4.500 4.500L19 7.500' : 'M6.500 6.500l11 11M17.500 6.500l-11 11'} /></svg>{v ? 'Agree' : 'Disagree'}
      </button>
    ))}</div>
  </>
}
/** One card at a time. Tap a side, or swipe the card to it. */
function Sort({ e, locked, give, tick }: Ask<'sort'>) {
  const [at, setAt] = useState(0)
  const [slips, setSlips] = useState(0)
  const [flash, setFlash] = useState<{ side: 0 | 1; right: boolean } | null>(null)
  const [drag, setDrag] = useState(0)
  const from = useRef<number | null>(null)
  const item = e.items[at]
  const put = (side: 0 | 1) => {
    if (flash || !item) return
    const right = item[1] === side
    tick(right)
    setDrag(0)
    setFlash({ side, right })
    const n = slips + (right ? 0 : 1)
    setSlips(n)
    setTimeout(() => { setFlash(null); setAt(at + 1); if (at + 1 === e.items.length) give(n) }, right ? 380 : 900)
  }
  return (
    <div className="sort">
      <div className="sort-stack">
        {item ? <div key={at} className={`sort-card ${flash ? (flash.right ? 'is-right' : 'is-wrong') : ''}`} style={{ '--x': `${flash?.right ? (flash.side ? 130 : -130) : drag}px`, '--o': flash?.right ? 0 : 1 } as React.CSSProperties}
          onPointerDown={(ev) => { from.current = ev.clientX; ev.currentTarget.setPointerCapture(ev.pointerId) }} onPointerMove={(ev) => { if (from.current !== null) setDrag(ev.clientX - from.current) }}
          onPointerUp={() => { from.current = null; if (Math.abs(drag) > 60) put(drag > 0 ? 1 : 0); else setDrag(0) }} onPointerCancel={() => { from.current = null; setDrag(0) }}>
          <b>{item[0]}</b>{flash && !flash.right && <small>This is: {e.into[item[1]].toLowerCase()}</small>}
        </div> : <p className="sort-done">{slips ? `${e.items.length - slips} of ${e.items.length} right` : 'All sorted!'}</p>}
      </div>
      <p className="hint" aria-live="polite">{item ? `${at + 1} of ${e.items.length}` : ''}</p>
      <div className="opts is-two">{([0, 1] as const).map((side) => <button key={side} disabled={locked || !item} className={`tap is-big ${flash?.side === side ? (flash.right ? 'is-right' : 'is-wrong') : ''}`} onClick={() => put(side)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={side ? 'M5 12h13M12.500 6l6 6-6 6' : 'M19 12H6M11.500 6l-6 6 6 6'} /></svg>{e.into[side]}</button>)}</div>
    </div>
  )
}
function Match({ e, locked, give, tick }: Ask<'match'>) {
  const right = useMemo(() => mix(e.pairs.map((p) => p[1])), [e])
  const [left, setLeft] = useState<string | null>(null)
  const [other, setOther] = useState<string | null>(null)
  const [found, setFound] = useState<string[]>([])
  const [bad, setBad] = useState<string[]>([])
  const slips = useRef(0)
  const pair = (a: string | null, b: string | null) => {
    setLeft(a); setOther(b)
    if (!a || !b) return
    const ok = e.pairs.some((p) => p[0] === a && p[1] === b)
    tick(ok)
    if (ok) { const next = [...found, a, b]; setFound(next); setLeft(null); setOther(null); if (next.length === e.pairs.length * 2) give(slips.current) }
    else { slips.current++; setBad([a, b]); setTimeout(() => { setBad([]); setLeft(null); setOther(null) }, 600) }
  }
  const cls = (x: string, on: boolean) => `tap ${found.includes(x) ? 'is-found' : bad.includes(x) ? 'is-wrong' : on ? 'is-on' : ''}`
  return (
    <div className="match">
      <div>{e.pairs.map(([a]) => <button key={a} disabled={locked || found.includes(a) || bad.length > 0} aria-pressed={left === a} className={cls(a, left === a)} onClick={() => pair(a, other)}>{a}</button>)}</div>
      <div>{right.map((b) => <button key={b} disabled={locked || found.includes(b) || bad.length > 0} aria-pressed={other === b} className={cls(b, other === b)} onClick={() => pair(left, b)}>{b}</button>)}</div>
    </div>
  )
}
function Order({ e, locked, give }: Ask<'order'>) {
  const list = useMemo(() => mix(e.steps), [e])
  const [picked, setPicked] = useState<string[]>([])
  const tap = (s: string) => { const next = picked.includes(s) ? picked.filter((x) => x !== s) : [...picked, s]; setPicked(next); give(next.length === list.length ? next : undefined) }
  return <><p className="hint">Tap them in order. Tap again to undo.</p><div className="opts">{list.map((s) => { const n = picked.indexOf(s); return <button key={s} disabled={locked} className={`tap has-number ${locked ? (e.steps[n] === s ? 'is-right' : 'is-wrong') : n >= 0 ? 'is-on' : ''}`} onClick={() => tap(s)}><i>{n >= 0 ? n + 1 : ''}</i>{s}</button> })}</div></>
}
function Amount({ e, locked, give }: Ask<'amount'>) {
  const [v, setV] = useState(0)
  const show = (n: number) => (e.unit === '%' ? `${n}%` : `RWF ${n.toLocaleString('en')}`)
  const set = (n: number) => { const x = Math.max(0, Math.min(e.max, n)); setV(x); give(x || undefined) }
  return (
    <div className={`amount ${locked ? (v === e.answer ? 'is-right' : 'is-wrong') : ''}`}>
      <strong aria-live="polite">{show(v)}</strong>
      <div className="amount-row">
        <button className="tap" aria-label="Less" disabled={locked || !v} onClick={() => set(v - e.step)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg></button>
        <input type="range" aria-label={e.ask} min={0} max={e.max} step={e.step} value={v} disabled={locked} style={{ '--at': `${(v / e.max) * 100}%` } as React.CSSProperties} onChange={(ev) => set(Number(ev.target.value))} />
        <button className="tap" aria-label="More" disabled={locked || v === e.max} onClick={() => set(v + e.step)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12" /></svg></button>
      </div>
      <p className="amount-ends"><span>{show(0)}</span><span>{show(e.max)}</span></p>
    </div>
  )
}
function Fill({ e, locked, give }: Ask<'fill'>) {
  const parts = e.text.split('___')
  const [words, setWords] = useState<(string | null)[]>(e.answer.map(() => null))
  const change = (next: (string | null)[]) => { setWords(next); give(next.every(Boolean) ? next : undefined) }
  const add = (w: string) => { const i = words.indexOf(null); if (i >= 0) change(words.map((x, k) => (k === i ? w : x))) }
  return <>
    <p className="fill">{parts.map((p, i) => <span key={i}>{p}{i < words.length && <button className={`gap ${words[i] ? 'has-word' : ''} ${locked ? (words[i] === e.answer[i] ? 'is-right' : 'is-wrong') : ''}`} disabled={locked || !words[i]} aria-label={words[i] ? `${words[i]}, tap to remove` : 'Empty gap'} onClick={() => change(words.map((x, k) => (k === i ? null : x)))}>{words[i] ?? ''}</button>}</span>)}</p>
    <div className="tiles">{e.tiles.map((w) => <button key={w} className="tap" disabled={locked || words.includes(w)} onClick={() => add(w)}>{w}</button>)}</div>
  </>
}
const TITLES: Record<Exercise['k'], string> = { choose: '', sort: '', match: '', order: '', amount: '', fill: '', say: 'Do you agree?' }
const CHEERS = ['Nice!', 'That’s right!', 'Well done!', 'Exactly!']

/** Plays one lesson. Anything missed comes back once at the end. */
export function Lesson({ s, act, lesson }: { s: State; act: (a: Action) => void; lesson: LessonData }) {
  const [queue, setQueue] = useState(() => lesson.exercises.map((e, i) => ({ e, first: true, key: i })))
  const [at, setAt] = useState(-1) // -1 is Gaju's tip
  const [answer, setAnswer] = useState<unknown>(undefined)
  const [result, setResult] = useState<boolean | null>(null)
  const [right, setRight] = useState(0)
  const [run, setRun] = useState(0)
  const [best, setBest] = useState(0)
  const head = useRef<HTMLHeadingElement>(null)
  const now = queue[at]
  const total = lesson.exercises.length
  useEffect(() => { head.current?.focus({ preventScroll: true }) }, [at])

  const check = () => {
    const ok = isRight(now.e, answer)
    const inRow = ok ? run + 1 : 0
    setResult(ok); setRun(inRow); setBest(Math.max(best, inRow))
    if (ok && now.first) setRight(right + 1)
    // Sorting and matching already show each answer, so only the others return.
    if (!ok && now.first && now.e.k !== 'sort' && now.e.k !== 'match') setQueue([...queue, { e: now.e, first: false, key: queue.length }])
    feel(ok ? 'right' : 'wrong', s.prefs)
  }
  const next = () => {
    if (at === queue.length - 1) { act({ type: 'quizDone', score: scoreFor(right, total), right, total, best, day: dayKey() }); return }
    setAt(at + 1); setAnswer(undefined); setResult(null)
  }
  const p = now && { locked: result !== null, give: setAnswer, tick: (ok: boolean) => feel(ok ? 'coin' : 'wrong', s.prefs) }
  const e = now?.e
  const body = !e || !p ? null : e.k === 'choose' ? <Choose e={e} {...p} /> : e.k === 'say' ? <Say e={e} {...p} /> : e.k === 'sort' ? <Sort e={e} {...p} /> : e.k === 'match' ? <Match e={e} {...p} /> : e.k === 'order' ? <Order e={e} {...p} /> : e.k === 'amount' ? <Amount e={e} {...p} /> : <Fill e={e} {...p} />
  const title = e && (TITLES[e.k] || (e as { ask: string }).ask)
  return (
    <div className="lesson-play">
      <header className="lesson-top">
        <button className="lesson-x" aria-label="Leave lesson" onClick={() => { act({ type: 'set', patch: { lesson: null } }); act({ type: 'go', screen: 'learn' }) }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        <div className="lesson-bar" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={Math.max(0, at) + (result !== null ? 1 : 0)}><i style={{ width: `${((Math.max(0, at) + (result !== null ? 1 : 0)) / queue.length) * 100}%` }} /></div>
        {run > 1 && <b className="lesson-run" key={run}>{run} in a row</b>}
      </header>
      <div className="lesson-body" key={at}>
        {!e ? <div className="lesson-tip"><Gaju /><div className="bubble"><h1 ref={head} tabIndex={-1}>{lesson.title}</h1><p>{lesson.tip}</p></div></div> : <>
          {now.first ? null : <p className="again">Let’s try this one again</p>}
          <h1 ref={head} tabIndex={-1}>{title}</h1>
          {body}
        </>}
      </div>
      <div className={`lesson-foot ${result === null ? '' : result ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {result !== null && e && <div className="lesson-word"><Gaju mood={result ? (run > 2 ? 'cheer' : 'happy') : 'oops'} /><div><h2>{result ? (run > 2 ? `${run} in a row!` : CHEERS[at % CHEERS.length]) : 'Not quite, but now you know'}</h2><p>{!result && solution(e) && <b>{solution(e)}{/[.?!]$/.test(solution(e)) ? ' ' : '. '}</b>}{e.why}</p></div></div>}
        {!e ? <Button onClick={next}>I’m ready</Button> : result === null ? <Button disabled={answer === undefined} onClick={check}>Check</Button> : <Button onClick={next}>{at === queue.length - 1 ? 'Finish' : 'Continue'}</Button>}
      </div>
    </div>
  )
}
