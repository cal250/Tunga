/* Everything a developer needs beyond the parts themselves. Game numbers come straight from the rules, so they stay right. */
import type { ReactNode } from 'react'
import { ASSETS, BADGES, COIN_TO_RWF, DAILY_BONUS, GOALS, LOAN_TERMS, MEDAL_COINS, MENTOR_REWARD, RATE, RUN_MAX, TIERS, TIERS_NEEDED, TIER_BONUS, quizReward } from './game'
import { QUESTS, UNITS } from './path'

const n = (x: number) => x.toLocaleString('en')
export const Table = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => (
  <div className="ds-table"><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, k) => (k ? <td key={k}>{c}</td> : <th scope="row" key={k}>{c}</th>))}</tr>)}</tbody></table></div>
)

/* id opens the live screen. Leads to: what happens on the main button. */
const SCREENS: [string, [string, string, string, string][]][] = [
  ['Level 1: Save', [
    ['welcome', 'Welcome', 'Starts the game', 'Profile'], ['profile', 'Profile', 'Picks an avatar, nickname and region', 'Choose a goal'], ['goal', 'Choose a goal', 'Picks a goal or writes one', 'Choose a tier'],
    ['tier', 'Choose a tier', 'Picks Bronze, Silver or Gold', 'Sign the pledge'], ['pledge', 'Sign the pledge', 'Signs a promise to save', 'Hills'], ['home', 'Hills', 'Sees coins, streak and pledge', 'Next lesson, or buy the goal'],
    ['learn', 'Learning path', 'Opens the next lesson, basket or run', 'Lesson or hill run'], ['quiz', 'Lesson', 'Answers four activities', 'Lesson result'], ['result', 'Lesson result', 'Sees tier, coins and best run', 'Learning path, or buy the goal'], ['badge', 'Goal reached', 'Gets the Tunga badge', 'Level 2, or a new goal'],
  ]],
  ['Level 2: Invest', [
    ['level2', 'Level 2 begins', 'Collects starting coins', 'Choose an asset'], ['invest', 'Choose an asset', 'Compares four assets', 'Rental plan, or Not enough coins'], ['short', 'Not enough coins', 'Chooses to earn or borrow', 'Lesson or Loan offer'], ['loan', 'Loan offer', 'Picks a term and sees the full cost', 'Rental plan'],
    ['plan', 'Rental plan', 'Chooses how the asset earns', 'My assets'], ['portfolio', 'My assets', 'Moves month by month', 'Prices fall in month 2, rise in month 5'], ['market', 'Prices fall', 'Takes a quiz, holds or sells', 'My assets'], ['rise', 'Prices rise', 'Keeps, reinvests or sells', 'My assets or Choose an asset'], ['badge2', 'Level 2 complete', 'Gets the Bukungu badge', 'Ranking, or another asset'],
  ]],
  ['Level 3: Grow', [
    ['leaderboard', 'Ranking', 'Sees their place in the region', 'Medal'], ['medal', 'Medal', 'Swaps the medal for coins', 'Medal to coins'], ['convert', 'Medal to coins', 'Keeps coins or turns them into francs', 'Link BK account'], ['link', 'Link BK account', 'Reads what Tunga can and can’t do', 'Confirm deposit, or BK link fails'], ['linkfail', 'BK link fails', 'Tries again or keeps the coins', 'Confirm deposit or Hills'], ['deposit', 'Confirm deposit', 'Checks amount, account and fee', 'Deposit on its way'], ['sending', 'Deposit on its way', 'Waits, or goes back to playing', 'Money deposited'], ['done', 'Money deposited', 'Celebrates and shares', 'Hills'],
  ]],
  ['Any time', [['badges', 'Quests and badges', 'Collects daily coins, sees badges', 'Mentor'], ['mentor', 'Mentor a player', 'Gives a new player advice', 'Quests and badges'], ['settings', 'Settings', 'Changes profile, look, text size and sound', 'Hills']]],
]
export const ScreenMap = ({ links }: { links?: boolean }) => <>{SCREENS.map(([level, rows]) => <div className="ds-group" key={level}><h3>{level}</h3><Table head={['Screen', 'What the player does', 'Leads to']} rows={rows.map(([id, name, does, to]) => [links ? <a href={`/app.html?screen=${id}`}>{name}</a> : name, does, to])} /></div>)}</>

export const States = () => <Table head={['State', 'What the player sees', 'Status']} rows={[
  ['Pressed', 'The part sinks by the height of its lower edge', 'Built'], ['Not available', 'Pale fill, soft text, still readable', 'Built'], ['Locked', 'The real icon with a small lock. Tapping it says when it opens', 'Built'],
  ['Right or wrong', 'A color, a word and a reason. Coins are never taken for a wrong answer', 'Built'], ['Nothing yet', 'An invitation to act, such as “Take 2 quizzes to reach today’s goal”', 'Built'], ['3D not supported', 'The drawn hills and simple quiz cards', 'Built'],
  ['Loading', 'The drawn hills until the 3D ones are ready. Elsewhere, the layout in pale blue after half a second', 'Built'], ['No internet', 'A line at the top: “You’re offline. Keep playing, it’s all saved.” 3D parts switch to their simple version', 'Built'], ['BK link fails', 'What happened, that the coins are safe, and “Try again”', 'Built, bank simulated'], ['Deposit on its way', 'Three steps with the current one marked. Players can leave, and a card tells them when it arrives', 'Built, bank simulated'],
]} />

