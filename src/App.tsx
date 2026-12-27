import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { Apartments, AssetScene, Car, CoinPath, GoalPicture, HillScene, House, Hut, Land, PatternBand, PatternHill, Shield } from './art'
import { ForBank, Logo, LogoPair } from './logo'
import { Gaju } from './mascot'
import { Button, Digits, Title, reducedMotion, useAnimatedDialog, useJourney, useOnScreen, usePageMotion } from './motion'
import { Art, Photo, usePhotos, type PhotoName } from './photos'

const LINKS = [
  ['Play the game', '/app.html'],
  ['Try a quiz', '#quiz'],
  ['What you can own', '#own'],
  ['Make a pledge', '#pledge'],
  ['The three levels', '#levels'],
  ['Leaderboard', '#leaderboard'],
] as const

const Arrow = () => <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5.5l6.5 6.5-6.5 6.5" /></svg>

const Curtain = ({ leaving }: { leaving?: boolean }) => {
  const [over, setOver] = useState(false)
  // Taken away by a timer too, in case the browser pauses the animation.
  useEffect(() => { if (leaving) return; const t = setTimeout(() => setOver(true), 2000); return () => clearTimeout(t) }, [])
  if (over) return null
  return <div className={leaving ? 'curtain is-leaving' : 'curtain'} aria-hidden="true"><div><Logo light /></div><ForBank /></div>
}

function Header() {
  const { ref, open, show, hide } = useAnimatedDialog()
  return (
    <header className="header">
      <div className="wrap">
        <a className="logo" href="#top" aria-label="Tunga for Bank of Kigali, back to top"><LogoPair /></a>
        <button className="menu-button" aria-label="Open menu" onClick={show}><i /><i /></button>
      </div>
      <dialog ref={ref} className="menu" data-open={open || undefined} aria-label="Menu" onCancel={(e) => { e.preventDefault(); hide() }}>
        <div className="menu-panel">
          <div className="menu-inner">
            <div className="menu-art"><Art photo="hills"><HillScene level={3} /></Art></div>
            <nav>
              {LINKS.map(([label, href], i) => (
                <span className="menu-row" key={href}>
                  <a href={href} onClick={hide} style={{ transitionDelay: open ? `${0.55 + i * 0.07}s` : '0s' }}><Arrow /><span>{label}</span></a>
                </span>
              ))}
            </nav>
          </div>
        </div>
        <div className="wrap menu-close"><button className="menu-button" aria-label="Close menu" onClick={hide}><i /><i /></button></div>
      </dialog>
    </header>
  )
}

const HERO: { photo: PhotoName; alt: string; line: string }[] = [
  { photo: 'hills', alt: 'A volcano above a lake and green hills at Butaro, Rwanda', line: 'Start small. Save for your first goal.' },
  { photo: 'land', alt: 'Terraced farmland on a steep green hillside', line: 'Own something that pays you back.' },
  { photo: 'apartments', alt: 'An apartment building with balconies in Kigali', line: 'Turn what you built into real money.' },
]

/** The scene grows, stays in place, and moves through the levels as the visitor scrolls. */
function Hero() {
  const { ref, level } = useJourney()
  return (
    <section className="hero" id="top">
      <div className="wrap">
        <h1><span className="line"><span>Build your wealth,</span></span> <span className="line"><span>hill by hill</span></span></h1>
        <p className="hero-sub">A money game set in Rwanda.</p>
      </div>
      <div className="journey" ref={ref}>
        <div className="journey-stage">
          <div className="journey-scene">
            {HERO.map(({ photo, alt }, i) => (
              <Fragment key={photo}>
                {i > 0 && <div className={`journey-edge edge-${i + 1}`} />}
                <div className={`journey-photo photo-${i + 1}`}><Photo name={photo} alt={alt} /></div>
              </Fragment>
            ))}
            <div className="journey-shade" />
            <ol className="journey-lines">
              {HERO.map(({ line }, i) => <li key={line} className={level === i + 1 ? 'is-on' : ''}><span className="mask-line"><span>Level {i + 1}</span></span><strong className="mask-line"><span>{line}</span></strong></li>)}
            </ol>
            <div className="journey-marks" aria-hidden="true">{HERO.map((_, i) => <Shield key={i} className={level > i ? 'is-on' : ''} color="var(--amber-500)" />)}</div>
            <PatternHill />
          </div>
        </div>
      </div>
    </section>
  )
}

function Intro() {
  return (
    <section className="intro wrap">
      <Title>Practise with coins before you risk real money</Title>
      <div>
        <p>Answer quizzes, earn coins and learn to save, invest and borrow. Each choice changes your hills, so you can see what a good decision builds and what a poor one costs.</p>
        <Button href="/app.html">Start playing</Button>
      </div>
      <CoinPath />
    </section>
  )
}

