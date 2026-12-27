import { Suspense, createContext, lazy, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AVATARS, Avatar, HillScene, PatternHill, Shield } from '../art'
import { AssetArt, GOAL_FILES, GoalArt, Photo, usePhotos } from '../photos'
import { Button, Digits, reducedMotion } from '../motion'
import { hasWebGL } from '../three/support'
import {
  ASSETS, COIN_TO_RWF, GOALS, LOAN_TERMS, MEDAL_COINS, RIVALS, TIERS, TIER_COLORS,
  BADGES, LOOKS, WISH_MAX, goalReady, goalTitle, goalWords, MENTOR_REWARD, TIERS_NEEDED, TIER_BONUS, depositable, paysBackIn, assetValue, dayKey, encourage, goalCost, income, levelDone, medalFor, quizReward, quizzesToday, quoteLoan, rankOf, shortfall, streakNow, tierFor, worth,
} from './game'
import type { Action, AssetId, BadgeId, Goal, Look, Prefs, Screen, State, Tier } from './game'
import { Confetti } from './cheer'
import { Lesson } from './lesson'
import { LearnPath, Quests } from './learn'
import { NODES, findNode, nextNode } from './path'
import { Gaju } from '../mascot'
import { BankLogo, ForBank, LogoMark } from '../logo'
import { feel } from './feel'
import { Dock } from './dock'
import { Select } from './select'
import { PriceChart } from './chart'
import { Safe, Skeleton, useOnline } from './net'
import { ADVICE, QUIZZES } from './questions'

// The 3D parts load only when the game is played. Lists of screens, older phones and
// people who turn motion off get the drawn versions instead.
const World = lazy(() => import('../three/World'))
const QuizRun = lazy(() => import('../three/QuizRun'))
const Trophy3D = lazy(() => import('../three/Trophy'))
export const Playing = createContext(false)
export const use3D = () => useContext(Playing) && !reducedMotion() && hasWebGL()

export type Props = { s: State; act: (a: Action) => void }
const n = (x: number) => x.toLocaleString('en')

/* ---------- Shared components ---------- */
const Coin = () => <svg className="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#f2b145" /><path d="M12 4.500l5.5 7.5-5.5 7.500L6.5 12Z" fill="#0a2549" /><path d="M12 8.500l2.5 3.5-2.5 3.500L9.5 12Z" fill="#f2b145" /></svg>
export const Coins = ({ children }: { children: number }) => <span className="coins"><Coin />{n(children)}<span className="sr-only"> coins</span></span>

export function TopBar({ title, back, act, coins }: { title?: string; back?: Screen; act: Props['act']; coins?: number }) {
  return (
    <header className="topbar">
      {back ? <button className="back" aria-label="Back" onClick={() => act({ type: 'go', screen: back })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button> : <span />}
      <b>{title}</b>
      {coins === undefined ? <span /> : <Coins>{coins}</Coins>}
    </header>
  )
}
/** Standard screen: top bar, scrolling body, actions pinned to the bottom. */
export function Page({ s, act, title, back, coins, foot, children }: Props & { title?: string; back?: Screen; coins?: boolean; foot?: ReactNode; children: ReactNode }) {
  return (
    <>
      <TopBar title={title} back={back} act={act} coins={coins ? s.coins : undefined} />
      <div className="body">{children}</div>
      {foot && <div className="foot">{foot}</div>}
    </>
  )
}
/** Full-colour moment for badges, medals and level changes. */
export function Moment({ tone, art, title, children, foot, party }: { tone: 'navy' | 'blue'; art: ReactNode; title: string; children: ReactNode; foot: ReactNode; party?: boolean }) {
  return (
    <div className={`moment is-${tone}`}>
      {party && <Confetti />}
      <div className="moment-art">{art}</div>
      <h1>{title}</h1>
      <div className="moment-text">{children}</div>
      <div className="foot">{foot}</div>
    </div>
  )
}
export function Choice({ on, onClick, media, title, note, end }: { on: boolean; onClick: () => void; media?: ReactNode; title: string; note?: ReactNode; end?: ReactNode }) {
  return (
    <button className="choice" aria-pressed={on} onClick={onClick}>
      {media && <span className="choice-media">{media}</span>}
      <span className="choice-text"><b>{title}</b>{note && <small>{note}</small>}</span>
      {end}
    </button>
  )
}
export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return <div className="meter" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>
}
export const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="rows">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

/** Sources for the wording are in notes/proverbs.md. */
const PROVERBS = {
  effort: ['Ushaka inka aryama nka zo', 'No pain, no gain.'],
  surprise: ['Inzira ntibwira umugenzi', 'The journey is full of surprises.'],
  pillars: ['Inkingi imwe ntigera inzu', 'One pillar can’t hold up a house.'],
  give: ['Akebo ni geramo', 'One good turn deserves another.'],
} as const
export const Proverb = ({ id }: { id: keyof typeof PROVERBS }) => <figure className="proverb"><b lang="rw">{PROVERBS[id][0]}</b><small>{PROVERBS[id][1]}</small></figure>

/** Opens the phone's own share menu, or copies the message where there isn't one. */
export function Share({ text }: { text: string }) {
  const [said, setSaid] = useState('')
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Tunga', text })
      else { await navigator.clipboard.writeText(text); setSaid('Copied. Paste it anywhere.') }
    } catch (e) { if ((e as Error).name !== 'AbortError') setSaid('Sharing isn’t available here.') }
  }
  return <button className="share" onClick={share} aria-live="polite">{said || 'Share with friends'}</button>
}

/** Keeps room for the bottom bar. While playing, one bar stays on screen and glides between tabs (see main.tsx). */
export function Tabs({ s, act }: Props) {
  const playing = useContext(Playing)
  return <div className="tab-room">{!playing && <Dock s={s} act={act} />}</div>
}

/* ---------- Level 1 ---------- */
const Welcome = ({ act }: Props) => (
  <div className="welcome">
    <div className="welcome-art">{usePhotos ? <><Photo name="hills" alt="A volcano above a lake and green hills in Rwanda" /><PatternHill /><Gaju mood="cheer" /></> : <HillScene level={3} />}<ForBank /></div>
    <div className="welcome-text">
      <h1>Build your wealth, hill by hill</h1>
      <p>Learn to save, invest and borrow with coins first.</p>
      <Button onClick={() => act({ type: 'go', screen: 'profile' })}>Start playing</Button>
    </div>
  </div>
)

