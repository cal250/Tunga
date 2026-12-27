import { useEffect, useRef, useState } from 'react'
import { SKIES } from './kit'
import { buildRun } from './run'
import type { Run } from './run'
import { mountStage } from './stage'
import { feel } from '../app/feel'
import { RUN_COIN, RUN_MAX, dayKey } from '../app/game'
import type { Action, State } from '../app/game'
import type { Question } from '../app/questions'
import { Button } from '../motion'

/** The quiz as a run: catch coins, dodge impulse buys, then run through the gate with the right answer. */
export default function QuizRun({ s, act, set }: { s: State; act: (a: Action) => void; set: Question[] }) {
  const host = useRef<HTMLDivElement>(null)
  const run = useRef<Run>(null)
  const [step, setStep] = useState(0)
  const [phase, setPhase] = useState<'collect' | 'ask' | 'verdict' | 'end'>('collect')
  const [picked, setPicked] = useState<number | null>(null)
  const [coins, setCoins] = useState(0)
  const [score, setScore] = useState(0)
  const [oops, setOops] = useState(0)
  const item = set[step]
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => mountStage(host.current!, (stage) => {
    run.current = buildRun(stage, s.prefs.look, s.avatar, set.map((q) => q.answer), {
      coin: () => { setCoins((c) => Math.min(RUN_MAX, c + RUN_COIN)); feel('coin', s.prefs) },
      trap: () => { setCoins((c) => Math.max(0, c - RUN_COIN * 2)); setOops((o) => o + 1); feel('wrong', s.prefs) },
      asked: () => setPhase('ask'),
      answered: (lane) => { setPicked(lane); setPhase('verdict') },
    })
  }), [])
  const right = picked === item.answer
  useEffect(() => { if (phase === 'verdict') { feel(right ? 'right' : 'wrong', s.prefs); if (right) setScore((x) => x + 1) } }, [phase])
  useEffect(() => { if (phase === 'ask' || phase === 'verdict') panel.current?.focus({ preventScroll: true }) }, [phase, step])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') run.current?.left()
      if (e.key === 'ArrowRight') run.current?.right()
      if (phase === 'ask' && ['1', '2', '3', 'a', 'b', 'c'].includes(e.key.toLowerCase())) choose('123abc'.indexOf(e.key.toLowerCase()) % 3)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [phase])
  const choose = (i: number) => { setPicked(i); run.current?.choose(i) }
  const next = () => {
    setPicked(null)
    if (step < set.length - 1) { setStep(step + 1); setPhase('collect'); run.current?.next(); return }
    setPhase('end'); run.current?.finish()
    setTimeout(() => act({ type: 'quizDone', score, bonus: coins, day: dayKey() }), 1100)
  }
  // Swipe anywhere on the path, or tap a side of it
  const from = useRef<number | null>(null)
  const move = (dx: number, x: number) => { const w = host.current!.getBoundingClientRect(); if (Math.abs(dx) > 18 ? dx < 0 : x < w.left + w.width / 2) run.current?.left(); else run.current?.right() }
  return (
    <div className="run" style={{ background: s.prefs.look === 'day' ? 'linear-gradient(#1e6ac0, #8fbdf0 42%)' : SKIES[s.prefs.look] }}>
      <div className="stage3d" ref={host} aria-hidden="true" onPointerDown={(e) => { from.current = e.clientX }} onPointerUp={(e) => { if (from.current !== null && phase === 'collect') move(e.clientX - from.current, e.clientX); from.current = null }} />
      <header className="run-top">
        <button className="back" aria-label="Leave quiz" onClick={() => act({ type: 'go', screen: s.market === 'down' ? 'market' : 'home' })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        <span className="run-steps" role="img" aria-label={`Question ${step + 1} of ${set.length}`}>{set.map((_, i) => <i key={i} className={i < step || (i === step && phase === 'verdict') ? 'is-done' : i === step ? 'is-now' : ''} />)}</span>
        <span className="run-coins" key={coins}>+{coins}</span>
      </header>
      {phase === 'collect' && <>
        <p className="run-tip" key={`${step}-${oops}`} role="status">{oops ? 'Oops, an impulse buy! That cost you coins.' : step ? 'More coins ahead!' : 'Swipe to catch coins. Dodge the shopping bags!'}</p>
        <div className="run-arrows"><button aria-label="Move left" onClick={() => run.current?.left()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button><button aria-label="Move right" onClick={() => run.current?.right()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button></div>
      </>}
      {phase === 'ask' && <div className="run-panel" ref={panel} tabIndex={-1}>
        <h1>{item.q}</h1>
        <div className="run-gates">{item.options.map((text, i) => <button key={text} aria-pressed={picked === i} onClick={() => choose(i)}><b>{'ABC'[i]}</b><span>{text}</span></button>)}</div>
        <p className="hint">Take your time. Pick a gate to run through.</p>
      </div>}
      {phase === 'verdict' && <div className={`run-panel ${right ? 'is-good' : 'is-bad'}`} ref={panel} tabIndex={-1} aria-live="polite">
        <h1>{right ? ['That’s right!', 'Two right!', 'Three out of three!'][Math.max(0, score - 1)] : 'Not quite, but now you know'}</h1>
        <p><b>{'ABC'[item.answer]}. {item.options[item.answer]}.</b> {item.why}</p>
        <Button onClick={next}>{step === set.length - 1 ? 'See my result' : 'Keep running'}</Button>
      </div>}
    </div>
  )
}