const QUESTIONS = [
  {
    q: 'You are saving for a phone. When is the best time to set money aside?',
    options: ['As soon as you are paid', 'At the end of the month', 'When there is some left over'],
    answer: 0,
    why: 'Saving first means everyday spending can’t use up the money for your goal.',
  },
  {
    q: 'You borrow RWF 100,000 and repay RWF 112,000. What did the loan cost you?',
    options: ['RWF 100,000', 'RWF 12,000', 'RWF 112,000'],
    answer: 1,
    why: 'The cost is what you pay on top of the amount you borrowed: RWF 12,000.',
  },
  {
    q: 'Land prices fall. What would have protected your savings best?',
    options: ['Owning more land', 'Borrowing to buy land', 'Owning different kinds of assets'],
    answer: 2,
    why: 'When you own different assets, one falling price does less damage.',
  },
]
const TIERS = [
  { name: 'Bronze', color: 'var(--bronze)' },
  { name: 'Silver', color: 'var(--silver)' },
  { name: 'Gold', color: 'var(--gold)' },
]

function Quiz() {
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const done = step === QUESTIONS.length
  const item = QUESTIONS[step]
  const tier = TIERS[Math.max(0, score - 1)]
  const heading = useRef<HTMLHeadingElement>(null)

  const pick = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    if (i === item.answer) setScore(score + 1)
  }
  const go = (next: number) => {
    setStep(next)
    setPicked(null)
    if (next === 0) setScore(0)
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }))
  }

  return (
    <section className="quiz" id="quiz" aria-label="Sample quiz">
      <div className="quiz-play">
        {done ? (
          <div>
            <h2 ref={heading} tabIndex={-1}>You earned {tier.name}</h2>
            <p className="quiz-note">{score} of {QUESTIONS.length} correct. In the game, your tier decides what you can buy first. You can retake a quiz to move up.</p>
            <div className="actions">
              <Button href="#own">See what you can own</Button>
              <Button quiet onClick={() => go(0)}>Play again</Button>
            </div>
          </div>
        ) : (
          <div className="quiz-step" key={step}>
            <p className="quiz-count">Question {step + 1} of {QUESTIONS.length}</p>
            <h2 ref={heading} tabIndex={-1}>{item.q}</h2>
            <div className="options">
              {item.options.map((text, i) => {
                const state = picked === null ? '' : i === item.answer ? 'is-right' : i === picked ? 'is-wrong' : 'is-off'
                return (
                  <button key={text} className={`option ${state}`} aria-disabled={picked !== null} onClick={() => pick(i)}>
                    <span>{text}</span>
                    {state === 'is-right' && <b>Correct</b>}
                    {state === 'is-wrong' && <b>Your answer</b>}
                  </button>
                )
              })}
            </div>
            <div className="feedback" aria-live="polite">
              {picked !== null && <p>{item.why}</p>}
              {picked !== null && <Button onClick={() => go(step + 1)}>{step + 1 === QUESTIONS.length ? 'See my tier' : 'Next question'}</Button>}
            </div>
          </div>
        )}
      </div>
      <a className="tile tile-coins" href="#own">
        <span className="tile-art"><Art photo="land"><AssetScene sky="#1e6ac0"><House /></AssetScene></Art></span>
        <span className="round"><Arrow /></span>
        <span className="tile-text" aria-live="polite"><strong><Digits value={score * 100} /></strong><span className="underlined">coins earned</span></span>
      </a>
      <a className="tile tile-tier" href="#leaderboard">
        <span className="tile-art"><Art photo="hills"><HillScene level={3} /></Art></span>
        <span className="round"><Arrow /></span>
        <span className="tile-text">
          <Shield key={tier.name + (score > 0)} color={score ? tier.color : 'var(--blue-300)'} className="tile-shield" />
          <strong>{score || done ? tier.name : 'No tier yet'}</strong>
          <span className="underlined">{done ? 'Your tier for this quiz' : 'A higher score earns a higher tier'}</span>
        </span>
      </a>
    </section>
  )
}

type Asset = { name: string; cost: number; sky: string; photo?: PhotoName; Art: () => ReactNode; earn: string; risk: string }
const ASSETS: Asset[] = [
  { name: 'Land', cost: 2000, sky: '#1e6ac0', photo: 'land', Art: Land, earn: 'Rent it to a farmer and earn coins each season.', risk: 'Land prices can fall, so avoid putting everything here.' },
  { name: 'Car', cost: 3500, sky: '#f2b145', photo: 'car', Art: Car, earn: 'Run it as a taxi or rent it out by the day.', risk: 'A car loses value over time, so it has to earn its keep.' },
  { name: 'Home', cost: 5000, sky: '#034ea2', photo: 'house', Art: House, earn: 'Live in it, or rent it out for a steady income.', risk: 'An empty home earns nothing while loan payments continue.' },
  { name: 'Apartments', cost: 9000, sky: '#1e6ac0', photo: 'apartments', Art: Apartments, earn: 'Collect rent from several tenants at once.', risk: 'Most players need a loan first, so check the full cost.' },
]

