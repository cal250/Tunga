/* Game rules. Pure functions, so they can be tested without the UI.
   Every number here is a placeholder to be tuned with BK. */
import { QUESTS, findNode, isOpen, noTally, tallyToday } from './path.ts'
import type { Done, Tally } from './path.ts'
export type Tier = 0 | 1 | 2
export const TIERS = ['Bronze', 'Silver', 'Gold'] as const
export const TIER_COLORS = ['var(--bronze)', 'var(--silver)', 'var(--gold)']
export const GOALS = {
  Phone: { a: 'a phone', cost: [200, 300, 400] },
  Clothes: { a: 'new clothes', cost: [150, 250, 350] },
  Furniture: { a: 'furniture', cost: [250, 350, 450] },
  Custom: { a: 'your goal', cost: [200, 300, 400] }, // the player's own words are in State.wish
} as const
export type Goal = keyof typeof GOALS

export const ASSETS = {
  Land: { cost: 2000, plans: [['Lease it to a farmer', 'Fixed rent every month', 200], ['Share the harvest', 'Earns more, but only in good seasons', 240]] },
  Car: { cost: 3500, plans: [['Rent it by the day', 'Steady demand, less wear', 350], ['Run it as a taxi', 'Higher income, higher upkeep', 400]] },
  Home: { cost: 5000, plans: [['Rent it to a family', 'One tenant, steady income', 480], ['Offer short stays', 'Higher income, some empty weeks', 540]] },
  Apartments: { cost: 9000, plans: [['Rent to families', 'Long leases, steady income', 850], ['Mix homes and shops', 'Spreads risk across tenants', 900]] },
} as const
export type AssetId = keyof typeof ASSETS
export const LOAN_TERMS = [3, 6, 12]
export const RATE = 0.02 // flat, per month
export const MEDAL_COINS = [1500, 3000, 5000]
export const COIN_TO_RWF = 1

export type Owned = { id: AssetId; value: number; income: number }
export type Loan = { borrowed: number; left: number; payment: number }
export type Screen =
  | 'welcome' | 'profile' | 'goal' | 'tier' | 'pledge' | 'home' | 'quiz' | 'result' | 'badge'
  | 'level2' | 'invest' | 'short' | 'loan' | 'plan' | 'portfolio' | 'market' | 'badge2'
  | 'leaderboard' | 'medal' | 'link' | 'deposit' | 'done' | 'settings' | 'badges' | 'rise' | 'convert' | 'mentor' | 'learn' | 'sending'

/* ---------- What the player can customise ---------- */
export const LOOKS = { day: 'Day', sunset: 'Sunset', night: 'Night' } as const
export type Look = keyof typeof LOOKS
export type Prefs = { look: Look; text: 'normal' | 'large'; sound: boolean; vibrate: boolean; confetti: boolean; daily: 1 | 2 | 3; quiz: 'run' | 'cards' }

/* ---------- Badges ---------- */
export const BADGES = {
  first: { name: 'Good start', how: 'Finish your first quiz' },
  perfect: { name: 'Full marks', how: 'Get every answer right in a quiz' },
  streak: { name: 'Three days strong', how: 'Take a quiz three days in a row' },
  pledge: { name: 'Tunga', how: 'Keep your first pledge' },
  asset: { name: 'First income', how: 'Buy an asset that earns' },
  steady: { name: 'Steady hands', how: 'Get through a falling market without selling' },
  debtfree: { name: 'Debt free', how: 'Repay a loan in full' },
  wealth: { name: 'Bukungu', how: 'Finish Level 2' },
  medal: { name: 'Intore', how: 'Win a medal on the leaderboard' },
  mentor: { name: 'Mentor', how: 'Give a new player good advice' },
} as const
export type BadgeId = keyof typeof BADGES
/** One thing to congratulate the player for. */
export type Cheer = { badge?: BadgeId; title: string; text: string; coins?: number }
export const DAILY_BONUS = 50
export const RUN_COIN = 5 // each coin caught in the quiz run
export const RUN_MAX = 100
export const TIERS_NEEDED = 4 // BK's brief: "more than 3 tiers"
export const TIER_BONUS = 1000
export const MENTOR_REWARD = 200

