import { dayKey, initial } from './game'
import type { Screen, State } from './game'

const l1: State = { ...initial, name: 'Aline', avatar: 1, goal: 'Phone', target: 1, day: dayKey() }
const l2: State = { ...l1, level: 2, bought: 'Phone', coins: 1500, streak: 2, quiz: 2, today: 1, picking: 'Home', badges: ['first', 'pledge'] }
const owner: State = { ...l2, coins: 640, assets: [{ id: 'Home', value: 5000, income: 480 }], loan: { borrowed: 3500, left: 3267, payment: 654 }, month: 1, earned: 480, incomeGoal: 1920, note: 'You collected 480 coins. 654 went to your loan.', badges: ['first', 'pledge', 'asset'] }
const l3: State = { ...owner, level: 3, coins: 1900, loan: null, month: 8, earned: 3500, market: 'handled', note: '', badges: ['first', 'perfect', 'pledge', 'asset', 'steady', 'debtfree', 'wealth'], assets: [{ id: 'Home', value: 4800, income: 480 }, { id: 'Land', value: 2000, income: 200 }] }

/** One realistic state per screen, used by the gallery and by ?screen= links. */
export const FIXTURES: { group: string; id: string; label: string; screen: Screen; state: State }[] = [
  ...([
    ['welcome', 'Welcome', initial], ['profile', 'Profile setup', l1], ['goal', 'Choose a goal', l1], ['tier', 'Choose a tier', l1], ['pledge', 'Sign the pledge', l1],
    ['home', 'Home', { ...l1, coins: 150, streak: 1, today: 1, badges: ['first'] }], ['learn', 'Learning path', { ...l1, coins: 480, streak: 2, today: 1, done: { s1: 3, s2: 2 } }], ['quiz', 'Lesson', l1], ['result', 'Quiz result', { ...l1, coins: 450, score: 2, reward: 300, streak: 2, last: { right: 3, total: 4, best: 3 } }], ['badge', 'First badge', { ...l1, bought: 'Phone', kept: ['Phone'] }],
  ] as [Screen, string, State][]).map(([screen, label, s]) => ({ group: 'Level 1: Beginner', id: screen, label, screen, state: { ...s, screen } })),
  ...([
    ['level2', 'Level 2 begins', l1], ['invest', 'Choose an asset', l2], ['short', 'Not enough coins', { ...l2, tiers: 2 }], ['loan', 'Loan offer', l2],
    ['plan', 'Rental plan', { ...owner, incomeGoal: 0, assets: [{ id: 'Home', value: 5000, income: 0 }] }], ['portfolio', 'My assets', owner],
    ['market', 'Market falls', { ...owner, month: 2, market: 'down', assets: [{ id: 'Home', value: 4000, income: 480 }] }], ['rise', 'Market rises', { ...owner, month: 5, loan: null, market: 'handled', assets: [{ id: 'Home', value: 4800, income: 480 }, { id: 'Land', value: 1920, income: 200 }] }], ['badge2', 'Level 2 complete', { ...l3, level: 2 }],
  ] as [Screen, string, State][]).map(([screen, label, s]) => ({ group: 'Level 2: Intermediate', id: screen, label, screen, state: { ...s, screen } })),
  ...([
    ['leaderboard', 'Leaderboard', l3], ['medal', 'Medal reward', { ...l3, medal: 1 }], ['convert', 'Medal to coins', { ...l3, medal: 1, exchanged: true, coins: 4900 }], ['link', 'Link BK account', { ...l3, medal: 1, exchanged: true, coins: 4900 }], ['deposit', 'Confirm deposit', { ...l3, medal: 1, linked: true, exchanged: true, coins: 4900 }], ['sending', 'Deposit on its way', { ...l3, medal: 1, linked: true, exchanged: true, deposited: 3000 }], ['done', 'Money deposited', { ...l3, arrived: true, medal: 1, linked: true, exchanged: true, deposited: 3000 }],
  ] as [Screen, string, State][]).map(([screen, label, s]) => ({ group: 'Level 3: Advanced', id: screen, label, screen, state: { ...s, screen } })),
  ...([
    ['linkfail', 'BK link fails', 'link', { ...l3, medal: 1, exchanged: true, coins: 4900, linkFailed: true }],
    ['own', 'Your own goal', 'goal', { ...l1, goal: 'Custom', wish: 'A bicycle' }],
    ['cheer', 'Congratulations', 'home', { ...l1, coins: 500, streak: 3, today: 2, badges: ['first', 'streak'], cheers: [{ badge: 'streak', title: 'Three days strong', text: 'Three days in a row. That’s how habits are built.' }, { title: 'Daily goal reached', text: 'You did what you set out to do today.', coins: 50 }] }],
    ['mentor', 'Mentor a player', 'mentor', owner], ['badges', 'Quests and badges', 'badges', { ...owner, tally: { day: dayKey(), lessons: 2, right: 6, perfect: 1, claimed: ['perfect'] } }], ['settings', 'Settings', 'settings', owner],
  ] as [string, string, Screen, State][]).map(([id, label, screen, s]) => ({ group: 'Extras: Rewards and settings', id, label, screen, state: { ...s, screen } })),
]
