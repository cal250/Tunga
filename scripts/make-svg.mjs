// Turns figma-export/*.html into layered SVG files for dragging into Figma. Run after export-figma.mjs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open } from './browser.mjs'
const JOBS = { system: ['1 Design system', 1700], landing: ['3 Landing page', 1440], 'landing-phone': ['2 App', 390], 'app-1': ['2 App', 4000], 'app-2a': ['2 App', 4000], 'app-2b': ['2 App', 4000], 'app-3': ['2 App', 4000] }
// The order a player meets the screens
const ORDER = ['Landing page', 'Welcome', 'Profile', 'Choose a region', 'Choose a goal', 'Your own goal', 'Choose a tier', 'Sign the pledge', 'Hills', 'Learning path', 'Lesson tip', 'Sort cards', 'Choose an answer', 'Right answer', 'Agree or disagree', 'Put in order', 'Set an amount', 'Wrong answer', 'Match pairs', 'Fill the gaps', 'Hill run', 'Hill run, choose a gate', 'Lesson result', 'Congratulations', 'Goal reached', 'Level 2 begins', 'Choose an asset', 'Compare assets', 'Not enough coins', 'Loan offer', 'Rental plan', 'My assets', 'Prices fall', 'Prices rise', 'Level 2 complete', 'Ranking', 'Medal', 'Medal to coins', 'Link BK account', 'Confirm deposit', 'Money deposited', 'Quests and badges', 'Mentor a player', 'Settings', 'BK link fails', 'Deposit on its way', 'No internet', 'Hills, goal ready', 'Learning path, run open', 'Hills, Level 2', 'Hills, Level 3']
const name = process.argv[2], [folder, w] = JOBS[name], dir = `figma-files/${folder}`
mkdirSync(dir, { recursive: true })
const c = await open(w, 950, 9900 + Object.keys(JOBS).indexOf(name))
await c.send('Page.navigate', { url: `file://${resolve(`figma-export/${name}.html`)}` }); await c.sleep(2000)
await c.js(readFileSync('scripts/to-svg.js', 'utf8') + ';await document.fonts.ready;materialize()')
const n = await c.js(`return [...document.querySelectorAll('.cut')].map(e=>e.getAttribute('aria-label'))`), seen = {}
for (let i = 0; i < n.length; i++) {
  const svg = await c.js(`return toSvg(document.querySelectorAll('.cut')[${i}])`); let file
  if (folder === '2 App') file = `${String(ORDER.indexOf(n[i]) + 1).padStart(2, '0')} ${n[i]}`
  else if (name === 'system') file = i < 9 ? `${i} ${n[i].replace(/^\d /, '')}` : `Component ${n[i]}`
  else file = `${i + 1} ${n[i]}`
  if (/^00/.test(file)) console.log('no place for', n[i])
  writeFileSync(`${dir}/${file}.svg`, svg); seen[file] = Math.round(svg.length / 1024)
}
console.log(name, Object.keys(seen).length, 'files', Object.values(seen).reduce((a, b) => a + b, 0), 'KB', c.errors); c.close()