const REGIONS = ['Kigali City', 'Northern Province', 'Southern Province', 'Eastern Province', 'Western Province']
function Profile({ s, act }: Props) {
  const set = (patch: Partial<State>) => act({ type: 'set', patch })
  const ready = s.name.trim().length > 1
  return (
    <Page s={s} act={act} back="welcome" title="Your profile" foot={<><Button disabled={!ready} onClick={() => act({ type: 'go', screen: 'goal' })}>Continue</Button>{!ready && <p className="hint">Enter a nickname to continue.</p>}</>}>
      <h1>Who’s playing?</h1>
      <div className="avatars" role="group" aria-label="Choose an avatar">
        {AVATARS.map((label, i) => <button key={label} aria-label={label} aria-pressed={s.avatar === i} onClick={() => set({ avatar: i })}><Avatar id={i} /></button>)}
      </div>
      <label htmlFor="nick">Nickname</label>
      <input id="nick" placeholder="For example, Keza" value={s.name} maxLength={14} autoComplete="off" onChange={(e) => set({ name: e.target.value })} />
      <p className="hint">Other players see this. Don’t use your full name.</p>
      <label htmlFor="region">Region</label>
      <Select id="region" value={s.region} options={REGIONS} onChange={(region) => set({ region })} />
      <p className="hint">This decides which leaderboard you join.</p>
    </Page>
  )
}
const IDEAS = ['A bicycle', 'School fees', 'A gift for Mum', 'A trip home']
/** A goal in the player's own words, with a few ideas for anyone who is stuck. */
function OwnGoal({ wish, onChange }: { wish: string; onChange: (wish: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { box.current?.scrollIntoView({ block: 'nearest' }); box.current?.querySelector('input')?.focus({ preventScroll: true }) }, [])
  return (
    <div className="own-goal" ref={box}>
      <label htmlFor="wish">What are you saving for?</label>
      <input id="wish" value={wish} maxLength={WISH_MAX} placeholder="For example, a bicycle" autoComplete="off" onChange={(e) => onChange(e.target.value)} />
      <div className="ideas" role="group" aria-label="Ideas">{IDEAS.map((idea) => <button key={idea} aria-pressed={wish === idea} onClick={() => onChange(idea)}>{idea}</button>)}</div>
    </div>
  )
}
const GoalPick = ({ s, act }: Props) => (
  <Page s={s} act={act} back="profile" title="Your goal" foot={<Button disabled={!goalReady(s)} onClick={() => act({ type: 'go', screen: 'tier' })}>Continue</Button>}>
    <h1>What do you want first, {s.name.trim() || 'player'}?</h1>
    <div className="stack">
      {(Object.keys(GOALS) as Goal[]).map((g) => (
        <Choice key={g} on={s.goal === g} onClick={() => act({ type: 'set', patch: { goal: g } })} media={<GoalArt id={g} />} title={g === 'Custom' ? 'Something else' : g} note={g === 'Custom' ? 'Write your own goal' : `From ${GOALS[g].cost[0]} coins`} />
      ))}
    </div>
    {s.goal === 'Custom' && <OwnGoal wish={s.wish} onChange={(wish) => act({ type: 'set', patch: { wish } })} />}
  </Page>
)
const TierPick = ({ s, act }: Props) => (
  <Page s={s} act={act} back="goal" title="Your goal" foot={<Button onClick={() => act({ type: 'go', screen: 'pledge' })}>Continue</Button>}>
    <h1>How big is your goal?</h1>
    <p>A higher tier is worth more, and takes more quizzes to reach.</p>
    <div className="stack">
      {TIERS.map((t, i) => (
        <Choice key={t} on={s.target === i} onClick={() => act({ type: 'set', patch: { target: i as Tier } })} media={<Shield color={TIER_COLORS[i]} />} title={t}
          note={(s.goal === 'Custom' ? ['A small start', 'A solid step', 'The full plan'] : ['A basic model', 'A better model', 'The best model'])[i]} end={<Coins>{GOALS[s.goal].cost[i]}</Coins>} />
      ))}
    </div>
  </Page>
)
function Pledge({ s, act }: Props) {
  const [signed, setSigned] = useState(false)
  return (
    <Page s={s} act={act} back="tier" title="Your pledge" foot={signed
      ? <Button onClick={() => act({ type: 'go', screen: 'home' })}>Go to my hills</Button>
      : <Button onClick={() => setSigned(true)}>Sign pledge</Button>}>
      <h1>Make it a promise</h1>
      <p>Like <i lang="rw">imihigo</i>, a pledge is something you’re held to.</p>
      <div className="contract app-contract" aria-live="polite">
        <h2 lang="rw">Umuhigo</h2>
        <p>I, <b>{s.name.trim() || 'the player'}</b>, promise to earn <b>{goalCost(s)} coins</b> and use them {s.goal === 'Custom' ? 'for' : 'to buy'} <b>{goalWords(s)}</b>.</p>
        <div className="signature"><span>{signed ? 'Pledge signed' : 'Not signed yet'}</span><Shield className={signed ? 'seal is-stamped' : 'seal'} color={signed ? 'var(--amber-700)' : 'var(--silver)'} inner="var(--white)" /></div>
      </div>
    </Page>
  )
}

function Home({ s, act }: Props) {
  const go = (screen: Screen) => act({ type: 'go', screen })
  const cost = goalCost(s)
  const owned = s.assets.map((a) => a.id as string)
  const in3D = use3D()
  const drawn = <div className="home-scene"><HillScene level={s.level} owned={owned} look={s.prefs.look} /></div>
  const day = dayKey()
  const done = quizzesToday(s, day)
  const streak = streakNow(s, day)
  return (
    <div className="home">
      <div className="home-top">
        <div className="home-bar">
          <Avatar id={s.avatar} />
          <b>Muraho, {s.name.trim() || 'player'}</b>
          <button className="gear" aria-label="Settings" onClick={() => go('settings')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h9M18 7h3M3 17h3M12 17h9" /><circle cx="15" cy="7" r="3" /><circle cx="9" cy="17" r="3" /></svg></button>
        </div>
        <div className="balance">
          <span>Your coins</span><span>Level {s.level}</span>
          <strong><Coin /><Digits value={s.coins} /></strong>
          <span>{streak > 1 ? `${streak} days in a row` : streak ? 'Day 1 of your streak' : 'Start a streak today'}</span>
        </div>
        {in3D
          ? <Safe instead={drawn}><Suspense fallback={drawn}><div className="home-scene is-3d"><World owned={owned} look={s.prefs.look} avatar={s.avatar} first={s.bought ? `You reached your goal: ${goalWords(s)}.` : 'Every big plan starts small.'} notes={Object.fromEntries(s.assets.map((a) => [a.id, `earns ${n(a.income)} coins a month.`]))} /></div></Suspense></Safe>
          : drawn}
      </div>
      <div className="sheet">
        <div className="today">
          <span className="today-marks" role="img" aria-label={`${Math.min(done, s.prefs.daily)} of ${s.prefs.daily} quizzes done today`}>{Array.from({ length: s.prefs.daily }, (_, i) => <Shield key={i} color={i < done ? 'var(--amber-500)' : 'var(--silver)'} inner="var(--white)" />)}</span>
          <p>{encourage(s, day)}</p>
        </div>
        {s.level === 1 && !s.bought && <>
          <h1>Your pledge</h1>
          <div className="pledge-row"><GoalArt id={s.goal} /><span><b>{goalTitle(s)}, {TIERS[s.target]} tier</b><small>{s.coins >= cost ? 'You have enough coins' : `${s.coins * 2 >= cost ? 'Over halfway, ' : ''}${n(cost - s.coins)} to go`}</small></span><Coins>{cost}</Coins></div>
          <Meter value={s.coins} max={cost} label="Progress towards your pledge" />
          {s.coins >= cost ? <Button onClick={() => act({ type: 'buyGoal' })}>{`${s.goal === 'Custom' ? 'Get' : 'Buy'} ${goalWords(s)}`}</Button> : <Button onClick={() => go('quiz')}>Start a lesson</Button>}
          {s.kept.length > 0 && <button className="plain-link" onClick={() => go('level2')}>Go to Level 2 instead</button>}
        </>}
        {s.level === 1 && s.bought && <>
          <h1>You reached your first goal</h1><p>Next, make your coins work for you.</p>
          <Button onClick={() => go('level2')}>Go to Level 2</Button>
        </>}
        {s.level === 2 && <>
          <h1>{s.assets.length ? 'Your assets are working' : 'Buy an asset that earns'}</h1>
          {s.assets.length > 0 && <Rows rows={[['Income each month', <Coins>{income(s)}</Coins>], ['Loan left', s.loan ? <Coins>{s.loan.left}</Coins> : 'None']]} />}
          <Button onClick={() => go(s.assets.length ? 'portfolio' : 'invest')}>{s.assets.length ? 'Open my assets' : 'Choose an asset'}</Button>
        </>}
        {s.level === 3 && <>
          <h1>You’re number {rankOf(s)} in {s.region}</h1>
          <Rows rows={[['Total worth', <Coins>{worth(s)}</Coins>], ['Income each month', <Coins>{income(s)}</Coins>]]} />
          <Button onClick={() => go('leaderboard')}>See the leaderboard</Button>
        </>}
      </div>
      <Tabs s={s} act={act} />
    </div>
  )
}

/** Opens the right kind of quiz: a market quiz when prices have fallen, a hill run, or a lesson. */
function QuizScreen(p: Props) {
  const { s } = p
  const can3D = use3D()
  const bank = s.market === 'down' ? QUIZZES.market : s.level === 1 ? QUIZZES.basics : QUIZZES.investing
  const lessons = NODES.filter((x) => x.kind === 'lesson' && x.level <= s.level)
  // With no place chosen, carry on along the path. When it is finished, practise earlier lessons.
  const [node] = useState(() => (s.market === 'down' ? undefined : findNode(s.lesson) ?? nextNode(s.done, s.level, true) ?? lessons[s.quiz % lessons.length]))
  useEffect(() => { if (node && s.lesson !== node.id) p.act({ type: 'set', patch: { lesson: node.id } }) }, [])
  if (node?.kind === 'lesson') return <Lesson s={s} act={p.act} lesson={node} />
  return can3D && s.prefs.quiz === 'run' ? <Safe instead={<Quiz {...p} />}><Suspense fallback={<Skeleton />}><QuizRun s={s} act={p.act} set={bank[s.quiz % bank.length]} /></Suspense></Safe> : <Quiz {...p} />
}
const Learn = (p: Props) => <div className="with-tabs"><LearnPath {...p} /><Tabs {...p} /></div>
/** A metal 3D shield while playing, and the drawn one everywhere else. */
function Trophy({ tier, goal }: { tier: Tier; goal?: Goal }) {
  const flat = <><Shield color={TIER_COLORS[tier]} inner={goal ? 'var(--blue-700)' : undefined} />{goal && <GoalArt id={goal} />}</>
  return use3D() ? <Safe instead={flat}><Suspense fallback={null}><Trophy3D color={['#c07a45', '#cfd8ea', '#f0ad3c'][tier]} picture={goal && GOAL_FILES[goal]} /></Suspense></Safe> : flat
}

export function Quiz({ s, act, start = 0, preset = null }: Props & { start?: number; preset?: number | null }) {
  const bank = s.market === 'down' ? QUIZZES.market : s.level === 1 ? QUIZZES.basics : QUIZZES.investing
  const set = bank[s.quiz % bank.length]
  const [step, setStep] = useState(start)
  const [picked, setPicked] = useState<number | null>(preset)
  const [score, setScore] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const item = set[step]
  const [run, setRun] = useState(0) // right answers in a row
  const pick = (i: number) => {
    if (picked !== null) return
    const right = i === item.answer
    setPicked(i)
    setRun(right ? run + 1 : 0)
    if (right) setScore(score + 1)
    feel(right ? 'right' : 'wrong', s.prefs)
  }
  const next = () => {
    if (step === set.length - 1) return act({ type: 'quizDone', score, day: dayKey() })
    setStep(step + 1); setPicked(null)
    requestAnimationFrame(() => heading.current?.focus())
  }
  return (
    <>
      <header className="topbar quiz-top">
        <button className="back" aria-label="Leave quiz" onClick={() => act({ type: 'go', screen: s.market === 'down' ? 'market' : 'home' })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        <Meter value={step + (picked === null ? 0 : 1)} max={set.length} label="Quiz progress" />
      </header>
      <div className="body quiz-step" key={step}>
        <p>Question {step + 1} of {set.length}</p>
        <h1 ref={heading} tabIndex={-1}>{item.q}</h1>
        <div className="options">
          {item.options.map((text, i) => {
            const state = picked === null ? '' : i === item.answer ? 'is-right' : i === picked ? 'is-wrong' : 'is-off'
            return <button key={text} className={`option ${state}`} aria-disabled={picked !== null} onClick={() => pick(i)}><span>{text}</span>{state === 'is-right' && <b>Correct</b>}{state === 'is-wrong' && <b>Your answer</b>}</button>
          })}
        </div>
      </div>
      <div className={`foot verdict ${picked === null ? '' : picked === item.answer ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {picked !== null && <><p><b>{picked === item.answer ? ['That’s right.', 'That’s right.', 'Two in a row!', 'Three in a row!'][run] : 'Not quite, but now you know.'}</b> {item.why}</p><Button onClick={next}>{step === set.length - 1 ? 'See my result' : 'Next question'}</Button></>}
      </div>
    </>
  )
}
function Result({ s, act }: Props) {
  const tier = tierFor(s.score)
  const canBuy = s.level === 1 && !s.bought && s.coins >= goalCost(s)
  const saver = s.level === 1 && !s.bought
  const praise = ['Everyone starts somewhere. You still earned coins for trying.', 'You’ve made a start. Another quiz will feel easier.', 'Nicely done. You’re one answer away from Gold.', 'Full marks! You really know this.'][s.score]
  return (
    <Moment tone="navy" party={s.prefs.confetti && s.score >= 2} art={<Trophy tier={tier} />} title={`You earned ${TIERS[tier]}`} foot={saver ? <>
      {canBuy ? <Button onClick={() => act({ type: 'buyGoal' })}>{`${s.goal === 'Custom' ? 'Get' : 'Buy'} ${goalWords(s)}`}</Button> : <Button onClick={() => act({ type: 'go', screen: 'learn' })}>Continue</Button>}
      {canBuy && s.target < 2 ? <Button quiet onClick={() => act({ type: 'aimHigher' })}>{`Save for the ${TIERS[s.target + 1]} tier`}</Button> : <Button quiet onClick={() => act({ type: 'go', screen: 'home' })}>Back to my hills</Button>}
    </> : <Button onClick={() => act({ type: 'go', screen: s.market === 'handled' && s.level === 2 && s.assets.length ? 'portfolio' : 'learn' })}>Continue</Button>}>
      <p><b>{praise}</b></p>
      <ul className="facts"><li><small>Coins</small><strong>+{n(s.reward)}</strong></li><li><small>Right</small><strong>{s.last.right} of {s.last.total}</strong></li><li><small>Best run</small><strong>{s.last.best}</strong></li></ul>
      {saver && !canBuy && <p>You need {n(goalCost(s) - s.coins)} more for {goalWords(s)}.</p>}
      {canBuy && <p>You can keep your pledge now, or save for something better.</p>}
    </Moment>
  )
}
const Badge = ({ s, act }: Props) => (
  <Moment tone="blue" party={s.prefs.confetti} art={<Trophy tier={2} goal={s.goal} />} title="Pledge kept" foot={<><Button onClick={() => act({ type: 'go', screen: 'level2' })}>Go to Level 2</Button><Button quiet onClick={() => act({ type: 'newGoal' })}>Choose another goal</Button><Share text={`I kept my pledge and saved enough coins for ${goalWords(s)} in Tunga.`} /></>}>
    <p>{s.goal === 'Custom' ? <>You saved enough coins for {goalWords(s)}.</> : <>You bought {goalWords(s)} with coins you saved.</>} That earns you the <b lang="rw">Tunga</b> badge for keeping your pledge.</p>
    <Proverb id="effort" />
  </Moment>
)

/* ---------- Level 2 ---------- */
const LevelTwo = ({ s, act }: Props) => (
  <Moment tone="navy" art={<HillScene level={2} look={s.prefs.look} />} title="Now make your coins grow" foot={<Button onClick={() => act({ type: 'startLevel2' })}>Collect 1,500 coins</Button>}>
    <p>In Level 2 you buy assets that earn. You can borrow if you’re short, but you’ll need to pay it back.</p>
  </Moment>
)
function Invest({ s, act }: Props) {
  const has = s.assets.some((a) => a.id === s.picking)
  const gap = shortfall(s)
  const [comparing, setComparing] = useState(false)
  const ids = Object.keys(ASSETS) as AssetId[]
  return (
    <div className="with-tabs">
      <Page s={s} act={act} title="Choose an asset" back="home" coins foot={<Button disabled={has} onClick={() => act({ type: 'buyAsset' })}>{has ? 'You own this' : gap ? `Find ${n(gap)} more coins` : `Buy ${s.picking.toLowerCase()}`}</Button>}>
        <h1>What will you invest in?</h1>
        <div className="terms is-two" role="group" aria-label="View"><button aria-pressed={!comparing} onClick={() => setComparing(false)}>Pictures</button><button aria-pressed={comparing} onClick={() => setComparing(true)}>Compare</button></div>
        {comparing ? <div className="card compare">
          <table><thead><tr><th>Asset</th><th>Cost</th><th>A month</th><th>Pays back in</th></tr></thead><tbody>{ids.map((id) => (
            <tr key={id} className={s.picking === id ? 'is-on' : ''}><th scope="row"><button aria-pressed={s.picking === id} onClick={() => act({ type: 'pick', id })}>{id}</button></th><td>{n(ASSETS[id].cost)}</td><td>{n(ASSETS[id].plans[0][2])}</td><td>{paysBackIn(id)} months</td></tr>
          ))}</tbody></table>
          <p className="hint">All four can lose value. Owning different kinds spreads the risk.</p>
        </div> : <div className="asset-grid">
          {ids.map((id) => (
            <button key={id} aria-pressed={s.picking === id} onClick={() => act({ type: 'pick', id })}>
              <span className="asset-art"><AssetArt id={id} /></span>
              <b>{id}</b><Coins>{ASSETS[id].cost}</Coins>
              <small>{s.assets.some((a) => a.id === id) ? 'You own this' : `Earns about ${ASSETS[id].plans[0][2]} a month`}</small>
            </button>
          ))}
        </div>}
      </Page>
      <Tabs s={s} act={act} />
    </div>
  )
}
const Short = ({ s, act }: Props) => (
  <Page s={s} act={act} back="invest" title={s.picking} coins>
    <h1>You’re {n(shortfall(s))} coins short</h1>
    <Meter value={s.coins} max={ASSETS[s.picking].cost} label="Coins saved for this asset" />
    <div className="stack">
      <div className="option-card"><h2>Earn it</h2><p>Take quizzes and earn up to {quizReward(3, 2)} coins each time. It takes longer, but costs nothing.</p>
        <div className="tier-row"><span role="img" aria-label={`${s.tiers} of ${TIERS_NEEDED} tiers collected`}>{Array.from({ length: TIERS_NEEDED }, (_, i) => <Shield key={i} color={i < s.tiers ? 'var(--amber-500)' : 'var(--silver)'} inner={i < s.tiers ? 'var(--navy-900)' : 'var(--white)'} />)}</span><small>Collect {TIERS_NEEDED} quiz tiers for {n(TIER_BONUS)} extra coins</small></div><Button onClick={() => act({ type: 'go', screen: 'quiz' })}>Take a quiz</Button></div>
      <div className="option-card"><h2>Borrow it</h2>{s.loan ? <p>You already have a loan. Repay it before you take another.</p> : <><p>Get the asset today and repay the loan each month, with interest.</p><Button quiet onClick={() => act({ type: 'go', screen: 'loan' })}>See loan costs</Button></>}</div>
    </div>
  </Page>
)
export function LoanOffer({ s, act }: Props) {
  const [months, setMonths] = useState(6)
  const amount = shortfall(s)
  const q = quoteLoan(amount, months)
  const rent = ASSETS[s.picking].plans[0][2]
  const covers = rent >= q.payment
  return (
    <Page s={s} act={act} back="short" title="Loan" foot={<><Button disabled={!amount || !!s.loan} onClick={() => act({ type: 'borrow', months })}>{`Borrow ${n(amount)} coins`}</Button></>}>
      <h1>This loan will cost you {n(q.cost)} coins</h1>
      <div className="split" aria-hidden="true"><i style={{ flexGrow: amount }} /><i style={{ flexGrow: q.cost }} /></div>
      <Rows rows={[['You borrow', <Coins>{amount}</Coins>], ['Interest, 2% a month', <Coins>{q.cost}</Coins>], ['You repay in total', <Coins>{q.total}</Coins>]]} />
      <h2 id="term">Repay over</h2>
      <div className="terms" role="group" aria-labelledby="term">{LOAN_TERMS.map((m) => <button key={m} aria-pressed={m === months} onClick={() => setMonths(m)}>{m} months</button>)}</div>
      <div className={`callout ${covers ? 'is-good' : 'is-bad'}`} aria-live="polite">
        <b>{n(q.payment)} coins a month</b>
        <p>{covers ? `Your ${s.picking.toLowerCase()} should earn about ${n(rent)} a month, enough to cover this.` : `Your ${s.picking.toLowerCase()} should earn about ${n(rent)} a month. You’d need to find ${n(q.payment - rent)} more each month.`}</p>
      </div>
      <p className="hint">If you miss a payment, a 5% late fee is added to it.</p>
    </Page>
  )
}
function Plan({ s, act }: Props) {
  const [index, setIndex] = useState(0)
  const id = s.assets[s.assets.length - 1]?.id ?? 'Land'
  return (
    <Page s={s} act={act} title={`Your ${id.toLowerCase()}`} foot={<Button onClick={() => act({ type: 'plan', index })}>Start earning</Button>}>
      <div className="plan-art"><AssetArt id={id} /></div>
      <h1>How will it earn?</h1>
      <div className="stack">{ASSETS[id].plans.map(([title, note, monthly], i) => <Choice key={title} on={i === index} onClick={() => setIndex(i)} title={title} note={note} end={<span className="per"><Coins>{monthly}</Coins><small>a month</small></span>} />)}</div>
      {!s.incomeGoal && <p className="hint">Your Level 2 goal: earn {n(ASSETS[id].plans[index][2] * 4)} coins from your assets and repay any loan.</p>}
    </Page>
  )
}
function Portfolio({ s, act }: Props) {
  const done = levelDone(s)
  return (
    <div className="with-tabs">
      <Page s={s} act={act} title="My assets" coins foot={done
        ? <Button onClick={() => act({ type: 'go', screen: 'badge2' })}>Finish Level 2</Button>
        : s.market === 'down' ? <Button onClick={() => act({ type: 'go', screen: 'market' })}>Respond to the market</Button>
        : s.level === 2 ? <Button onClick={() => act({ type: 'nextMonth' })}>Go to next month</Button> : undefined}>
        <h1>{s.month ? `Month ${s.month}` : 'Ready to earn'}</h1>
        {s.note && <p className="note" key={s.note + s.month} role="status">{s.note}</p>}
        <section className="goal-box">
          <div><b>Income goal</b><span>{n(Math.min(s.earned, s.incomeGoal))} of {n(s.incomeGoal)}</span></div>
          <Meter value={s.earned} max={s.incomeGoal || 1} label="Income goal" />
        </section>
        <ul className="asset-list">{s.assets.map((a) => {
          const change = Math.round((a.value / ASSETS[a.id].cost - 1) * 100)
          return <li key={a.id}><span className="asset-art"><AssetArt id={a.id} /></span><span><b>{a.id}</b><small>Earns {a.income} a month</small></span><span className="per"><Coins>{a.value}</Coins>{change !== 0 && <small className={change < 0 ? 'down' : 'up'}>{change < 0 ? 'Down' : 'Up'} {Math.abs(change)}%</small>}</span></li>
        })}</ul>
        {s.loan && <section className="loan-box"><div><b>Loan left</b><Coins>{s.loan.left}</Coins></div><p>Next payment: {n(Math.min(s.loan.payment, s.loan.left))} coins</p><Button quiet disabled={s.coins < s.loan.left} onClick={() => act({ type: 'repay' })}>Repay it all now</Button></section>}
        {s.level === 2 && !done && <div className="links"><button onClick={() => act({ type: 'go', screen: 'quiz' })}>Take a quiz for coins</button><button onClick={() => act({ type: 'go', screen: 'invest' })}>Buy another asset</button></div>}
      </Page>
      <Tabs s={s} act={act} />
    </div>
  )
}
function Market({ s, act }: Props) {
  const [selling, setSelling] = useState(false)
  return (
    <Page s={s} act={act} title="Market news" coins>
      <h1>Prices fell by 20%</h1>
      <PriceChart worth={assetValue(s)} kind="fall" />
      <Proverb id="surprise" />
      <p>Tenants are paying less rent too. You only lose the money for good if you sell now.</p>
      <div className="stack">
        <div className="option-card"><h2>Learn and recover</h2><p>Get 2 of 3 answers right to bring rent back to normal and earn coins.</p><Button onClick={() => act({ type: 'go', screen: 'quiz' })}>Take the market quiz</Button></div>
        <div className="option-card"><h2>Hold on</h2><p>Keep your assets and wait. Prices may recover.</p><Button quiet onClick={() => act({ type: 'hold' })}>Keep my assets</Button></div>
        <div className="option-card"><h2>Sell an asset</h2><p>Take the lower price today. Any loan is repaid first.</p>
          {selling ? s.assets.map((a) => <Button key={a.id} quiet onClick={() => act({ type: 'sell', id: a.id })}>{`Sell ${a.id.toLowerCase()} for ${n(a.value)}`}</Button>) : <Button quiet onClick={() => setSelling(true)}>Choose what to sell</Button>}
        </div>
      </div>
    </Page>
  )
}
function Rise({ s, act }: Props) {
  const [selling, setSelling] = useState(false)
  const next = (Object.keys(ASSETS) as AssetId[]).find((id) => !s.assets.some((a) => a.id === id))
  return (
    <Page s={s} act={act} title="Market news" coins>
      <h1>Prices rose by 20%</h1>
      <PriceChart worth={assetValue(s)} kind="rise" />
      <p>A good moment to decide what comes next.</p>
      <div className="stack">
        <div className="option-card"><h2>Keep earning</h2><p>Hold your assets and collect rent every month.</p><Button onClick={() => act({ type: 'go', screen: 'portfolio' })}>Keep my assets</Button></div>
        {next && <div className="option-card"><h2>Reinvest</h2><p>Use your coins for a different kind of asset.</p><Button quiet onClick={() => { act({ type: 'pick', id: next }); act({ type: 'go', screen: 'invest' }) }}>See what I can buy</Button></div>}
        <div className="option-card"><h2>Sell while prices are high</h2><p>You get the full price, but the rent stops.</p>
          {selling ? s.assets.map((a) => <Button key={a.id} quiet onClick={() => act({ type: 'sell', id: a.id })}>{`Sell ${a.id.toLowerCase()} for ${n(a.value)}`}</Button>) : <Button quiet onClick={() => setSelling(true)}>Choose what to sell</Button>}
        </div>
      </div>
    </Page>
  )
}
const BadgeTwo = ({ s, act }: Props) => (
  <Moment tone="blue" party={s.prefs.confetti} art={<Trophy tier={2} />} title="Your wealth is growing" foot={<><Button onClick={() => act({ type: 'startLevel3' })}>Go to Level 3</Button>{s.assets.length < 4 && <Button quiet onClick={() => act({ type: 'diversify' })}>Add another kind of asset first</Button>}<Share text="My assets now earn for me in Tunga, and I owe nothing." /></>}>
    <p>You earned {n(s.earned)} coins from your assets, handled a falling market and owe nothing. That earns you the <b lang="rw">Bukungu</b> badge.</p>
    <Proverb id="pillars" />
  </Moment>
)

/* ---------- Level 3 ---------- */
function Leaderboard({ s, act }: Props) {
  const rank = rankOf(s)
  const all = [...RIVALS.map(([name, score], i) => ({ name: name as string, score: score as number, avatar: i % 6, me: false }))]
  all.splice(rank - 1, 0, { name: s.name.trim() || 'You', score: worth(s), avatar: s.avatar, me: true })
  const me = useRef<HTMLLIElement>(null)
  useEffect(() => { me.current?.scrollIntoView?.({ block: 'nearest' }) }, [])
  return (
    <div className="with-tabs board-screen">
      <TopBar title={s.region} act={act} />
      <div className="podium">{[1, 0, 2].map((i) => <div key={i} className={`place place-${i + 1}`}><Avatar id={all[i].avatar} /><b>{all[i].me ? 'You' : all[i].name}</b><Shield color="var(--gold)" inner="var(--blue-700)" /><span>{i + 1}</span></div>)}</div>
      <ol className="ranks" start={4}>{all.slice(3).map((p, i) => (
        <li key={p.name + i} ref={p.me ? me : undefined} className={p.me ? 'is-me' : ''}><span className="pos">{i + 4}</span><Avatar id={p.avatar} /><b>{p.me ? 'You' : p.name}</b><Coins>{p.score}</Coins><Shield color={TIER_COLORS[medalFor(i + 4)]} inner="var(--white)" /></li>
      ))}</ol>
      <div className="foot"><Button onClick={() => act({ type: s.deposited ? 'go' : 'claimMedal', screen: 'done' } as Action)}>{s.deposited ? 'See my deposit' : s.exchanged ? 'Turn my coins into francs' : `Collect my ${TIERS[medalFor(rank)]} medal`}</Button></div>
      <Tabs s={s} act={act} />
    </div>
  )
}
const Medal = ({ s, act }: Props) => (
  <Moment tone="navy" party={s.prefs.confetti} art={<Trophy tier={s.medal} />} title={`${TIERS[s.medal]} medal`} foot={<><Button onClick={() => act({ type: 'exchange' })}>{`Exchange for ${n(MEDAL_COINS[s.medal])} coins`}</Button><Button quiet onClick={() => act({ type: 'go', screen: 'home' })}>Keep it for now</Button><Share text={`I won a ${TIERS[s.medal]} medal in ${s.region} on Tunga.`} /></>}>
    <p>You finished number {rankOf(s)} in {s.region}. That also earns you the <b lang="rw">Intore</b> badge.</p>
    <Rows rows={(['Gold', 'Silver', 'Bronze'] as const).map((t, i) => [`${t} medal`, <Coins>{MEDAL_COINS[2 - i]}</Coins>])} />
  </Moment>
)
const Convert = ({ s, act }: Props) => {
  const out = depositable(s)
  return (
    <Page s={s} act={act} back="leaderboard" title="Your reward" coins foot={<><Button disabled={!out} onClick={() => act({ type: 'go', screen: s.linked ? 'deposit' : 'link' })}>Turn coins into francs</Button><Button quiet onClick={() => act({ type: 'go', screen: 'home' })}>Keep them as coins</Button></>}>
      <h1>{n(MEDAL_COINS[s.medal])} coins added</h1>
      <p>Your medal is now coins. Keep them in the game, or send them to your Bank of Kigali account as real money.</p>
      <Rows rows={[['Coins you can convert', <Coins>{out}</Coins>], ['Exchange rate', `1 coin = RWF ${COIN_TO_RWF}`], ['You would receive', `RWF ${n(out * COIN_TO_RWF)}`]]} />
      <p className="hint">Only coins from medals can become real money.</p>
    </Page>
  )
}
/** Asks BK for the link. In this prototype the bank's answer is simulated, and fails when there is no internet. */
function LinkBank({ s, act }: Props) {
  const online = useOnline()
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!busy) return
    const t = setTimeout(() => act({ type: 'set', patch: online ? { linked: true, linkFailed: false, screen: 'deposit' } : { linkFailed: true } }), 1300)
    return () => clearTimeout(t)
  }, [busy, online])
  useEffect(() => { if (s.linkFailed) setBusy(false) }, [s.linkFailed])
  const connect = () => { act({ type: 'set', patch: { linkFailed: false } }); setBusy(true) }
  if (s.linkFailed) return (
    <Page s={s} act={act} back="convert" title="Link your account" foot={<><Button onClick={connect}>Try again</Button><Button quiet onClick={() => act({ type: 'go', screen: 'home' })}>Keep my coins for now</Button></>}>
      <div className="link-up is-broken"><LogoMark /><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg><BankLogo /></div>
      <h1>We couldn’t reach Bank of Kigali</h1>
      <p>{online ? 'The bank didn’t answer in time.' : 'Your phone isn’t connected to the internet.'} Nothing was shared, and your account isn’t linked yet.</p>
      <Rows rows={[['Your coins are safe', <Coins>{s.coins}</Coins>], ['Ready to convert', <Coins>{depositable(s)}</Coins>]]} />
    </Page>
  )
  return <Page s={s} act={act} back="convert" title="Link your account" foot={<><Button disabled={busy} onClick={connect}>{busy ? 'Connecting to BK…' : 'Continue to BK App'}</Button><p className="hint">Prototype only. No real account is contacted.</p></>}>
    <div className="link-up"><LogoMark /><i aria-hidden="true" /><BankLogo /></div>
    <h1>Where should we send your money?</h1>
    <p>You’ll approve the link in the BK App. Tunga never asks for your PIN or password.</p>
    <h2>Tunga will be able to</h2>
    <ul className="ticks"><li>See your account name and last four digits</li><li>Send your reward to this account</li></ul>
    <h2>Tunga won’t be able to</h2>
    <ul className="ticks is-no"><li>See your balance or transactions</li><li>Take money from your account</li></ul>
  </Page>
}
const Deposit = ({ s, act }: Props) => {
  const rwf = depositable(s) * COIN_TO_RWF
  return (
    <Page s={s} act={act} back="link" title="Confirm deposit" foot={<Button onClick={() => act({ type: 'deposit' })}>{`Deposit RWF ${n(rwf)}`}</Button>}>
      <h1>RWF {n(rwf)}</h1>
      <Rows rows={[['From', <Coins>{depositable(s)}</Coins>], ['To', 'BK account ending 0482'], ['Fee', 'None'], ['Arrives', 'Today']]} />
      <p className="hint">Once deposited, francs can’t be turned back into coins.</p>
    </Page>
  )
}
/** The deposit is on its way. The player can wait here, or leave and be told when it arrives. */
function Sending({ s, act }: Props) {
  const online = useOnline()
  const steps: [string, string, 'is-done' | 'is-now' | ''][] = [
    ['Taken from your coins', `${n(s.deposited / COIN_TO_RWF)} coins`, 'is-done'],
    [online ? 'On its way to Bank of Kigali' : 'Waiting for internet', online ? 'This usually takes a few seconds' : 'We’ll send it when you’re back online', 'is-now'],
    ['In your account', 'BK account ending 0482', ''],
  ]
  return (
    <Page s={s} act={act} title="Your deposit" foot={<Button quiet onClick={() => act({ type: 'go', screen: 'home' })}>Back to my hills</Button>}>
      <h1>RWF {n(s.deposited)} is on its way</h1>
      <ol className="track">{steps.map(([title, note, state]) => <li key={note} className={state} aria-current={state === 'is-now' ? 'step' : undefined}><i>{state === 'is-done' && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 12.500l4.200 4.200L18.500 8" /></svg>}</i><b>{title}</b><small>{note}</small></li>)}</ol>
      <p>You don’t have to wait. Keep playing, and we’ll tell you when it arrives.</p>
    </Page>
  )
}
const Done = ({ s, act }: Props) => (
  <Moment tone="blue" party={s.prefs.confetti} art={<HillScene level={3} look={s.prefs.look} />} title={`RWF ${n(s.deposited)} is in your account`} foot={<><Button onClick={() => act({ type: 'go', screen: 'home' })}>Back to my hills</Button><Share text="I went from my first savings goal to a real deposit with Tunga." /></>}>
    <p>You saved for {goalWords(s)}, bought assets worth {n(assetValue(s))} coins and rode out a falling market.</p>
    <p lang="rw"><b>Buhoro buhoro ni rwo rugendo.</b></p>
  </Moment>
)

/* ---------- Rewards and settings ---------- */
function Mentor({ s, act }: Props) {
  const [at] = useState(s.mentored)
  const [picked, setPicked] = useState<number | null>(null)
  const item = ADVICE[at]
  if (!item) return (
    <Page s={s} act={act} back="badges" title="Mentor" foot={<Button onClick={() => act({ type: 'go', screen: 'home' })}>Back to my hills</Button>}>
      <h1>You’ve helped everyone</h1><p>No one is waiting for advice right now.</p><Proverb id="give" />
    </Page>
  )
  const right = picked === item.answer
  const pick = (i: number) => { if (picked !== null) return; setPicked(i); feel(i === item.answer ? 'right' : 'wrong', s.prefs) }
  return (
    <Page s={s} act={act} back="badges" title="Mentor" foot={picked === null ? undefined : <Button onClick={() => { act({ type: 'mentor', right }); act({ type: 'go', screen: 'badges' }) }}>{right ? `Collect ${MENTOR_REWARD} coins` : 'Try again later'}</Button>}>
      <div className="asker"><Avatar id={item.avatar} /><p><b>{item.who}</b>{item.says}</p></div>
      <h1>What would you say?</h1>
      <div className="options">{item.options.map((text, i) => {
        const state = picked === null ? '' : i === item.answer ? 'is-right' : i === picked ? 'is-wrong' : 'is-off'
        return <button key={text} className={`option ${state}`} aria-disabled={picked !== null} onClick={() => pick(i)}><span>{text}</span>{state === 'is-right' && <b>Good advice</b>}{state === 'is-wrong' && <b>Your answer</b>}</button>
      })}</div>
      <div aria-live="polite">{picked !== null && <><p>{item.why}</p>{right && <Proverb id="give" />}</>}</div>
      <p className="hint">{item.who} is an example player.</p>
    </Page>
  )
}
const Badges = ({ s, act }: Props) => {
  const all = Object.keys(BADGES) as BadgeId[]
  const streak = streakNow(s, dayKey())
  const next = all.find((id) => !s.badges.includes(id))
  return (
    <div className="with-tabs"><Page s={s} act={act} title="Rewards">
      <Quests s={s} act={act} />
      <h1>{s.badges.length} of {all.length} earned</h1>
      <Meter value={s.badges.length} max={all.length} label="Badges earned" />
      <p>{next ? `${streak > 1 ? `You’re on a ${streak}-day streak. ` : ''}Next up: ${BADGES[next].how.toLowerCase()}.` : 'You earned every badge. Your hills are proud of you.'}</p>
      <div className="option-card"><h2>Help a new player</h2><p>Give good advice and earn {MENTOR_REWARD} coins.</p><Button quiet onClick={() => act({ type: 'go', screen: 'mentor' })}>Be a mentor</Button></div>
      <ul className="badge-list">{all.map((id) => {
        const has = s.badges.includes(id)
        return <li key={id} className={has ? 'is-earned' : ''}><Shield color={has ? 'var(--gold)' : 'var(--silver)'} inner={has ? 'var(--navy-900)' : 'var(--white)'} /><span><b>{BADGES[id].name}</b><small>{BADGES[id].how}</small></span>{has && <em>Earned</em>}</li>
      })}</ul>
    </Page><Tabs s={s} act={act} /></div>
  )
}
export const Switch = ({ on, label, note, onChange }: { on: boolean; label: string; note: string; onChange: (on: boolean) => void }) => (
  <button className="switch" role="switch" aria-checked={on} onClick={() => onChange(!on)}><span><b>{label}</b><small>{note}</small></span><i /></button>
)
function Settings({ s, act }: Props) {
  const [sure, setSure] = useState(false)
  const set = (patch: Partial<State>) => act({ type: 'set', patch })
  const pref = (patch: Partial<Prefs>) => act({ type: 'prefs', patch })
  const p = s.prefs
  return (
    <Page s={s} act={act} back="home" title="Settings" foot={<Button onClick={() => act({ type: 'go', screen: 'home' })}>Done</Button>}>
      <h1>Make it yours</h1>
      <div className="avatar-row" role="group" aria-label="Choose an avatar">{AVATARS.map((label, i) => <button key={label} aria-label={label} aria-pressed={s.avatar === i} onClick={() => set({ avatar: i })}><Avatar id={i} /></button>)}</div>
      <label htmlFor="set-nick">Nickname</label>
      <input id="set-nick" placeholder="For example, Keza" value={s.name} maxLength={14} autoComplete="off" onChange={(e) => set({ name: e.target.value })} />
      <label htmlFor="set-region">Region</label>
      <Select id="set-region" value={s.region} options={REGIONS} onChange={(region) => set({ region })} />

      <h2 id="set-look">Your hills</h2>
      <div className="looks" role="group" aria-labelledby="set-look">{(Object.keys(LOOKS) as Look[]).map((k) => <button key={k} aria-pressed={p.look === k} onClick={() => pref({ look: k })}><HillScene level={1} look={k} /><span>{LOOKS[k]}</span></button>)}</div>
      <h2 id="set-daily">Quizzes a day</h2>
      <div className="terms" role="group" aria-labelledby="set-daily">{([1, 2, 3] as const).map((d) => <button key={d} aria-pressed={p.daily === d} onClick={() => pref({ daily: d })}>{['Easy, 1', 'Steady, 2', 'Strong, 3'][d - 1]}</button>)}</div>
      <h2 id="set-quiz">Quiz style</h2>
      <div className="terms is-two" role="group" aria-labelledby="set-quiz">{(['run', 'cards'] as const).map((q) => <button key={q} aria-pressed={p.quiz === q} onClick={() => pref({ quiz: q })}>{q === 'run' ? '3D run' : 'Simple cards'}</button>)}</div>
      <h2 id="set-text">Text size</h2>
      <div className="terms is-two" role="group" aria-labelledby="set-text">{(['normal', 'large'] as const).map((t) => <button key={t} aria-pressed={p.text === t} onClick={() => pref({ text: t })}>{t === 'normal' ? 'Normal' : 'Large'}</button>)}</div>
      <h2>Sound and celebrations</h2>
      <div className="card">
        <Switch on={p.sound} label="Sounds" note="Hear answers, coins and wins" onChange={(sound) => { pref({ sound }); feel('coin', { ...p, sound }) }} />
        <Switch on={p.vibrate} label="Vibration" note="On phones that support it" onChange={(vibrate) => { pref({ vibrate }); if (vibrate) feel('right', { ...p, sound: false, vibrate }) }} />
        <Switch on={p.confetti} label="Confetti" note="When you reach something big" onChange={(confetti) => pref({ confetti })} />
      </div>
      <h2>Start over</h2>
      <p>This clears your coins, assets and badges. Your settings stay.</p>
      {sure
        ? <div className="stack"><Button onClick={() => act({ type: 'reset' })}>Yes, clear my game</Button><Button quiet onClick={() => setSure(false)}>Keep my game</Button></div>
        : <Button quiet onClick={() => setSure(true)}>Start over</Button>}
    </Page>
  )
}

export const SCREENS: Record<Screen, (p: Props) => ReactNode> = {
  welcome: Welcome, profile: Profile, goal: GoalPick, tier: TierPick, pledge: Pledge, home: Home, quiz: QuizScreen, result: Result, badge: Badge,
  level2: LevelTwo, invest: Invest, short: Short, loan: LoanOffer, plan: Plan, portfolio: Portfolio, market: Market, badge2: BadgeTwo,
  leaderboard: Leaderboard, medal: Medal, link: LinkBank, deposit: Deposit, done: Done, learn: Learn, badges: Badges, settings: Settings, rise: Rise, convert: Convert, mentor: Mentor, sending: Sending,
}