/** Moves to the next asset by itself. Choosing one shows it at once and restarts the timer. */
function Own() {
  const [{ i, last }, setShown] = useState({ i: 0, last: -1 })
  const [playing, setPlaying] = useState(() => !reducedMotion())
  const [scene, onScreen] = useOnScreen<HTMLDivElement>()
  const [turn, setTurn] = useState(0) // restarts the timer, even when the same asset is pressed again
  const show = (n: number) => { setShown((was) => (was.i === n ? was : { i: n, last: was.i })); setTurn((t) => t + 1) }
  const { name, cost, earn, risk } = ASSETS[i]
  return (
    <section className="own" id="own">
      <div className="wrap">
        <Title>What you can own</Title>
        <div className={usePhotos ? 'scene own-scene has-photo' : 'scene own-scene'} data-reveal data-parallax ref={scene}>
          <div className="own-stack">
            {ASSETS.map((a, n) => (
              <div key={a.name} className={`own-art ${n === i ? 'is-on' : n === last ? 'is-last' : ''}`} aria-hidden={n !== i}>
                <Art photo={a.photo}><AssetScene sky={a.sky}><a.Art /></AssetScene></Art>
              </div>
            ))}
          </div>
          <div className="own-card" aria-live={playing ? 'off' : 'polite'}>
            <h3 className="swap" key={name}><span>{name}</span></h3>
            <p className="cost"><Digits value={cost} /> coins</p>
            <dl className="own-facts" key={name + 'facts'}>
              <dt>How it earns</dt><dd>{earn}</dd>
              <dt>What to watch</dt><dd>{risk}</dd>
            </dl>
          </div>
        </div>
        <div className="own-controls">
          <div className="tabs" role="group" aria-label="Choose an asset">
            {ASSETS.map((a, n) => (
              <button key={a.name} aria-pressed={n === i} onClick={() => show(n)}>
                {a.name}
                {n === i && playing && <i key={turn} className="timer" style={{ animationPlayState: onScreen ? 'running' : 'paused' }} onAnimationEnd={() => show((i + 1) % ASSETS.length)} />}
              </button>
            ))}
          </div>
          <button className="play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M7 5h3v14H7zM14 5h3v14h-3z' : 'M8 5l11 7-11 7Z'} /></svg>
          </button>
        </div>
      </div>
    </section>
  )
}

const GOALS: { name: string; label: string; coins: number; photo?: PhotoName }[] = [
  { name: 'a phone', label: 'Phone', coins: 300, photo: 'phone' },
  { name: 'new clothes', label: 'Clothes', coins: 250, photo: 'clothes' },
  { name: 'furniture', label: 'Furniture', coins: 350, photo: 'furniture' },
  { name: 'my own goal', label: 'Other', coins: 300 },
]

function Pledge() {
  const [goal, setGoal] = useState(GOALS[0])
  const [nickname, setNickname] = useState('')
  const [wish, setWish] = useState('')
  const own = goal.label === 'Other'
  const [signed, setSigned] = useState(false)
  return (
    <section className="pledge wrap" id="pledge">
      <div className="pledge-text">
        <Title>Every goal is a promise</Title>
        <p>In Rwanda, <i lang="rw">imihigo</i> are public pledges that people are held to. In Tunga, you turn each savings goal into one: choose it, sign it, then work to keep it.</p>
        <fieldset disabled={signed}>
          <legend>What are you saving for?</legend>
          <div className={usePhotos ? 'chips photo-chips' : 'chips'}>
            {GOALS.map((g) => <button type="button" key={g.label} aria-pressed={g === goal} onClick={() => setGoal(g)}>{usePhotos && (g.photo ? <Photo name={g.photo} /> : <GoalPicture id="Custom" />)}<span>{g.label}</span></button>)}
          </div>
          {own && <div className="own-wish"><label htmlFor="wish">Your goal</label><input id="wish" value={wish} maxLength={24} placeholder="For example, a bicycle" autoComplete="off" autoFocus onChange={(e) => setWish(e.target.value)} /></div>}
          <label htmlFor="nickname">Nickname</label>
          <input id="nickname" placeholder="For example, Keza" value={nickname} maxLength={18} autoComplete="off" onChange={(e) => setNickname(e.target.value)} />
        </fieldset>
        {signed
          ? <Button quiet onClick={() => setSigned(false)}>Change pledge</Button>
          : <Button onClick={() => setSigned(true)}>Sign pledge</Button>}
      </div>
      <div className="contract" aria-live="polite">
        <h3 lang="rw">Umuhigo</h3>
        <p>I, <b>{nickname.trim() || 'the player'}</b>, promise to earn <b>{goal.coins} coins</b> and use them {own ? 'for' : 'to buy'} <b>{(own && wish.trim()) || goal.name}</b>.</p>
        <div className="signature">
          <span>{signed ? 'Pledge signed' : 'Not signed yet'}</span>
          <Shield className={signed ? 'seal is-stamped' : 'seal'} color={signed ? 'var(--amber-700)' : 'var(--silver)'} inner="var(--white)" />
        </div>
      </div>
    </section>
  )
}

