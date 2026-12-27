import test from 'node:test'
import assert from 'node:assert/strict'
import { ASSETS, BADGES, DAILY_BONUS, encourage, goalReady, goalTitle, goalWords, initial, levelDone, medalFor, quizReward, quoteLoan, rankOf, reduce, streakNow } from '../src/app/game.ts'
import type { AssetId, State } from '../src/app/game.ts'
import { QUIZZES } from '../src/app/questions.ts'

const toLevel2 = () => {
  let s = reduce({ ...initial, goal: 'Phone', target: 1 }, { type: 'quizDone', score: 2 })
  s = reduce(s, { type: 'buyGoal' })
  assert.equal(s.screen, 'badge')
  return reduce(s, { type: 'startLevel2' })
}
test('a zero score still earns coins', () => assert.equal(quizReward(0, 1), 50))
test('cannot buy without enough coins', () => assert.equal(reduce(initial, { type: 'buyGoal' }), initial))
test('loan cost grows with its term', () => {
  assert.deepEqual(quoteLoan(1000, 6), { total: 1120, cost: 120, payment: 187 })
  assert.ok(quoteLoan(1000, 12).cost > quoteLoan(1000, 3).cost)
})
test('a missed payment adds a fee and can be recovered', () => {
  let s: State = { ...initial, level: 2, coins: 0, loan: { borrowed: 100, left: 100, payment: 100 } }
  s = reduce(s, { type: 'nextMonth' })
  assert.equal(s.loan?.left, 105)
  s = reduce({ ...s, coins: 200 }, { type: 'repay' })
  assert.equal(s.loan, null)
})
for (const id of Object.keys(ASSETS) as AssetId[]) for (const months of [3, 6, 12]) for (const index of [0, 1])
  test(`${id}, ${months}-month loan, plan ${index}: Level 3 is reachable without extra quizzes`, () => {
    let s = reduce(reduce(toLevel2(), { type: 'pick', id }), { type: 'borrow', months })
    s = reduce(s, { type: 'plan', index })
    let n = 0
    while (!levelDone(s) && n++ < 60) {
      if (s.market === 'down') s = reduce(s, { type: 'hold' })
      s = reduce(s, { type: 'nextMonth' })
      assert.ok(s.coins >= 0)
    }
    assert.ok(levelDone(s), `stuck after ${n} months`)
    s = reduce(s, { type: 'startLevel3' })
    assert.ok(rankOf(s) >= 1 && rankOf(s) <= 20)
    s = reduce(s, { type: 'claimMedal' })
    assert.equal(reduce({ ...s, linked: true }, { type: 'deposit' }).deposited, 0) // medal must become coins first
    const before = s.coins
    s = reduce(s, { type: 'exchange' })
    assert.ok(s.coins > before); assert.equal(reduce(s, { type: 'exchange' }).coins, s.coins)
    assert.equal(reduce(s, { type: 'deposit' }).deposited, 0) // needs a linked account
    assert.ok(reduce({ ...s, linked: true }, { type: 'deposit' }).deposited > 0)
  })
test('selling the only asset clears the loan first', () => {
  const s = reduce({ ...initial, level: 2, coins: 10, assets: [{ id: 'Land', value: 1600, income: 200 }], loan: { borrowed: 500, left: 560, payment: 94 }, market: 'down' }, { type: 'sell', id: 'Land' })
  assert.equal(s.loan, null); assert.equal(s.coins, 1050); assert.equal(s.screen, 'invest')
})
test('medals', () => assert.deepEqual([1, 3, 4, 10, 11, 20].map(medalFor), [2, 2, 1, 1, 0, 0]))
test('every quiz question has a valid answer', () => {
  for (const sets of Object.values(QUIZZES)) for (const set of sets) { assert.equal(set.length, 3); for (const q of set) assert.ok(q.options[q.answer] && q.why) }
})