export type State = {
  screen: Screen; name: string; avatar: number; region: string
  goal: Goal; target: Tier; bought: Goal | null
  level: 1 | 2 | 3; coins: number; streak: number; quiz: number; score: number; reward: number
  picking: AssetId; assets: Owned[]; loan: Loan | null
  month: number; earned: number; incomeGoal: number
  market: 'calm' | 'down' | 'handled'; note: string
  medal: Tier; linked: boolean; deposited: number
  linkFailed: boolean // BK couldn't be reached the last time the player tried
  arrived: boolean // the deposit has reached the player's account
  prefs: Prefs; badges: BadgeId[]; cheers: Cheer[]
  done: Done; lesson: string | null // places finished on the learning path, and the one being played
  last: { right: number; total: number; best: number } // the lesson just finished
  tally: Tally
  wish: string // what a custom goal is, as the player typed it
  kept: Goal[] // every Level 1 goal reached so far
  tiers: number // quiz tiers collected towards the next bonus in Level 2
  exchanged: boolean; mentored: number
  day: string; today: number; bonusDay: string // the last day played, quizzes that day, last day the bonus was paid
}
export const initial: State = {
  screen: 'welcome', name: '', avatar: 0, region: 'Kigali City', goal: 'Phone', target: 1, bought: null,
  level: 1, coins: 0, streak: 0, quiz: 0, score: 0, reward: 0, picking: 'Land', assets: [], loan: null,
  month: 0, earned: 0, incomeGoal: 0, market: 'calm', note: '', medal: 0, linked: false, deposited: 0, linkFailed: false, arrived: false,
  prefs: { look: 'day', text: 'normal', sound: true, vibrate: true, confetti: true, daily: 2, quiz: 'run' }, badges: [], cheers: [],
  done: {}, lesson: null, last: { right: 0, total: 0, best: 0 }, tally: noTally,
  wish: '', kept: [], tiers: 0, exchanged: false, mentored: 0,
  day: '', today: 0, bonusDay: '',
}
export type Action =
  | { type: 'go'; screen: Screen } | { type: 'set'; patch: Partial<State> }
  | { type: 'quizDone'; score: number; bonus?: number; day?: string; right?: number; total?: number; best?: number } | { type: 'openNode'; id: string } | { type: 'claimQuest'; id: string; day: string } | { type: 'prefs'; patch: Partial<Prefs> } | { type: 'cheered' } | { type: 'buyGoal' } | { type: 'aimHigher' } | { type: 'startLevel2' }
  | { type: 'pick'; id: AssetId } | { type: 'buyAsset' } | { type: 'borrow'; months: number }
  | { type: 'plan'; index: number } | { type: 'nextMonth' } | { type: 'repay' }
  | { type: 'sell'; id: AssetId } | { type: 'hold' } | { type: 'startLevel3' }
  | { type: 'claimMedal' } | { type: 'exchange' } | { type: 'newGoal' } | { type: 'diversify' } | { type: 'mentor'; right: boolean } | { type: 'deposit' } | { type: 'arrived' } | { type: 'reset' }

