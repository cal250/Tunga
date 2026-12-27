/* The design system as Figma needs it: boards that explain, and pieces that become components. */
import type { CSSProperties, ReactNode } from 'react'
import { AVATARS, Avatar, PatternHill, Shield } from '../src/art'
import { BankLogo, Logo, LogoMark, LogoPair } from '../src/logo'
import { Gaju } from '../src/mascot'
import { GoalArt } from '../src/photos'
import { Button } from '../src/motion'
import { PriceChart } from '../src/app/chart'
import { Access, Checklist, Decisions, MotionSpecs, Numbers, ScreenMap, States } from '../src/app/handoff'
import { Dock } from '../src/app/dock'
import { initial } from '../src/app/game'
import type { State } from '../src/app/game'
import { RewardBasket } from '../src/app/learn'
import { Choice, Switch } from '../src/app/screens'

const no = () => {}
const COLORS: [string, string, string, string][] = [
  ['Blue 700', '#034EA2', 'Main buttons, the logo', '8.1 on white'], ['Blue 500', '#1E6AC0', 'Sky, top of headers', '5.3 on white'], ['Blue 300', '#6FA8E6', 'Far hills', 'Decoration only'], ['Blue 100', '#E6EEF6', 'Second buttons', 'Background'], ['Navy 900', '#0A2549', 'Headings, medals', '15.4 on white'],
  ['Amber 500', '#F2B145', 'Coins, progress, rewards', 'Use navy text'], ['Good', '#17734A', 'Right answers, gains', '5.8 on white'], ['Bad', '#A83A24', 'Wrong answers, losses', '6.4 on white'], ['Ink', '#2A2F4E', 'Body text', '13 on white'], ['Silver', '#C5D0E7', 'Silver tier, borders', 'Decoration only'],
]
const lum = (h: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (h: string) => (1.05 / (lum(h) + 0.05)).toFixed(1)
const FLOW: [string, string, string[]][] = [
  ['Save', '#034EA2', ['Profile', 'Goal', 'Tier', 'Pledge', 'Lesson', 'Coins', 'Reach the goal']],
  ['Invest', '#1B7F53', ['Compare', 'Quiz or loan', 'Buy', 'Earn rent', 'Prices move', 'Decide', 'Repay']],
  ['Grow', '#B84A26', ['Ranking', 'Medal', 'Coins', 'Link BK', 'Deposit', 'Celebrate']],
]
const Board = ({ name, title, intro, children }: { name: string; title: string; intro: string; children: ReactNode }) => <section className="cut spec" aria-label={name}><header><h1>{title}</h1><p>{intro}</p></header>{children}</section>
const Set = ({ name, children, dark, w }: { name: string; children: ReactNode; dark?: boolean; w?: number }) => <div className={`cut set phone ${dark ? 'is-dark' : ''}`} aria-label={name} style={{ '--w': w ? `${w}px` : 'auto' } as CSSProperties}>{children}</div>
const P = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => <div className="piece" style={style}>{children}</div>
const at = (screen: State['screen'], level: 1 | 2 | 3): State => ({ ...initial, screen, level, assets: level > 1 ? [{ id: 'Home', value: 5000, income: 480 }] : [] })
const Star = ({ className, icon }: { className: string; icon: string }) => <span className={`node ${className}`} style={/is-open/.test(className) ? ({ '--c': '#034ea2', '--lip': '#02336b' } as CSSProperties) : undefined}><svg viewBox="0 0 24 24" className={icon.startsWith('M12 4') ? 'is-solid' : ''}><path d={icon} /></svg></span>
const STAR = 'M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500L12 16.300 7 19l1.100-5.500L4 9.700 9.600 9Z'
const save = { '--c': '#034ea2', '--lip': '#02336b' } as CSSProperties
const Quest = ({ n, need, text, coins, state }: { n: number; need: number; text: string; coins: number; state: string }) => <section className="quests one"><ul><li className={state}><RewardBasket open={state === 'is-taken'} /><div><b>{text}</b><div className="quest-bar"><i style={{ width: `${(n / need) * 100}%` }} /><span>{n} / {need}</span></div></div><button>{state === 'is-taken' ? <Shield color="var(--gold)" /> : `+${coins}`}</button></li></ul></section>
const Field = ({ value, hint }: { value: string; hint?: boolean }) => <div><label>Nickname</label><div className={`fake-input ${hint ? 'is-hint' : ''}`}>{value}</div></div>
const REGIONS = ['Kigali City', 'Northern Province', 'Southern Province', 'Eastern Province', 'Western Province']
const Box = ({ open }: { open?: boolean }) => <div className={`select ${open ? 'is-open' : ''}`}><button className="select-box"><span>Kigali City</span><svg viewBox="0 0 24 24"><path d={open ? 'M6 14.500l6-6 6 6' : 'M6 9.500l6 6 6-6'} /></svg></button>{open && <ul className="select-list still">{REGIONS.map((r, i) => <li key={r} aria-selected={!i} className={i ? '' : 'is-at'}>{r}{!i && <svg viewBox="0 0 24 24"><path d="M12 3l7 9-7 9-7-9Z" /></svg>}</li>)}</ul>}</div>
const Verdict = ({ good }: { good?: boolean }) => <div className={`lesson-foot ${good ? 'is-good' : 'is-bad'}`}><div className="lesson-word"><Gaju mood={good ? 'happy' : 'oops'} /><div><h2>{good ? 'Well done!' : 'Not quite, but now you know'}</h2><p>{good ? 'What you save first can’t be spent by accident.' : <><b>RWF 5,000.</b> 10% is one part in ten.</>}</p></div></div><Button>Continue</Button></div>

export default function Sheet() {
  return <>
    <section className="cut cover" aria-label="Cover">
      <div className="cover-text"><Logo light /><h1>A money game for Bank of Kigali</h1><p>Players save, invest and borrow with coins, in a world built from Rwandan culture.</p><div className="cover-bank"><BankLogo /><span>BK Digital Banking<br />Product design exercise</span></div></div>
      <Gaju mood="cheer" /><PatternHill />
    </section>
    <Board name="1 Player journey" title="Player journey" intro="Three levels, one habit: learn, decide, see the result. Each level opens when the one before it is finished.">
      <div className="flow">{FLOW.map(([n, c, steps], i) => <div key={n} className="flow-row"><h2 style={{ color: c }}>Level {i + 1}<br />{n}</h2><ol>{steps.map((s) => <li key={s} style={{ background: c }}>{s}</li>)}</ol></div>)}</div>
    </Board>
    <Board name="2 Logo" title="Logo" intro="The symbol is the T of Tunga, a person with raised arms, and the horns of the Inyambo. The smaller letters are Arima Bold, tucked under the arm.">
      <div className="logos"><div><Logo /></div><div className="on-navy"><Logo light /></div><div className="on-blue"><LogoMark body="#fff" /></div><div><LogoPair /></div><div className="on-navy"><LogoPair light /></div></div>
      <ul className="notes"><li>Never write “Tunga” beside the symbol. It is already the first letter.</li><li>Keep space around it equal to the size of the head.</li><li>Tunga comes first. Bank of Kigali follows after a thin line.</li></ul>
    </Board>
    <Board name="3 Color" title="Color" intro="Blue and amber follow Bank of Kigali. Amber always means a reward. Green and red always come with words.">
      <div className="swatches">{COLORS.map(([n, h, use, note]) => <div key={n}><i style={{ background: h }} /><b>{n}</b><span>{h}</span><p>{use}</p><small>{/on white/.test(note) ? `${ratio(h)} to 1 on white` : note}</small></div>)}</div>
    </Board>
    <Board name="4 Type" title="Type" intro="Outfit for headings and numbers, Figtree for reading. They stand in for BK’s Bicyclette and Sofia Pro.">
      <div className="types">{[['Build your wealth', 't-hero', 'Website headline', 'Outfit SemiBold, 108'], ['What do you want first?', 't-h1', 'Screen title', 'Outfit SemiBold, 30 / 34'], ['Earn it', 't-h2', 'Card title', 'Outfit SemiBold, 19 / 25'], ['Learn to save, invest and borrow with coins first.', 't-body', 'Body', 'Figtree Regular, 16 / 24'], ['Earns 480 a month', 't-small', 'Supporting text', 'Figtree Regular, 14 / 21']].map(([t, c, use, spec]) => <div key={c}><span className={c}>{t}</span><p><b>{use}</b><br />{spec}</p></div>)}</div>
    </Board>
    <Board name="5 Rules" title="Rules" intro="Keep these and new screens will feel like Tunga.">
      <div className="rules">{[['Touch', 'Nothing smaller than 44 px. Main buttons are 52 px tall with a 4 px edge that sinks when pressed.'], ['Space', '20 px side margins, 12 px between cards, 16 px inside them.'], ['Corners', '12 px cards, 14 px buttons and answers, 20 px sheets.'], ['Words', 'Say what happens: “Borrow 3,500 coins”, not “Submit”.'], ['Feedback', 'Every answer gets a color, a word and a reason. Mistakes never cost coins.'], ['Motion', 'Screens slide the way the hill travels, in 440 ms. Turn it all off when the phone asks for less motion.']].map(([t, d]) => <div key={t}><h2>{t}</h2><p>{d}</p></div>)}</div>
    </Board>

    <Board name="6 Handoff, screen map" title="Screen map" intro="Every screen, what the player does there, and where it leads."><div className="two"><ScreenMap /></div></Board>
    <Board name="7 Handoff, behavior" title="Behavior" intro="States, movement and access. Everything here works in the prototype. The bank’s answers are simulated."><h2>States</h2><States /><h2>Motion</h2><MotionSpecs /><h2>Accessibility</h2><Access /></Board>
    <Board name="8 Handoff, numbers and decisions" title="Numbers and decisions" intro="Starting values to test with BK, what still needs an answer, and where to begin."><h2>Game numbers</h2><Numbers /><h2>Decisions for BK</h2><Decisions /><h2>Where to start, in this order</h2><Checklist /></Board>

    <Set name="Price graph" w={350}><P><PriceChart worth={4000} kind="fall" /></P><P><PriceChart worth={6720} kind="rise" /></P></Set>
    <Set name="Button" w={350}><P><Button>Start a lesson</Button></P><P><Button quiet>Back to my hills</Button></P><P><Button disabled>Continue</Button></P><P><div className="moment is-blue bare"><Button>Go to Level 2</Button></div></P><P><div className="moment is-blue bare"><Button quiet>Keep it for now</Button></div></P></Set>
    <Set name="Answer" w={350}><P><button className="tap">RWF 15,000</button></P><P><button className="tap is-on">RWF 15,000</button></P><P><button className="tap is-right">RWF 15,000</button></P><P><button className="tap is-wrong">RWF 15,000</button></P></Set>
    <Set name="Choice card" w={350}><P><Choice on={false} onClick={no} media={<GoalArt id="Phone" />} title="Phone" note="From 200 coins" /></P><P><Choice on onClick={no} media={<GoalArt id="Phone" />} title="Phone" note="From 200 coins" /></P></Set>
    <Set name="Bottom bar" w={390}>{([['home', 1], ['learn', 1], ['portfolio', 2], ['leaderboard', 3], ['badges', 3]] as const).map(([s, l]) => <P key={s}><div className="tab-room"><Dock s={at(s, l)} act={no} /></div></P>)}</Set>
    <Set name="Path place"><P><span style={save}><Star className="is-lesson is-open" icon={STAR} /></span></P><P><span className="spot is-now" style={save}><Star className="is-lesson is-open" icon={STAR} /></span></P><P><Star className="is-done" icon="M5.500 12.500l4.200 4.200L18.500 8" /></P><P><Star className="is-locked" icon="M7 11h10v8H7zM9 11V8.500a3 3 0 0 1 6 0V11" /></P><P><span className="node is-chest"><RewardBasket /></span></P><P><span className="node is-chest"><RewardBasket open /></span></P></Set>
    <Set name="Quest" w={350}><P><Quest n={1} need={2} text="Finish 2 lessons" coins={20} state="" /></P><P><Quest n={2} need={2} text="Finish 2 lessons" coins={20} state="is-ready" /></P><P><Quest n={2} need={2} text="Finish 2 lessons" coins={20} state="is-taken" /></P></Set>
    <Set name="Feedback" w={390}><P><Verdict good /></P><P><Verdict /></P></Set>
    <Set name="Dropdown" w={350}><P><Box /></P><P><Box open /></P></Set>
    <Set name="Text field" w={350}><P><Field hint value="For example, Keza" /></P><P><Field value="Keza" /></P></Set>
    <Set name="Switch" w={350}><P><Switch on label="Sounds" note="Hear answers, coins and wins" onChange={no} /></P><P><Switch on={false} label="Sounds" note="Hear answers, coins and wins" onChange={no} /></P></Set>
    <Set name="Gaju">{(['happy', 'cheer', 'think', 'oops'] as const).map((m) => <P key={m} style={{ width: 180 }}><Gaju mood={m} /></P>)}</Set>
    <Set name="Shield">{(['gold', 'silver', 'bronze'] as const).map((c) => <P key={c} style={{ width: 90 }}><Shield color={`var(--${c})`} /></P>)}<P style={{ width: 90 }}><Shield color="var(--silver)" inner="var(--white)" /></P></Set>
    <Set name="Avatar">{AVATARS.map((a, i) => <P key={a} style={{ width: 88 }}><Avatar id={i} /></P>)}</Set>
    <Set name="Logos"><P><Logo /></P><P><div className="on-navy"><Logo light /></div></P><P><span className="mark-box"><LogoMark /></span></P><P><BankLogo /></P></Set>
  </>
}