const quiz = (s: State, score: number, day: string) => reduce({ ...s, cheers: [] }, { type: 'quizDone', score, day })
test('the first quiz earns a badge and a congratulation, once', () => {
  let s = quiz(initial, 1, '2026-01-01')
  assert.deepEqual(s.badges, ['first']); assert.equal(s.cheers.length, 1)
  assert.deepEqual(reduce(s, { type: 'cheered' }).cheers, [])
  s = quiz({ ...s, prefs: { ...s.prefs, daily: 3 } }, 1, '2026-01-01')
  assert.deepEqual(s.badges, ['first']); assert.equal(s.cheers.length, 0)
})
test('the daily bonus is paid once a day, even if the goal changes', () => {
  let s = quiz(quiz(initial, 1, '2026-01-01'), 1, '2026-01-01')
  assert.equal(s.coins, quizReward(1, 1) * 2 + DAILY_BONUS)
  s = reduce(s, { type: 'prefs', patch: { daily: 3 } })
  s = quiz(s, 1, '2026-01-01')
  assert.equal(s.coins, quizReward(1, 1) * 3 + DAILY_BONUS)
  s = quiz(reduce(s, { type: 'prefs', patch: { daily: 1 } }), 1, '2026-01-02')
  assert.equal(s.coins, quizReward(1, 1) * 4 + DAILY_BONUS * 2)
})
test('streaks count days, cross month ends, and restart after a missed day', () => {
  let s = initial
  for (const day of ['2026-02-27', '2026-02-28', '2026-02-28', '2026-03-01']) s = quiz(s, 1, day)
  assert.equal(s.streak, 3); assert.ok(s.badges.includes('streak'))
  assert.equal(streakNow(s, '2026-03-02'), 3); assert.equal(streakNow(s, '2026-03-03'), 0)
  assert.equal(quiz(s, 1, '2026-03-05').streak, 1)
})
test('holding through a falling market is praised, selling is not', () => {
  const s: State = { ...initial, level: 2, market: 'down', assets: [{ id: 'Land', value: 1600, income: 200 }] }
  assert.ok(reduce(s, { type: 'hold' }).badges.includes('steady'))
  assert.ok(!reduce(s, { type: 'sell', id: 'Land' }).badges.includes('steady'))
})
test('repaying a loan earns Debt free', () => {
  const s: State = { ...initial, coins: 200, loan: { borrowed: 100, left: 100, payment: 100 } }
  assert.ok(reduce(s, { type: 'repay' }).badges.includes('debtfree'))
})
test('starting over keeps the player’s settings', () => {
  const s = reduce({ ...initial, coins: 900, badges: ['first'], prefs: { ...initial.prefs, look: 'night', sound: false } }, { type: 'reset' })
  assert.equal(s.coins, 0); assert.deepEqual(s.badges, []); assert.equal(s.prefs.look, 'night'); assert.equal(s.prefs.sound, false)
})
test('every badge can be earned', () => {
  let s = toLevel2()
  for (const day of ['2026-01-01', '2026-01-02', '2026-01-03']) s = quiz(s, 3, day)
  s = reduce(reduce(reduce(s, { type: 'pick', id: 'Apartments' }), { type: 'borrow', months: 6 }), { type: 'plan', index: 0 })
  for (let i = 0; i < 60 && !levelDone(s); i++) s = reduce(s.market === 'down' ? reduce(s, { type: 'hold' }) : s, { type: 'nextMonth' })
  s = reduce(reduce(s, { type: 'startLevel3' }), { type: 'claimMedal' })
  s = reduce(s, { type: 'mentor', right: true })
  assert.deepEqual([...s.badges].sort(), Object.keys(BADGES).sort())
})
test('encouragement matches the day so far', () => {
  assert.match(encourage(initial, '2026-01-01'), /Take 2 quizzes/)
  assert.match(encourage(quiz(initial, 1, '2026-01-01'), '2026-01-01'), /One more/)
  assert.match(encourage(quiz(initial, 1, '2026-01-01'), '2026-01-02'), /2 days in a row/)
})