export const WISH_MAX = 24
/** The goal inside a sentence, such as "a phone" or the player's own words. */
export const goalWords = (s: State) => {
  if (s.goal !== 'Custom') return GOALS[s.goal].a
  const wish = s.wish.trim().replace(/\s+/g, ' ')
  return wish ? wish.replace(/^(A|An|My|Our|The|New)(?= )/, (w) => w.toLowerCase()) : GOALS.Custom.a
}
/** The goal on its own, such as a list heading. */
export const goalTitle = (s: State) => { if (s.goal !== 'Custom') return s.goal as string; const w = goalWords(s); return w[0].toUpperCase() + w.slice(1) }
export const goalReady = (s: State) => s.goal !== 'Custom' || s.wish.trim().length > 1
export const goalCost = (s: State) => GOALS[s.goal].cost[s.target]
export const tierFor = (score: number) => Math.max(0, score - 1) as Tier
export const quizReward = (score: number, level: number) => (score * 100 + [50, 100, 150][tierFor(score)]) * (level === 1 ? 1 : 2)
export const shortfall = (s: State) => Math.max(0, ASSETS[s.picking].cost - s.coins)
export function quoteLoan(amount: number, months: number) {
  const total = Math.round(amount * (1 + RATE * months))
  return { total, cost: total - amount, payment: Math.ceil(total / months) }
}
export const income = (s: State) => Math.round(s.assets.reduce((n, a) => n + a.income, 0) * (s.market === 'down' ? 0.7 : 1))
export const assetValue = (s: State) => s.assets.reduce((n, a) => n + a.value, 0)
export const worth = (s: State) => s.coins + assetValue(s) - (s.loan?.left ?? 0)
export const RIVALS = [
  ['Keza', 16400], ['Mugisha', 13900], ['Uwase', 12100], ['Ineza', 10800], ['Hirwa', 9700], ['Gasana', 8800], ['Umutoni', 7900],
  ['Shema', 7100], ['Isimbi', 6400], ['Ganza', 5800], ['Teta', 5200], ['Manzi', 4700], ['Ikirezi', 4200], ['Rukundo', 3700],
  ['Gwiza', 3200], ['Nshuti', 2700], ['Mutesi', 2200], ['Cyusa', 1700], ['Agahozo', 1200],
] as const
export const rankOf = (s: State) => 1 + RIVALS.filter(([, score]) => score > worth(s)).length
export const medalFor = (rank: number): Tier => (rank <= 3 ? 2 : rank <= 10 ? 1 : 0)
export const levelDone = (s: State) => s.level === 2 && s.incomeGoal > 0 && s.earned >= s.incomeGoal && !s.loan && s.market === 'handled'

/** Coins from the medal that can become francs. Never more than the player still has. */
export const depositable = (s: State) => (s.exchanged && !s.deposited ? Math.min(MEDAL_COINS[s.medal], s.coins) : 0)
export const paysBackIn = (id: AssetId) => Math.ceil(ASSETS[id].cost / ASSETS[id].plans[0][2])

/** The game's own market: prices over the last 30 days, as a share of the starting price. The last day matches the rules below. */
export const PRICE_DAYS = {
  fall: [1, 1.006, 0.998, 1.01, 1.018, 1.012, 1.024, 1.031, 1.022, 1.028, 1.036, 1.027, 1.018, 1.022, 1.005, 0.982, 0.99, 0.962, 0.935, 0.944, 0.921, 0.893, 0.902, 0.876, 0.851, 0.862, 0.84, 0.822, 0.831, 0.812, 0.8],
  rise: [1, 0.994, 0.986, 0.992, 0.979, 0.972, 0.981, 0.988, 0.978, 0.99, 1.004, 0.997, 1.012, 1.028, 1.019, 1.036, 1.052, 1.044, 1.063, 1.081, 1.07, 1.092, 1.11, 1.101, 1.124, 1.143, 1.132, 1.156, 1.176, 1.185, 1.2],
}