const LEVELS: { title: string; body: string; sky: string; photo: PhotoName; Art: () => ReactNode }[] = [
  { title: 'Save for your first asset', body: 'Create your avatar, set a small goal and pass your first quiz. Buy the asset, or trade your tier for coins and move on.', sky: '#1e6ac0', photo: 'phone', Art: Hut },
  { title: 'Invest, borrow and adapt', body: 'Buy land, a car or a home. Take a loan if you need one, then respond when the market moves against you.', sky: '#f2b145', photo: 'land', Art: Car },
  { title: 'Turn progress into money', body: 'Climb your region’s leaderboard. Exchange medals for coins, then deposit their value in your Bank of Kigali account.', sky: '#034ea2', photo: 'apartments', Art: Apartments },
]

function Levels() {
  return (
    <section className="levels wrap" id="levels">
      <Title>Three levels, one habit</Title>
      <ol>
        {LEVELS.map((l, i) => (
          <li key={l.title} data-reveal>
            <div className="level-art" data-parallax><Art photo={l.photo}><AssetScene sky={l.sky}><l.Art /></AssetScene></Art></div>
            <div className="level-text">
              <span className="level-number">Level {i + 1}</span>
              <h3>{l.title}</h3>
              <p>{l.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Leaderboard() {
  return (
    <section className="board" id="leaderboard">
      <div className="wrap board-text">
        <Title>Join the procession</Title>
        <p>Each region has its own leaderboard, led by its strongest players like a royal procession. The top 20 receive gold, silver or bronze medals.</p>
      </div>
      <div className="procession" data-reveal role="img" aria-label="A line of shields, from the tallest gold shield to the smallest bronze">
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} style={{ transitionDelay: `${i * 0.045}s` }}><Shield color={i < 3 ? 'var(--gold)' : i < 10 ? 'var(--silver)' : 'var(--bronze)'} inner="var(--blue-700)" /></span>
        ))}
      </div>
    </section>
  )
}

function Closing() {
  return (
    <>
      <section className="closing wrap">
        <Gaju mood="cheer" className="closing-gaju" />
        <blockquote lang="rw" className="mask" data-reveal><span>Buhoro buhoro ni rwo rugendo</span></blockquote>
        <div>
          <p>Little by little is how the journey is made. Start with your first goal.</p>
          <Button href="/app.html">Start playing</Button>
        </div>
      </section>
      <PatternBand />
      <footer className="footer">
        <div className="wrap">
          <a className="logo" href="#top"><LogoPair light /></a>
          <nav aria-label="Footer">{LINKS.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav>
          <p>A design concept for the BK Digital Banking product design exercise. This is not an official Bank of Kigali product, and coins on this page have no value.</p>
        </div>
      </footer>
    </>
  )
}

/** Draws the curtain before opening the game, which lifts it again on the other side. */
function useGameDoor() {
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href="/app.html"]')
      if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reducedMotion()) return
      e.preventDefault()
      try { sessionStorage.setItem('tunga-enter', '1') } catch { /* storage unavailable */ }
      setLeaving(true)
      setTimeout(() => location.assign('/app.html'), 620)
    }
    // Coming back with the browser's Back button can restore this page mid-curtain.
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setLeaving(false) }
    document.addEventListener('click', onClick)
    addEventListener('pageshow', onShow)
    return () => { document.removeEventListener('click', onClick); removeEventListener('pageshow', onShow) }
  }, [])
  return leaving
}

export default function App() {
  const leaving = useGameDoor()
  usePageMotion()
  // The page renders after load, so the browser can't jump to a #section by itself.
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }) }, [])
  return (
    <>
      <Curtain />
      {leaving && <Curtain leaving />}
      <Header />
      <main><Hero /><Intro /><Quiz /><PatternBand /><Own /><Pledge /><Levels /><Leaderboard /></main>
      <Closing />
    </>
  )
}