export const MotionSpecs = () => <Table head={['Movement', 'Time', 'How it moves']} rows={[
  ['Button press', '80 ms', 'Straight down, no bounce'], ['Change tab', '440 ms', 'New screen slides in from the side tapped. The old one moves back 32% and dims'], ['Hill under the tab', '550 ms', 'Glides with a small overshoot'], ['Lesson progress bar', '600 ms', 'Fast start, soft stop: 0.16, 1, 0.3, 1'],
  ['Answer feedback', '400 ms', 'Rises from the bottom'], ['Congratulations card', '600 ms, after 750 ms', 'Rises once the screen has settled'], ['Price graph', '1,100 ms', 'Draws from left to right, then the color fades in'], ['Less motion turned on', 'None', 'Everything appears at once. No confetti, no 3D'],
]} />

const step = UNITS[0].nodes.filter((x) => x.kind === 'lesson').length
export const Numbers = () => <>
  <Table head={['Rule', 'Value']} rows={[
    ['Goal prices, Bronze to Gold', Object.entries(GOALS).filter(([k]) => k !== 'Custom').map(([k, g]) => `${k} ${g.cost.join(' / ')}`).join(', ')],
    ['Coins for a lesson', `Bronze ${quizReward(1, 1)}, Silver ${quizReward(2, 1)}, Gold ${quizReward(3, 1)}. Double from Level 2`],
    ['Assets: price, coins a month', Object.entries(ASSETS).map(([k, a]) => `${k} ${n(a.cost)}, ${a.plans[0][2]} to ${a.plans[1][2]}`).join('. ')],
    ['Loan', `${RATE * 100}% of the loan each month, over ${LOAN_TERMS.join(', ')} months. A missed payment adds 5% of that payment`],
    ['Market', 'Month 2: prices fall 20% and rent 30%. Month 5: prices rise 20%'],
    ['Extra coins', `Daily goal ${DAILY_BONUS}, quests ${QUESTS.map((q) => q.coins).join(' / ')}, hill run up to ${RUN_MAX}, mentoring ${MENTOR_REWARD}, ${TIERS_NEEDED} quiz tiers ${n(TIER_BONUS)}`],
    ['Medals', `${TIERS.map((t, i) => `${t} ${n(MEDAL_COINS[i])}`).join(', ')}. Places 1 to 3 win Gold, 4 to 10 Silver, 11 to 20 Bronze`],
    ['Coins to francs', `${COIN_TO_RWF} coin is RWF ${COIN_TO_RWF}. Only medal coins can be deposited, once`],
    ['Content', `${UNITS.length} units with ${step} lessons each, ${Object.keys(BADGES).length} badges`],
  ]} />
</>

export const Access = () => <ul className="ds-rules">
  <li>Text has a contrast of at least 4.5 to 1 with its background.</li><li>Everything you can tap is at least 44 px.</li><li>Color never works alone. A word, icon or shape says the same thing.</li><li>Every action works with a keyboard, with a clear outline on the selected part.</li>
  <li>Screen readers hear new results, coins and errors as they happen.</li><li>Large text makes everything 14% bigger, and nothing gets cut off at 320 px wide.</li><li>Kinyarwanda words are marked as Kinyarwanda, so they’re read out correctly.</li>
</ul>

export const Sizes = () => <Table head={['Window', 'Layout']} rows={[['320 to 480 px', 'The game fills the screen. This is the real product'], ['481 to 1,000 px', 'The phone sits above its description'], ['Over 1,000 px', 'The phone in the middle, with the list of screens beside it, for presenting'], ['Drawn at', '390 by 844 px']]} />

export const Decisions = () => <Table head={['Decision', 'Why it matters', 'Who']} rows={[
  ['Budget for real rewards, and what one coin is worth', 'Every deposit costs the bank real money. All game prices depend on it', 'BK product and finance'], ['Rules for loans, prizes and young players', 'The age limit and identity checks change the sign-up', 'BK legal'], ['How accounts are linked and deposits are sent', 'Level 3 is only simulated now', 'BK App team'],
  ['Review of all money lessons', 'They were written for this concept, not by a financial educator', 'BK financial education'], ['Review of Kinyarwanda and cultural symbols', 'One proverb’s spelling is not confirmed: “Buhoro buhoro ni rwo rugendo”', 'Kinyarwanda speaker'], ['BK’s own fonts', 'Outfit and Figtree stand in for Bicyclette and Sofia Pro', 'BK brand'],
  ['Final photos', 'The house photo is from India and the fabrics from Benin', 'BK marketing'], ['Names on the ranking', 'Other players can see nicknames, so they need checking', 'BK trust and safety'],
]} />

export const Checklist = () => <ol className="ds-steps"><li>Set up the colors, type and spacing first.</li><li>Build the parts with all their states, and check each one against its example here.</li><li>Build Level 1 from start to finish and test it with five new players.</li><li>Add Levels 2 and 3, then connect the BK App.</li><li>Test on a low-cost Android phone, with large text, with sound off and with less motion turned on.</li></ol>