/* ---------- Days and streaks. A day is written as YYYY-MM-DD. ---------- */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const daysBetween = (from: string, to: string) => (from && to ? Math.round((Date.parse(to) - Date.parse(from)) / 86400000) : Infinity)
export const quizzesToday = (s: State, day: string) => (s.day === day ? s.today : 0)
/** A streak survives until a whole day has been missed. */
export const streakNow = (s: State, day: string) => (daysBetween(s.day, day) <= 1 ? s.streak : 0)
export function encourage(s: State, day: string) {
  const done = quizzesToday(s, day)
  const left = s.prefs.daily - done
  const streak = streakNow(s, day)
  if (left <= 0) return 'You reached today’s goal. Great work!'
  if (!done && streak) return `A quiz today makes it ${streak + 1} days in a row.`
  if (left === 1) return done ? 'One more quiz reaches today’s goal.' : 'One quiz reaches today’s goal.'
  return done ? `Good start. ${left} more to reach today’s goal.` : `Take ${left} quizzes to reach today’s goal.`
}

const fmt = (n: number) => n.toLocaleString('en')
function own(s: State): State {
  return { ...s, coins: s.coins - ASSETS[s.picking].cost, assets: [...s.assets, { id: s.picking, value: ASSETS[s.picking].cost, income: 0 }], screen: 'plan' }
}

