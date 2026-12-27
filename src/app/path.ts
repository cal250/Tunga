/* The learning path: three units, one for each level in BK's brief. */
export type Exercise = { why: string } & (
  | { k: 'choose'; ask: string; options: string[]; answer: number }
  | { k: 'say'; who: string; avatar: number; says: string; answer: boolean } // agree or disagree
  | { k: 'sort'; ask: string; into: [string, string]; items: [string, 0 | 1][] }
  | { k: 'match'; ask: string; pairs: [string, string][] }
  | { k: 'order'; ask: string; steps: string[] } // written in the right order
  | { k: 'amount'; ask: string; max: number; step: number; answer: number; unit: 'RWF' | '%' }
  | { k: 'fill'; ask: string; text: string; tiles: string[]; answer: string[] } // ___ marks a gap
)
export type Lesson = { id: string; kind: 'lesson'; title: string; tip: string; exercises: Exercise[] }
export type PathNode = Lesson | { id: string; kind: 'chest'; title: string; coins: number } | { id: string; kind: 'run'; title: string }
export type Unit = { level: 1 | 2 | 3; name: string; goal: string; color: string; lip: string; nodes: PathNode[] }

export const UNITS: Unit[] = [
  { level: 1, name: 'Save', goal: 'Keep some of every franc you earn', color: '#034ea2', lip: '#02336b', nodes: [
    { id: 's1', kind: 'lesson', title: 'Needs and wants', tip: 'A need keeps you safe and well. A want is nice, but it can wait.', exercises: [
      { k: 'sort', ask: 'Need or want?', into: ['Need', 'Want'], items: [['Rent', 0], ['Concert ticket', 1], ['Medicine', 0], ['Newest phone', 1], ['School books', 0]], why: 'Needs come first. Wants can wait until the needs and savings are covered.' },
      { k: 'choose', ask: 'Money is tight this month. What can wait?', options: ['Food', 'New party shoes', 'Bus fare to work'], answer: 1, why: 'The shoes are a want. Food and getting to work are needs.' },
      { k: 'say', who: 'Hirwa', avatar: 0, says: 'I want it badly, so that makes it a need.', answer: false, why: 'Wanting something a lot doesn’t make it a need. Ask what happens if you wait a month.' },
      { k: 'order', ask: 'Put payday in a good order', steps: ['Save a little', 'Pay rent and food', 'Buy something fun'], why: 'Saving first means it’s safe before the spending starts.' },
    ] },
    { id: 's2', kind: 'lesson', title: 'Small amounts', tip: 'Small amounts add up when you keep going.', exercises: [
      { k: 'choose', ask: 'You save RWF 500 a day. How much is that after 30 days?', options: ['RWF 1,500', 'RWF 15,000', 'RWF 5,000'], answer: 1, why: '500 × 30 is RWF 15,000.' },
      { k: 'amount', ask: 'You earn RWF 50,000. Set aside 10%.', max: 20000, step: 1000, answer: 5000, unit: 'RWF', why: '10% is one part in ten. 50,000 ÷ 10 is RWF 5,000.' },
      { k: 'match', ask: 'Match the habit to its total', pairs: [['500 a day, 10 days', 'RWF 5,000'], ['1,000 a week, 8 weeks', 'RWF 8,000'], ['2,000 a month, 12 months', 'RWF 24,000']], why: 'Multiply the amount by how often you save it.' },
      { k: 'fill', ask: 'Complete the good habit', text: 'Save ___ and spend ___.', tiles: ['later', 'first', 'never'], answer: ['first', 'later'], why: 'What you save first can’t be spent by accident.' },
    ] },
    { id: 's-chest', kind: 'chest', title: 'Reward basket', coins: 60 },
    { id: 's3', kind: 'lesson', title: 'Stay safe', tip: 'Your bank will never ask for your PIN.', exercises: [
      { k: 'say', who: 'A caller', avatar: 3, says: 'I’m from your bank. Tell me your PIN so I can fix your account.', answer: false, why: 'It’s a trick. End the call, then ring your bank on its official number.' },
      { k: 'sort', ask: 'Safe or risky?', into: ['Safe', 'Risky'], items: [['Hiding my PIN when I type', 0], ['Sharing a one-time code', 1], ['Checking the number before I send', 0], ['Tapping a prize link in a text', 1]], why: 'Codes and links in surprise messages are how most tricks begin.' },
      { k: 'order', ask: 'You sent money to the wrong number. What now?', steps: ['Contact your bank straight away', 'Give the bank the transaction details', 'Keep the message as proof'], why: 'Speed matters. The sooner your bank knows, the better the chance of help.' },
      { k: 'match', ask: 'Match the word to its meaning', pairs: [['PIN', 'A secret only you know'], ['Receipt', 'Proof that you paid'], ['Budget', 'A plan for your money']], why: 'Knowing the words makes every bank visit easier.' },
    ] },
    { id: 's-run', kind: 'run', title: 'Hill run' },
  ] },
  { level: 2, name: 'Invest', goal: 'Own things that pay you back', color: '#1b7f53', lip: '#0f5637', nodes: [
    { id: 'i1', kind: 'lesson', title: 'Assets that earn', tip: 'An asset earns when it brings in more money than it costs to keep.', exercises: [
      { k: 'sort', ask: 'Does it earn, or only cost?', into: ['Earns', 'Costs'], items: [['Land rented to a farmer', 0], ['A parked car', 1], ['A home with a tenant', 0], ['A new TV', 1], ['A car used as a taxi', 0]], why: 'The same car can earn or only cost. It depends on how you use it.' },
      { k: 'amount', ask: 'A home costs RWF 5 million and earns RWF 500,000 a year. What is the yearly return?', max: 30, step: 5, answer: 10, unit: '%', why: '500,000 ÷ 5,000,000 is 10%. This lets you compare assets of different prices.' },
      { k: 'match', ask: 'Match the word to its meaning', pairs: [['Asset', 'Something you own that has value'], ['Income', 'Money coming in'], ['Return', 'What you earn on what you paid']], why: 'These three words come up in every investment.' },
      { k: 'choose', ask: 'Your tenant moves out. What changes first?', options: ['Your income stops', 'The home disappears', 'Your loan is cancelled'], answer: 0, why: 'An empty home earns nothing, but any loan payments continue.' },
    ] },
    { id: 'i2', kind: 'lesson', title: 'Borrowing well', tip: 'A loan has a price. Look at the total you repay, not only the monthly payment.', exercises: [
      { k: 'amount', ask: 'You borrow RWF 100,000 and repay RWF 112,000. What did the loan cost?', max: 30000, step: 2000, answer: 12000, unit: 'RWF', why: 'The cost is the extra you pay on top: RWF 12,000.' },
      { k: 'say', who: 'Teta', avatar: 4, says: 'The smallest monthly payment is always the cheapest loan.', answer: false, why: 'Small payments often mean a longer loan, so you pay interest for more months.' },
      { k: 'order', ask: 'Before you take a loan', steps: ['Check the total you will repay', 'Compare the payment with your income', 'Sign only if you can afford it'], why: 'Once you sign, the payments are a promise.' },
      { k: 'fill', ask: 'Complete the sentence', text: 'A longer loan has ___ payments but ___ interest.', tiles: ['more', 'smaller', 'no'], answer: ['smaller', 'more'], why: 'Each payment is easier, but you pay interest for longer.' },
    ] },
    { id: 'i-chest', kind: 'chest', title: 'Reward basket', coins: 150 },
    { id: 'i3', kind: 'lesson', title: 'When prices move', tip: 'Prices go up and down. What matters is what you do next.', exercises: [
      { k: 'say', who: 'Ineza', avatar: 1, says: 'My land lost value, so I’ve already lost that money.', answer: false, why: 'It becomes a real loss only if you sell at the lower price.' },
      { k: 'sort', ask: 'Calm or panic?', into: ['Calm', 'Panic'], items: [['Checking if the rent still comes in', 0], ['Selling everything tonight', 1], ['Reading why prices fell', 0], ['Borrowing to buy more', 1]], why: 'A calm check costs nothing. A rushed sale can cost a lot.' },
      { k: 'choose', ask: 'When does selling at a lower price make sense?', options: ['Whenever prices fall', 'When keeping it costs more than it earns', 'Never'], answer: 1, why: 'Selling can be right if the asset drains money every month.' },
      { k: 'order', ask: 'Prices just fell. What’s a good order?', steps: ['Check what the asset still earns', 'Compare it with what it costs', 'Decide to keep or sell'], why: 'Look at the numbers first, then decide.' },
    ] },
    { id: 'i-run', kind: 'run', title: 'Hill run' },
  ] },
  { level: 3, name: 'Grow', goal: 'Protect what you have, and plan far ahead', color: '#b84a26', lip: '#7e2f15', nodes: [
    { id: 'g1', kind: 'lesson', title: 'Spread the risk', tip: 'When you own different things, one falling price does less damage.', exercises: [
      { k: 'say', who: 'Hirwa', avatar: 0, says: 'Putting all my money in one place is the safest plan.', answer: false, why: 'If that one thing falls, everything falls with it.' },
      { k: 'amount', ask: 'Split RWF 90,000 equally between land, a car and savings. How much goes to each?', max: 60000, step: 5000, answer: 30000, unit: 'RWF', why: '90,000 ÷ 3 is RWF 30,000 each.' },
      { k: 'choose', ask: 'Which mix is spread best?', options: ['Three plots of land in one village', 'Land, a rented home and savings', 'One very big house'], answer: 1, why: 'Different kinds of assets rarely fall at the same time.' },
      { k: 'fill', ask: 'Complete the sentence', text: 'Own ___ things, so one fall hurts ___.', tiles: ['less', 'different', 'more'], answer: ['different', 'less'], why: 'That’s what diversifying means.' },
    ] },
    { id: 'g2', kind: 'lesson', title: 'Interest', tip: 'Interest is money a bank pays you for saving, or charges you for borrowing.', exercises: [
      { k: 'amount', ask: 'You keep RWF 100,000 in savings at 5% a year. How much interest after one year?', max: 20000, step: 1000, answer: 5000, unit: 'RWF', why: '5% of 100,000 is RWF 5,000. Ask your bank for its real rate.' },
      { k: 'match', ask: 'Match the word to its meaning', pairs: [['Deposit', 'Money you put in'], ['Withdrawal', 'Money you take out'], ['Interest', 'Extra paid for time']], why: 'You’ll see all three on a bank statement.' },
      { k: 'say', who: 'Teta', avatar: 4, says: 'If I leave the interest in my account, it can earn interest too.', answer: true, why: 'Yes. That’s called compounding, and it rewards patience.' },
      { k: 'choose', ask: 'Prices in the shops rise by 6% a year. Your savings earn 4%. What happens?', options: ['Your money buys a little less', 'Your money buys more', 'Nothing changes'], answer: 0, why: 'The amount grows, but prices grow faster.' },
    ] },
    { id: 'g-chest', kind: 'chest', title: 'Reward basket', coins: 300 },
    { id: 'g3', kind: 'lesson', title: 'Plan ahead', tip: 'Big goals get easier when you give them a date.', exercises: [
      { k: 'sort', ask: 'This year, or later?', into: ['This year', 'Later'], items: [['School shoes', 0], ['Building a house', 1], ['Money for old age', 1], ['A bus pass', 0]], why: 'Keep money for soon where you can reach it. Money for later can be invested.' },
      { k: 'choose', ask: 'What is an emergency fund for?', options: ['Costs you didn’t expect', 'A planned holiday', 'Daily transport'], answer: 0, why: 'It covers surprises, so you don’t have to sell or borrow.' },
      { k: 'order', ask: 'Build a plan', steps: ['Name the goal', 'Set the amount and the date', 'Save a part every month'], why: 'Amount and date tell you exactly how much to save each month.' },
      { k: 'amount', ask: 'You need RWF 60,000 in 6 months. How much should you save each month?', max: 30000, step: 2500, answer: 10000, unit: 'RWF', why: '60,000 ÷ 6 is RWF 10,000 a month.' },
    ] },
    { id: 'g-run', kind: 'run', title: 'Hill run' },
  ] },
]
export const NODES = UNITS.flatMap((u) => u.nodes.map((node) => ({ ...node, level: u.level })))
export const findNode = (id: string | null) => NODES.find((x) => x.id === id)