test('Level 1 repeats with a new goal and keeps earlier badges', () => {
  let s = reduce({ ...initial, coins: 500 }, { type: 'buyGoal' })
  s = reduce(s, { type: 'newGoal' })
  assert.equal(s.bought, null); assert.notEqual(s.goal, 'Phone'); assert.ok(s.badges.includes('pledge')); assert.equal(s.screen, 'goal')
})
test('more than 3 quiz tiers in Level 2 earn the bonus once per set', () => {
  let s: State = { ...initial, level: 2, prefs: { ...initial.prefs, daily: 3 }, bonusDay: '2026-01-01' }
  for (let i = 0; i < 3; i++) s = quiz(s, 0, '2026-01-01')
  assert.equal(s.tiers, 3); const coins = s.coins
  s = quiz(s, 0, '2026-01-01')
  assert.equal(s.tiers, 0); assert.equal(s.coins, coins + quizReward(0, 2) + 1000)
})
test('a rising market gets its own decision', () => {
  const s = reduce({ ...initial, level: 2, month: 4, market: 'handled', assets: [{ id: 'Land', value: 1600, income: 200 }] }, { type: 'nextMonth' })
  assert.equal(s.screen, 'rise'); assert.equal(s.assets[0].value, 1920)
})
test('diversifying sets a bigger goal and can still finish', () => {
  let s: State = { ...initial, level: 2, coins: 9000, month: 6, earned: 1000, incomeGoal: 800, market: 'handled', assets: [{ id: 'Land', value: 2000, income: 200 }] }
  s = reduce(s, { type: 'diversify' })
  assert.equal(levelDone(s), false); assert.equal(s.screen, 'invest'); assert.notEqual(s.picking, 'Land')
  s = reduce(reduce(s, { type: 'buyAsset' }), { type: 'plan', index: 0 })
  for (let i = 0; i < 10 && !levelDone(s); i++) s = reduce(s, { type: 'nextMonth' })
  assert.ok(levelDone(s))
})
test('a deposit never takes more coins than the player has', () => {
  const s = reduce({ ...initial, level: 3, medal: 2, exchanged: true, linked: true, coins: 700 }, { type: 'deposit' })
  assert.equal(s.deposited, 700); assert.equal(s.coins, 0)
})

test('coins caught in the quiz run are added, up to a limit', () => {
  const plain = reduce(initial, { type: 'quizDone', score: 2 }).coins
  assert.equal(reduce(initial, { type: 'quizDone', score: 2, bonus: 40 }).coins, plain + 40)
  assert.equal(reduce(initial, { type: 'quizDone', score: 2, bonus: 9999 }).coins, plain + 100)
  assert.equal(reduce(initial, { type: 'quizDone', score: 2, bonus: -50 }).coins, plain)
})

test('players can write their own goal', () => {
  const own = (wish: string): State => ({ ...initial, goal: 'Custom', wish })
  assert.equal(goalReady(own('  ')), false); assert.equal(goalReady(own('TV')), true); assert.equal(goalReady(initial), true)
  assert.equal(goalWords(own(' A  new bicycle ')), 'a new bicycle'); assert.equal(goalTitle(own('a new bicycle')), 'A new bicycle')
  assert.equal(goalWords(own('Kigali trip')), 'Kigali trip'); assert.equal(goalWords(own('TV')), 'TV')
  assert.equal(goalWords(own('')), 'your goal')
  const s = reduce({ ...own('School fees'), coins: 500 }, { type: 'buyGoal' })
  assert.ok(s.badges.includes('pledge')); assert.equal(s.coins, 200)
  assert.equal(reduce(s, { type: 'newGoal' }).wish, '')
})

