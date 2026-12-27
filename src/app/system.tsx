/* Living documentation: every example below is the component the app really uses. */
import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/outfit'
import '@fontsource-variable/figtree'
import '../tokens.css'
import '../styles.css'
import './app.css'
import './system.css'
import { AVATARS, Avatar, HillScene, PatternHill, Shield } from '../art'
import { Logo, LogoMark, LogoPair } from '../logo'
import { Gaju } from '../mascot'
import { Button, Digits } from '../motion'
import { AssetArt, GoalArt } from '../photos'
import { PriceChart } from './chart'
import { CheerCard } from './cheer'
import { FIXTURES } from './fixtures'
import { initial } from './game'
import { Access, Checklist, Decisions, MotionSpecs, Numbers, ScreenMap, Sizes, States } from './handoff'
import { Select } from './select'
import { Choice, Coins, Meter, Moment, Proverb, Rows, Share, Switch, Tabs, TopBar } from './screens'

const COLORS: [string, string][] = [
  ['--blue-700', 'Main buttons, selected items'], ['--blue-500', 'Sky, top of the header'], ['--blue-300', 'Far hills'], ['--blue-100', 'Second buttons, tracks'], ['--blue-50', 'Selected cards'],
  ['--navy-900', 'Headings, medal screens'], ['--ink', 'Body text'], ['--ink-soft', 'Supporting text'], ['--amber-500', 'Coins, progress, rewards'], ['--good', 'Right answers, gains'], ['--bad', 'Wrong answers, losses'], ['--silver', 'Silver tier, borders'], ['--bronze', 'Bronze tier'],
]
const TYPE: [string, string, string][] = [['Screen title', 'phone-h1', 'Outfit 600, 30/34'], ['Card title', 'phone-h2', 'Outfit 600, 19/25'], ['Body', 'phone-p', 'Figtree 400, 16/24'], ['Supporting', 'phone-small', 'Figtree 400, 14/21']]
const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
const nothing = () => {}
const state = FIXTURES.find((f) => f.id === 'portfolio')!.state