function step(s: State, a: Action): State {
  switch (a.type) {
    case 'go': return { ...s, screen: a.screen === 'done' && !s.arrived ? 'sending' : a.screen, lesson: null, linkFailed: false }
    case 'set': return { ...s, ...a.patch }
    case 'reset': return { ...initial, prefs: s.prefs }
    case 'prefs': return { ...s, prefs: { ...s.prefs, ...a.patch } }
    case 'cheered': return { ...s, cheers: [] }
    case 'quizDone': {
      const reward = quizReward(a.score, s.level) + Math.max(0, Math.min(RUN_MAX, a.bonus ?? 0))
      const day = a.day ?? s.day
      const gap = daysBetween(s.day, day)
      const total = a.total ?? 3
      const right = a.right ?? a.score
      const tally = tallyToday(s.tally, day)
      return {
        ...s, score: a.score, reward, coins: s.coins + reward, quiz: s.quiz + 1, screen: 'result',
        day, today: day === s.day ? s.today + 1 : 1, streak: day === s.day ? Math.max(1, s.streak) : gap === 1 ? s.streak + 1 : 1,
        market: s.market === 'down' && a.score >= 2 ? 'handled' : s.market,
        // Trying again can only raise the stars, never lower them.
        lesson: null, done: s.lesson ? { ...s.done, [s.lesson]: Math.max(s.done[s.lesson] ?? 0, a.score, 1) } : s.done,
        last: { right, total, best: a.best ?? right },
        tally: { ...tally, lessons: tally.lessons + 1, right: tally.right + right, perfect: tally.perfect + (right === total ? 1 : 0) },
      }
    }
    case 'openNode': {
      const node = findNode(a.id)
      if (!node || !isOpen(node.id, s.done, s.level)) return s
      if (node.kind !== 'chest') return { ...s, lesson: node.id, screen: 'quiz' }
      return s.done[node.id] ? s : { ...s, done: { ...s.done, [node.id]: 1 }, coins: s.coins + node.coins }
    }
    case 'claimQuest': {
      const quest = QUESTS.find((q) => q.id === a.id)
      const tally = tallyToday(s.tally, a.day)
      if (!quest || tally.claimed.includes(quest.id) || tally[quest.of] < quest.need) return s
      return { ...s, coins: s.coins + quest.coins, tally: { ...tally, claimed: [...tally.claimed, quest.id] } }
    }
    case 'buyGoal':
      if (s.bought || s.coins < goalCost(s)) return s
      return { ...s, coins: s.coins - goalCost(s), bought: s.goal, kept: s.kept.includes(s.goal) ? s.kept : [...s.kept, s.goal], screen: 'badge' }
    // The Level 1 cycle: choose another goal and go again.
    case 'newGoal': return s.level === 1 ? { ...s, bought: null, wish: '', goal: (Object.keys(GOALS) as Goal[]).find((g) => !s.kept.includes(g)) ?? 'Custom', screen: 'goal' } : s
    case 'aimHigher': return { ...s, target: Math.min(2, s.target + 1) as Tier, screen: 'quiz' }
    case 'startLevel2': return s.level > 1 ? s : { ...s, level: 2, coins: s.coins + 1500, screen: 'invest' }
    case 'pick': return { ...s, picking: a.id }
    case 'buyAsset':
      if (s.assets.some((x) => x.id === s.picking)) return s
      return shortfall(s) ? { ...s, screen: 'short' } : own(s)
    case 'borrow': {
      const amount = shortfall(s)
      if (s.loan || !amount) return s
      const q = quoteLoan(amount, a.months)
      return own({ ...s, coins: s.coins + amount, loan: { borrowed: amount, left: q.total, payment: q.payment } })
    }
    case 'plan': {
      const last = s.assets[s.assets.length - 1]
      const monthly = ASSETS[last.id].plans[a.index][2]
      return {
        ...s, assets: [...s.assets.slice(0, -1), { ...last, income: monthly }], screen: 'portfolio', note: '',
        incomeGoal: s.incomeGoal || monthly * 4,
      }
    }
    case 'nextMonth': {
      const got = income(s)
      let coins = s.coins + got
      let loan = s.loan
      let note = `You collected ${fmt(got)} coins.`
      if (loan) {
        const due = Math.min(loan.payment, loan.left)
        if (coins >= due) {
          coins -= due
          loan = loan.left - due > 0 ? { ...loan, left: loan.left - due } : null
          note += loan ? ` ${fmt(due)} went to your loan.` : ' Your loan is fully repaid.'
        } else {
          const fee = Math.ceil(due * 0.05)
          loan = { ...loan, left: loan.left + fee }
          note += ` That didn’t cover your ${fmt(due)} loan payment, so a ${fmt(fee)} coin late fee was added. Take a quiz to catch up.`
        }
      }
      const month = s.month + 1
      const next: State = { ...s, coins, loan, note, month, earned: s.earned + got }
      if (month === 2 && s.market === 'calm') return { ...next, market: 'down', assets: s.assets.map((x) => ({ ...x, value: Math.round(x.value * PRICE_DAYS.fall.at(-1)!) })), screen: 'market' }
      if (month === 5) return { ...next, assets: s.assets.map((x) => ({ ...x, value: Math.round(x.value * PRICE_DAYS.rise.at(-1)!) })), note, screen: 'rise' }
      return next
    }
    case 'repay':
      if (!s.loan || s.coins < s.loan.left) return s
      return { ...s, coins: s.coins - s.loan.left, loan: null, note: 'Your loan is fully repaid.' }
    case 'sell': {
      const sold = s.assets.find((x) => x.id === a.id)
      if (!sold) return s
      let coins = s.coins + sold.value
      let loan = s.loan
      if (loan) { const pay = Math.min(coins, loan.left); coins -= pay; loan = loan.left > pay ? { ...loan, left: loan.left - pay } : null }
      const assets = s.assets.filter((x) => x.id !== a.id)
      return { ...s, coins, loan, assets, market: 'handled', screen: assets.length ? 'portfolio' : 'invest', note: `You sold your ${a.id.toLowerCase()} for ${fmt(sold.value)} coins.` }
    }
    case 'hold': return { ...s, market: 'handled', screen: 'portfolio', note: 'You kept your assets. Their value is lower for now, but rent is coming in again.' }
    // Level 2 again with a bigger goal, for players who want more kinds of assets first.
    case 'diversify': return levelDone(s) && s.assets.length < 4 ? { ...s, incomeGoal: s.earned + Math.max(500, income(s) * 3), screen: 'invest', picking: (Object.keys(ASSETS) as AssetId[]).find((id) => !s.assets.some((x) => x.id === id)) ?? s.picking } : s
    case 'startLevel3': return levelDone(s) ? { ...s, level: 3, screen: 'leaderboard' } : s
    case 'claimMedal': {
      if (s.level !== 3) return s
      if (s.exchanged) return { ...s, screen: 'convert' }
      const medal = medalFor(rankOf(s))
      return { ...s, medal, screen: 'medal' }
    }
    // If the player is still watching, celebrate on the next screen. Otherwise a card tells them (see celebrate).
    case 'arrived': return s.deposited && !s.arrived ? { ...s, arrived: true, screen: s.screen === 'sending' ? 'done' : s.screen } : s
    case 'exchange': return s.level === 3 && !s.exchanged ? { ...s, exchanged: true, coins: s.coins + MEDAL_COINS[s.medal], screen: 'convert' } : s
    case 'mentor': return a.right ? { ...s, mentored: s.mentored + 1, coins: s.coins + MENTOR_REWARD } : s
    case 'deposit': {
      const out = depositable(s)
      return s.linked && out ? { ...s, coins: s.coins - out, deposited: out * COIN_TO_RWF, screen: 'sending' } : s
    }
  }
}