export type Done = Record<string, number>
/** A place opens when its level is reached and the place before it in the unit is finished. */
export function isOpen(id: string, done: Done, level: number) {
  const unit = UNITS.find((u) => u.nodes.some((x) => x.id === id))
  if (!unit || unit.level > level) return false
  const i = unit.nodes.findIndex((x) => x.id === id)
  // A basket nobody has opened yet doesn't hold up the next lesson
  const before = unit.nodes[i - 1]?.kind === 'chest' ? unit.nodes[i - 2] : unit.nodes[i - 1]
  return !before || !!done[before.id]
}
/** The next place to go: the newest unit first, so a new level always leads to new lessons. */
export function nextNode(done: Done, level: number, playable = false) {
  const open = NODES.filter((x) => !done[x.id] && isOpen(x.id, done, level) && !(playable && x.kind === 'chest'))
  return open.find((x) => x.level === level) ?? open[0]
}
/** Turns the share of right answers into the 0 to 3 score the rest of the game uses. */
export const scoreFor = (right: number, total: number) => { const p = total ? right / total : 0; return p >= 0.95 ? 3 : p >= 0.6 ? 2 : p >= 0.3 ? 1 : 0 }

/** The same mixed order every time, and never already solved. */
export function mix<T>(list: readonly T[]): T[] {
  if (list.length < 2) return [...list]
  return list.map((x, i) => ({ x, key: (i * 5 + 3) % 7 + i / 10 })).sort((a, b) => a.key - b.key).map((o) => o.x)
}
export function isRight(e: Exercise, given: unknown): boolean {
  switch (e.k) {
    case 'choose': case 'amount': case 'say': return given === e.answer
    case 'order': return Array.isArray(given) && given.length === e.steps.length && given.every((x, i) => x === e.steps[i])
    case 'fill': return Array.isArray(given) && given.length === e.answer.length && given.every((x, i) => x === e.answer[i])
    case 'sort': case 'match': return given === 0 // these report how many mistakes were made
  }
}
/** The right answer in words, for the feedback card. */
export function solution(e: Exercise): string {
  switch (e.k) {
    case 'choose': return e.options[e.answer]
    case 'amount': return e.unit === '%' ? `${e.answer}%` : `RWF ${e.answer.toLocaleString('en')}`
    case 'say': return e.answer ? 'Agree' : 'Disagree'
    case 'order': return e.steps.join(', then ').replace(/, then (\w)/g, (_, c) => `, then ${c.toLowerCase()}`)
    case 'fill': return e.answer.reduce((t, w) => t.replace('___', w), e.text)
    default: return ''
  }
}

/* ---------- Daily quests, framed as today's imihigo ---------- */
export type Tally = { day: string; lessons: number; right: number; perfect: number; claimed: string[] }
export const noTally: Tally = { day: '', lessons: 0, right: 0, perfect: 0, claimed: [] }
export const QUESTS = [
  { id: 'lesson', title: 'Finish 2 lessons', need: 2, of: 'lessons', coins: 20 },
  { id: 'right', title: 'Get 8 answers right', need: 8, of: 'right', coins: 30 },
  { id: 'perfect', title: 'Finish a lesson with no mistakes', need: 1, of: 'perfect', coins: 40 },
] as const
export const tallyToday = (t: Tally, day: string) => (t.day === day ? t : { ...noTally, day })