const hex = (c: string) => { const p = c.match(/[\d.]+/g)?.map(Number) ?? []; return p.length < 3 || p[3] === 0 ? '' : '#' + p.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('') }
const named = (c: string) => { const h = hex(c); if (!h) return ''; const t = COLORS.find(([v]) => css(v).toLowerCase() === h); return h === '#ffffff' ? 'White' : t ? `${t[0].slice(2)} (${h.toUpperCase()})` : h.toUpperCase() }
const px = (v: string) => `${Math.round(parseFloat(v) * 10) / 10}`
/** Reads the real size, space, type and color of a part from its live example. */
function measure(el: HTMLElement): [string, string][] {
  const c = getComputedStyle(el), label = [el, ...el.querySelectorAll<HTMLElement>('*')].find((e) => [...e.childNodes].some((x) => x.nodeType === 3 && x.textContent!.trim()) && !e.matches('.sr-only')), t = label && getComputedStyle(label)
  const out: [string, string][] = [['Height', `${Math.round(el.getBoundingClientRect().height)} px`]]
  if (parseFloat(c.borderTopLeftRadius)) out.push(['Corners', /%/.test(c.borderTopLeftRadius) ? 'Round' : `${px(c.borderTopLeftRadius)} px`])
  if (parseFloat(c.paddingLeft)) out.push(['Inside space', parseFloat(c.paddingTop) ? `${px(c.paddingTop)} px top, ${px(c.paddingLeft)} px sides` : `${px(c.paddingLeft)} px sides`])
  if (parseFloat(c.borderTopWidth) && named(c.borderTopColor)) out.push(['Border', `${px(c.borderTopWidth)} px, ${named(c.borderTopColor)}`])
  if (named(c.backgroundColor)) out.push(['Fill', named(c.backgroundColor)])
  if (t) out.push(['Text', `${t.fontFamily.split(',')[0].replace(/["']| Variable/g, '')} ${t.fontWeight}, ${px(t.fontSize)} px, ${named(t.color)}`])
  return out
}
function Item({ name, use, states, of, children, on }: { name: string; use: string; states: string; of?: string; children: ReactNode; on?: 'blue' | 'navy' }) {
  const demo = useRef<HTMLDivElement>(null)
  const [spec, setSpec] = useState<[string, string][]>([])
  useLayoutEffect(() => { void document.fonts.ready.then(() => { const el = of && demo.current?.querySelector<HTMLElement>(of); if (el) setSpec(measure(el)) }) }, [of])
  return (
    <article className="ds-item">
      <div className="ds-text"><h3>{name}</h3><p>{use}</p><dl><dt>Versions</dt><dd>{states}</dd>{spec.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
      <div className={`ds-demo phone ${on ? `on-${on}` : ''}`} ref={demo}>{children}</div>
    </article>
  )
}
function LiveSwitch() { const [on, set] = useState(true); return <div className="card"><Switch on={on} label="Sounds" note="Hear answers, coins and wins" onChange={set} /></div> }
function LiveSelect() { const [region, set] = useState('Kigali City'); return <div><label htmlFor="ds-region">Region</label><Select id="ds-region" value={region} options={['Kigali City', 'Northern Province', 'Southern Province', 'Eastern Province', 'Western Province']} onChange={set} /></div> }
function LiveChoice() {
  const [at, set] = useState(0)
  return <div className="stack">{(['Phone', 'Clothes'] as const).map((g, i) => <Choice key={g} on={at === i} onClick={() => set(i)} media={<GoalArt id={g} />} title={g} note={`From ${[200, 150][i]} coins`} />)}</div>
}

const FILES = import.meta.glob('../../brand/*.svg', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const tidy = (p: string) => { const t = p.split('/').pop()!.replace('.svg', '').replace(/-/g, ' '); return (t[0].toUpperCase() + t.slice(1)).replace('kigali', 'Kigali') }
/** Colors, type and sizes in one file that design and code tools can read. */
const saveTokens = () => {
  const data = { color: Object.fromEntries(COLORS.map(([v, use]) => [v.slice(2), { value: css(v), type: 'color', description: use }])), type: Object.fromEntries(TYPE.map(([name, , spec]) => [name, { value: spec, type: 'typography' }])), size: { 'control corner': { value: '8px' }, 'card corner': { value: '12px' }, 'button corner': { value: '14px' }, 'sheet corner': { value: '20px' }, 'side margin': { value: '20px' }, 'card gap': { value: '12px' }, 'touch target': { value: '44px' } } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = 'tunga-design-values.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const Downloads = () => <ul className="ds-files">{Object.entries(FILES).map(([p, url]) => <li key={p}><a href={url} download={p.split('/').pop()}><span className={/white/.test(p) ? 'is-dark' : ''}><img src={url} alt="" /></span>{tidy(p)}</a></li>)}<li><button onClick={saveTokens}><span><b>{'{ }'}</b></span>Colors, type and sizes</button></li></ul>

const FLOW: [string, string[]][] = [
  ['Level 1, Beginner', ['Profile', 'Goal', 'Tier', 'Pledge', 'Quiz', 'Tier and coins', 'Buy, or aim higher', 'New goal or Level 2']],
  ['Level 2, Intermediate', ['Compare assets', 'Quiz or loan', 'Invest', 'Rental or income goal', 'Prices fall or rise', 'Quiz, hold or sell', 'Diversify or Level 3']],
  ['Level 3, Advanced', ['Regional ranking', 'Medal', 'Medal to coins', 'Link BK account', 'Deposit francs', 'Celebrate']],
]

createRoot(document.getElementById('root')!).render(
  <main className="ds wrap">
    <header><a className="logo" href="/"><LogoPair /></a><h1>Design system</h1><p>The colors, type and parts that make up the app. Each example and measurement comes from the real app, so this page is always up to date.</p><nav className="ds-nav" aria-label="On this page">{[['#foundations', 'Foundations'], ['#components', 'Components'], ['#handoff', 'Handoff'], ['#downloads', 'Downloads']].map(([h, t]) => <a key={h} href={h}>{t}</a>)}</nav></header>

    <section id="foundations"><h2>Player journey</h2>{FLOW.map(([level, steps]) => <div className="ds-flow" key={level}><h3>{level}</h3><ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol></div>)}</section>

    <section><h2>Logo</h2><p>The symbol is the T of Tunga, a person with raised arms, and the horns of the Inyambo. In Rwandan dance, women raise their arms to echo those horns. The other letters are Arima Bold, two thirds of the size, and sit under the raised arm. They are navy on light backgrounds and gold on dark ones, so the T always leads.</p><div className="ds-logos"><span><Logo /></span><span className="is-dark"><Logo light /></span><span className="ds-icon"><LogoMark body="var(--white)" /></span><span><LogoMark body="var(--navy-900)" head="var(--navy-900)" /></span></div><p>The symbol is already the first letter, so never write “Tunga” beside it. Use the symbol alone only for app icons and very small places. Leave space around the logo equal to the size of the head. Never stretch it, tilt it or change its colors, and use the one-color version when printing in black.</p><div className="ds-logos"><span><LogoPair /></span><span className="is-dark"><LogoPair light /></span></div><p>With Bank of Kigali, Tunga comes first and the bank’s logo follows after a thin line. Use the bank’s logo exactly as supplied, in BK blue or white.</p></section>

    <section><h2>Gaju</h2><p>An Inyambo calf who guides the player. Gaju explains, encourages and celebrates, and never scolds.</p><div className="ds-gaju">{(['happy', 'cheer', 'think', 'oops'] as const).map((m) => <figure key={m}><Gaju mood={m} /><figcaption>{{ happy: 'Guiding', cheer: 'Celebrating', think: 'Wondering', oops: 'After a wrong answer' }[m]}</figcaption></figure>)}</div></section>

    <section><h2>Color</h2><p>Blues and amber follow Bank of Kigali’s website and app.</p><ul className="ds-colors">{COLORS.map(([name, use]) => <li key={name}><i style={{ background: `var(${name})` }} /><b>{name.slice(2)}</b><code>{css(name)}</code><small>{use}</small></li>)}</ul></section>

    <section><h2>Type</h2><p>Outfit stands in for BK’s Bicyclette, and Figtree for Sofia Pro.</p><div className="ds-type phone">{TYPE.map(([name, cls, spec]) => <div key={name}><span className={cls}>{name}</span><code>{spec}</code></div>)}</div></section>

    <section><h2>Shape and space</h2><Rows rows={[['Control corners', '8px'], ['Card corners', '12px'], ['Sheet corners', '20px, top only'], ['Side margin', '20px'], ['Space between cards', '12px'], ['Smallest touch target', '44px']]} /></section>

    <section id="components"><h2>Components</h2><p>Sizes are for a phone 390 px wide. Parts fill the width of the screen, less 20 px on each side.</p>
      <Item name="Button" use="One main action per screen. Use the quiet style for the second choice. On full-color screens the main button turns amber." states="Main, quiet, not available, and amber on full-color screens" of=".button"><div className="stack"><Button onClick={nothing}>Take a quiz</Button><Button quiet onClick={nothing}>Back to my hills</Button><Button disabled onClick={nothing}>You own this</Button></div></Item>
      <Item name="Choice" use="Pick one from a short list, such as a goal, tier or rental plan." states="Not selected, selected" of=".choice"><LiveChoice /></Item>
      <Item name="Dropdown" use="Pick one from five or more short options. For fewer, use Choice so every option can be seen at once." states="Closed, open, opening upwards when space is short" of=".select-box"><LiveSelect /></Item>
      <Item name="Quiz answer" use="Shows the result in words as well as color, so it never depends on color alone." states="Before answering, right, wrong, faded" of=".option"><div className="stack"><button className="option"><span>Before you answer</span></button><button className="option is-right"><span>The right answer</span><b>Correct</b></button><button className="option is-wrong"><span>A wrong choice</span><b>Your answer</b></button></div></Item>
      <Item name="Coins and counter" use="Every amount of game money has the coin beside it. The counter rolls when a balance changes." states="Small amount, large balance"><div className="ds-row"><Coins>{1500}</Coins><strong className="ds-big"><Digits value={2450} /></strong></div></Item>
      <Item name="Meter" use="Progress towards a pledge, income goal or set of badges." states="0 to 100%" of=".meter"><Meter value={60} max={100} label="Example progress" /></Item>
      <Item name="Shield" use="One shape for tiers, medals and badges, based on Rwandan shields. Silver outline means not earned yet." states="Gold, silver, bronze, not earned"><div className="ds-row">{['gold', 'silver', 'bronze'].map((c) => <Shield key={c} color={`var(--${c})`} />)}<Shield color="var(--silver)" inner="var(--white)" /></div></Item>
      <Item name="Price graph" use="Shows what the player’s assets were worth over 30 days. The colored gap is the gain or loss since the start, and the gold diamond marks the day being read. Slide a finger or use the arrow keys." states="Falling, rising, reading one day" of=".price"><PriceChart worth={4000} kind="fall" /></Item>
      <Item name="Rows" use="Facts and amounts, one per line. Always used for loan costs and deposits." states="Text or coins on the right" of=".rows > div"><div className="card"><Rows rows={[['You borrow', <Coins>{3500}</Coins>], ['You repay in total', <Coins>{3920}</Coins>]]} /></div></Item>
      <Item name="Switch" use="Turns a setting on or off at once, with no save button." states="On, off" of=".switch"><LiveSwitch /></Item>
      <Item name="Top bar" use="Screen title in the middle, back on the left, coins on the right." states="With or without back button and coins" of=".topbar" on="blue"><TopBar title="Loan" back="short" act={nothing} coins={1500} /></Item>
      <Item name="Tab bar" use="Five places, like the BK App. The edge rises into a hill under the current tab, and travels when the tab changes. A small lock shows what opens later, and tapping it says how. A number on Rewards means coins are ready to collect." states="Current, available, locked, with a number" of=".tabbar"><Tabs s={{ ...state, screen: 'portfolio' }} act={nothing} /></Item>
      <Item name="Proverb" use="A short saying at a turning point. Each one matches the money lesson beside it." states="Effort, surprise, pillars, give" of=".proverb"><Proverb id="effort" /></Item>
      <Item name="Share" use="Opens the phone’s share menu, or copies a message on a computer. Never shares amounts of real money." states="Ready, copied, not available" of=".share"><Share text="An example message from the Tunga design system." /></Item>
      <Item name="Moment" use="Full-color screen for a badge, medal or new level. Keep these for real achievements." states="Blue or navy, with or without confetti"><div className="ds-screen"><Moment tone="blue" art={<Shield color="var(--gold)" inner="var(--blue-700)" />} title="Pledge kept" foot={<Button onClick={nothing}>Go to Level 2</Button>}><p>You bought a phone with coins you saved.</p></Moment></div></Item>
      <Item name="Congratulations card" use="Collects everything just achieved into one card, so the player is never stopped twice." states="One or more achievements, with or without coins" of=".cheer-card"><div className="ds-screen" inert><CheerCard live={false} act={nothing} s={{ ...initial, name: 'Aline', prefs: { ...initial.prefs, confetti: false }, cheers: [{ badge: 'perfect', title: 'Full marks', text: 'Three out of three. You really know this.' }] }} /></div></Item>
    </section>

    <section><h2>Pictures</h2>
      <Item name="Hills" use="The player’s home. Assets appear on it as they are bought, and the player picks day, sunset or night." states="Levels 1 to 3, in day, sunset or night"><div className="ds-hill"><HillScene level={3} /></div></Item>
      <Item name="Pattern hill" use="Imigongo-style band laid over the bottom of a photo." states="One version, stretched to the width"><div className="ds-band"><PatternHill /></div></Item>
      <Item name="Asset photos" use="Real photos for things a player can own or save for." states="Land, car, home, apartments. Crop to 3 by 2"><div className="ds-photos">{(['Land', 'Car', 'Home', 'Apartments'] as const).map((id) => <span key={id}><AssetArt id={id} /></span>)}</div></Item>
      <Item name="Avatars" use="Six to choose from. Drawn, so no real person’s face is used." states="Six people" of=".avatar"><div className="ds-row">{AVATARS.map((a, i) => <Avatar key={a} id={i} />)}</div></Item>
    </section>

    <section><h2>Rules for new parts</h2><ul className="ds-rules"><li>Use the color and spacing names above, never a new hex value.</li><li>Every action answers at once: a color, a word and, if sound is on, a short tone.</li><li>Say what a button does: “Borrow 3,500 coins”, not “Submit”.</li><li>Show the cost of a loan before the amount a player can get.</li><li>Leave out movement for people who turn motion off on their device.</li></ul></section>

    <section id="handoff" className="ds-hand"><h2>Handoff</h2><p>What a developer needs to build Tunga, beyond the parts above.</p>
      <div className="ds-group"><h3>Where to start</h3><Checklist /></div>
    </section>
    <section><h2>Screen map</h2><p>Select a name to open the live screen.</p><ScreenMap links /></section>
    <section><h2>States</h2><p>Everything here works in the prototype. To see the offline line, turn off your internet while playing.</p><States /></section>
    <section><h2>Motion</h2><MotionSpecs /></section>
    <section><h2>Screen sizes</h2><Sizes /></section>
    <section><h2>Accessibility</h2><Access /></section>
    <section><h2>Game numbers</h2><p>These are starting values to test and adjust with BK.</p><Numbers /></section>
    <section><h2>Decisions for BK</h2><p>These need an answer before the real app is built.</p><Decisions /></section>
    <section id="downloads"><h2>Downloads</h2><p>SVG files stay sharp at any size.</p><Downloads /></section>
  </main>,
)
