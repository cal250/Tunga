/** New players who need advice. The mentor picks what to tell them. */
export const ADVICE = [
  { who: 'Ineza', avatar: 3, says: 'I got my first salary! I want to buy everything today.', options: ['Enjoy it, you can save next year', 'Put some aside first, then spend', 'Borrow more and buy even more'], answer: 1, why: 'Saving first means the money is safe before the shopping starts.' },
  { who: 'Hirwa', avatar: 0, says: 'Prices fell and I’m scared. Should I sell everything?', options: ['Sell it all tonight', 'Take a loan to feel better', 'Wait, and check what each asset still earns'], answer: 2, why: 'A lower price is only a real loss if you sell at that price.' },
  { who: 'Teta', avatar: 4, says: 'Someone called and asked for my mobile banking PIN.', options: ['Never share it, and call the bank yourself', 'Share it if they sound polite', 'Send it by message instead'], answer: 0, why: 'A bank never asks for your PIN. Use the official number to check.' },
]
export type Question = { q: string; options: string[]; answer: number; why: string }
export const QUIZZES: Record<'basics' | 'investing' | 'market', Question[][]> = {
  basics: [
    [
      { q: 'What does a budget help you do?', options: ['Earn a higher salary', 'Decide where your money goes', 'Avoid paying bills'], answer: 1, why: 'A budget is a plan for your money, made before you spend it.' },
      { q: 'You save RWF 5,000 a week. How much is that after 8 weeks?', options: ['RWF 13,000', 'RWF 58,000', 'RWF 40,000'], answer: 2, why: '5,000 × 8 is RWF 40,000. Small, regular amounts add up.' },
      { q: 'What is an emergency fund for?', options: ['Costs you didn’t expect', 'A planned holiday', 'Daily transport'], answer: 0, why: 'It covers surprises, so you don’t have to borrow or sell something.' },
    ],
    [
      { q: 'Which of these is a need?', options: ['A newer phone', 'Rent', 'A concert ticket'], answer: 1, why: 'Needs come first. Wants can wait until needs and savings are covered.' },
      { q: 'You earn RWF 200,000 and save 10%. How much do you save?', options: ['RWF 20,000', 'RWF 2,000', 'RWF 10,000'], answer: 0, why: '10% of 200,000 is RWF 20,000.' },
      { q: 'Who should you share your mobile banking PIN with?', options: ['A bank agent', 'A close friend', 'Nobody'], answer: 2, why: 'A bank will never need your PIN. Keep it to yourself.' },
    ],
  ],
  investing: [
    [
      { q: 'A home costs 5,000 coins and earns 500 a year. What is the yearly return?', options: ['5%', '10%', '50%'], answer: 1, why: '500 ÷ 5,000 is 10%. This lets you compare assets of different prices.' },
      { q: 'Same loan, same monthly rate. Which term costs less in total?', options: ['3 months', '12 months', 'They cost the same'], answer: 0, why: 'You pay interest for fewer months, although each payment is larger.' },
      { q: 'When is borrowing to invest most risky?', options: ['When income covers payments', 'When you have savings', 'When income doesn’t cover payments'], answer: 2, why: 'If the asset can’t cover the payment, the rest comes from your own pocket.' },
    ],
    [
      { q: 'You reinvest your rent instead of spending it. What happens?', options: ['Your income can grow', 'Your risk disappears', 'You owe more tax each day'], answer: 0, why: 'New assets bring in more income, although some risk always remains.' },
      { q: 'What should you check before signing a loan?', options: ['Only the monthly payment', 'The total you will repay', 'The colour of the form'], answer: 1, why: 'A small monthly payment can hide a high total cost.' },
      { q: 'You miss a loan payment. What is the best first step?', options: ['Ignore the reminders', 'Take a second loan', 'Contact the lender early'], answer: 2, why: 'Lenders can often adjust a plan if you speak to them early.' },
    ],
  ],
  market: [[
    { q: 'Prices fall, but your tenant still pays rent. What have you lost so far?', options: ['Nothing, unless you sell', 'All your income', 'Your whole asset'], answer: 0, why: 'A lower price becomes a real loss only when you sell at that price.' },
    { q: 'What makes a falling market easier to handle?', options: ['One large asset', 'Several kinds of assets', 'A larger loan'], answer: 1, why: 'Different assets rarely fall by the same amount at the same time.' },
    { q: 'When does selling at a lower price make sense?', options: ['Whenever prices move', 'Never', 'When keeping it costs more than it earns'], answer: 2, why: 'Selling can be right if the asset drains money every month.' },
  ]],
}