import { NODES, QUESTS, UNITS, isOpen, isRight, mix, nextNode, scoreFor } from '../src/app/path.ts'
test('every exercise on the path can be answered, and is never already solved', () => {
  assert.equal(new Set(NODES.map((x) => x.id)).size, NODES.length)
  for (const node of NODES) if (node.kind === 'lesson') for (const e of node.exercises) {
    assert.ok(e.why.length > 10)
    if (e.k === 'choose') assert.ok(e.options[e.answer])
    if (e.k === 'amount') { assert.equal(e.answer % e.step, 0); assert.ok(e.answer > 0 && e.answer <= e.max); assert.notEqual(e.answer, Math.round(e.max / 2 / e.step) * e.step * 0) }
    if (e.k === 'order') { assert.ok(!isRight(e, mix(e.steps)), node.id + ' ' + e.ask); assert.ok(isRight(e, e.steps)) }
    if (e.k === 'fill') { assert.equal(e.text.split('___').length - 1, e.answer.length); assert.ok(e.answer.every((w) => e.tiles.includes(w))) }
    if (e.k === 'match') assert.equal(new Set(e.pairs.map((p) => p[1])).size, e.pairs.length)
    if (e.k === 'sort') assert.ok(e.items.some((i) => i[1] === 0) && e.items.some((i) => i[1] === 1))
  }
})
test('the path opens one place at a time, and new units open with new levels', () => {
  assert.equal(nextNode({}, 1)?.id, 's1'); assert.equal(isOpen('s2', {}, 1), false); assert.equal(isOpen('s2', { s1: 1 }, 1), true)
  assert.equal(isOpen('i1', { s1: 1 }, 1), false); assert.equal(nextNode({ s1: 1 }, 2)?.id, 'i1')
  assert.equal(nextNode({ s1: 2, s2: 2 }, 1)?.kind, 'chest'); assert.equal(nextNode({ s1: 2, s2: 2 }, 1, true)?.id, 's3')
  assert.equal(nextNode(Object.fromEntries(UNITS.flatMap((u) => u.nodes).map((x) => [x.id, 1])), 3), undefined)
})
test('lessons keep the best stars, and a basket pays once', () => {
  let s = reduce(initial, { type: 'openNode', id: 's1' }); assert.equal(s.lesson, 's1'); assert.equal(s.screen, 'quiz')
  s = reduce(s, { type: 'quizDone', score: 3, right: 4, total: 4, day: '2026-01-01' }); assert.equal(s.done.s1, 3); assert.equal(s.lesson, null)
  s = reduce(reduce(s, { type: 'openNode', id: 's1' }), { type: 'quizDone', score: 1, right: 1, total: 4, day: '2026-01-01' }); assert.equal(s.done.s1, 3)
  assert.equal(reduce(s, { type: 'openNode', id: 's-chest' }), s)
  s = { ...s, done: { ...s.done, s2: 2 } }; const coins = s.coins
  s = reduce(s, { type: 'openNode', id: 's-chest' }); assert.equal(s.coins, coins + 60)
  assert.equal(reduce(s, { type: 'openNode', id: 's-chest' }).coins, coins + 60)
})
test('quests pay once a day, only when finished', () => {
  const day = '2026-01-01'
  let s = reduce(initial, { type: 'quizDone', score: 3, right: 4, total: 4, day })
  assert.equal(reduce(s, { type: 'claimQuest', id: 'lesson', day }).coins, s.coins)
  const coins = s.coins
  s = reduce(s, { type: 'claimQuest', id: 'perfect', day }); assert.equal(s.coins, coins + QUESTS[2].coins)
  assert.equal(reduce(s, { type: 'claimQuest', id: 'perfect', day }).coins, s.coins)
  assert.equal(reduce(s, { type: 'claimQuest', id: 'perfect', day: '2026-01-02' }).coins, s.coins)
})
test('leaving a run lets the next lesson start normally', () => {
  const s = reduce(reduce({ ...initial, done: { s3: 1 } }, { type: 'openNode', id: 's-run' }), { type: 'go', screen: 'home' })
  assert.equal(s.lesson, null)
})
test('lesson scores', () => assert.deepEqual([[0, 4], [2, 4], [3, 4], [4, 4], [1, 3], [2, 3], [3, 3]].map(([r, t]) => scoreFor(r, t)), [0, 1, 2, 3, 1, 2, 3]))

import { PRICE_DAYS } from '../src/app/game.ts'
test('the market graph starts at the old price and ends where the rules put it', () => {
  for (const [kind, end] of [['fall', 0.8], ['rise', 1.2]] as const) { assert.equal(PRICE_DAYS[kind].length, 31); assert.equal(PRICE_DAYS[kind][0], 1); assert.equal(PRICE_DAYS[kind].at(-1), end) }
})

test('a deposit travels first, then arrives once, and the player is told if they left', () => {
  const ready: State = { ...initial, level: 3, medal: 1, exchanged: true, linked: true, coins: 4000 }
  const sent = reduce(ready, { type: 'deposit' }); assert.equal(sent.screen, 'sending'); assert.equal(sent.arrived, false)
  assert.equal(reduce(sent, { type: 'arrived' }).screen, 'done')
  const away = reduce(sent, { type: 'go', screen: 'home' }); assert.equal(reduce(away, { type: 'go', screen: 'done' }).screen, 'sending')
  const told = reduce(away, { type: 'arrived' }); assert.equal(told.screen, 'home'); assert.equal(told.cheers.length, 1); assert.equal(reduce(told, { type: 'arrived' }), told)
  assert.equal(reduce(initial, { type: 'arrived' }), initial)
})