/** Compares the game before and after an action, and adds badges and congratulations. */
function celebrate(before: State, after: State, a: Action): State {
  let s = after
  const cheer = (c: Cheer) => { s = { ...s, cheers: [...s.cheers, c] } }
  if (a.type === 'arrived' && s.screen !== 'done') cheer({ title: 'Your money has arrived', text: `RWF ${fmt(s.deposited)} is in your Bank of Kigali account.` })
  if (a.type === 'openNode' && s.coins > before.coins) cheer({ title: 'A reward basket', text: 'You opened it by finishing your lessons.', coins: s.coins - before.coins })
  // Badges with their own full screen are added quietly.
  const badge = (id: BadgeId, text?: string) => {
    if (s.badges.includes(id)) return
    s = { ...s, badges: [...s.badges, id] }
    if (text) cheer({ badge: id, title: BADGES[id].name, text })
  }
  if (a.type === 'quizDone') {
    badge('first', 'You finished your first quiz. Every quiz makes the next money decision easier.')
    if (a.score === 3) badge('perfect', 'Three out of three. You really know this.')
    if (s.streak >= 3) badge('streak', 'Three days in a row. That’s how habits are built.')
    if (s.level === 2) {
      s = { ...s, tiers: s.tiers + 1 }
      if (s.tiers >= TIERS_NEEDED) {
        s = { ...s, tiers: 0, coins: s.coins + TIER_BONUS }
        cheer({ title: `${TIERS_NEEDED} tiers collected`, text: 'All that learning just paid off.', coins: TIER_BONUS })
      }
    }
    // Paid once a day, even if the goal is changed afterwards.
    if (s.today >= s.prefs.daily && s.bonusDay !== s.day) {
      s = { ...s, bonusDay: s.day, coins: s.coins + DAILY_BONUS }
      cheer({ title: 'Daily goal reached', text: 'You did what you set out to do today.', coins: DAILY_BONUS })
    }
  }
  if (!before.bought && s.bought) badge('pledge')
  if (a.type === 'plan') badge('asset', 'You own something that pays you every month.')
  if (before.market === 'down' && s.market === 'handled' && a.type !== 'sell') badge('steady', 'Prices fell and you stayed calm. That’s what good investors do.')
  if (before.loan && !s.loan) badge('debtfree', 'You repaid every coin you borrowed. What you earn now is yours.')
  if (a.type === 'nextMonth' && before.earned < before.incomeGoal && s.earned >= s.incomeGoal) cheer({ title: 'Income goal reached', text: `Your assets have earned ${fmt(s.earned)} coins.` })
  if (a.type === 'mentor' && a.right) badge('mentor', 'You helped someone make a better money decision.')
  if (before.level < 3 && s.level === 3) badge('wealth')
  if (a.type === 'claimMedal' && s.screen === 'medal') badge('medal')
  return s
}
export function reduce(s: State, a: Action): State {
  const after = step(s, a)
  return after === s || a.type === 'reset' || a.type === 'set' || a.type === 'go' ? after : celebrate(s, after, a)
}
