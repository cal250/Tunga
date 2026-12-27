// Writes self-contained pages into figma-export/, ready for Figma's HTML import.
// Needs the dev server on port 5188. Run: node scripts/export-figma.mjs
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { open } from './browser.mjs'
globalThis.__STATIC__ = true
mkdirSync('figma-export/photos', { recursive: true })
const U = 'http://localhost:5188/', part = process.argv[2]
const b64 = (f) => readFileSync(f).toString('base64')
const jpg = (f) => { const out = `figma-export/photos/${f.split('/').pop()}.jpg`; if (!existsSync(out)) execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGB");i.thumbnail((1500,1500));i.save(sys.argv[2],quality=84)', f, out]); return `data:image/jpeg;base64,${b64(out)}` }
const photos = (html) => html.replace(/src="[^"]*?(src\/photos\/[^"?]+)[^"]*"/g, (_, f) => `src="${jpg(f)}"`)
const font = (p) => b64(`node_modules/@fontsource-variable/${p}/files/${p}-latin-wght-normal.woff2`)
const faces = [['Outfit', 'outfit'], ['Figtree', 'figtree']].map(([n, p]) => `@font-face{font-family:'${n}';font-weight:100 900;src:url(data:font/woff2;base64,${font(p)}) format('woff2')}`).join('')
/** The stylesheets as they apply at one window size, so the result doesn't depend on Figma's window. */
const css = (w, h, extra = '') => ['src/tokens.css', 'src/styles.css', 'src/app/app.css'].map((f) => readFileSync(f, 'utf8')).join('\n')
  .replaceAll("'Outfit Variable'", "'Outfit'").replaceAll("'Figtree Variable'", "'Figtree'")
  .replace(/@media \((max|min)-width: (\d+)px\)/g, (_, k, n) => (k === 'max' ? w <= +n : w >= +n) ? '@media all' : '@media not all')
  .replace(/@media \(prefers-reduced-motion: reduce\)/g, '@media not all')
  .replace(/(\d*\.?\d+)vw/g, (_, n) => `${(n * w) / 100}px`).replace(/(\d*\.?\d+)d?vh/g, (_, n) => `${(n * h) / 100}px`)
  + '\n*,*::before,*::after{animation:none!important;transition:none!important}.confetti,.sr-only{display:none!important}body{margin:0;background:#fff}'
  // Figma can't read clipped gradient text, so it is white here and gets its gradient in Figma
  + '.phone .moment h1,.phone .welcome-text h1{background:none!important;color:#fff!important}' + extra
const page = (name, body, style) => { writeFileSync(`figma-export/${name}.html`, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${name}</title><style>${faces}${style}</style></head><body>${body}</body></html>`); console.log(name, Math.round(body.length / 1024) + ' KB', (body.match(/class="cut/g) || []).length, 'frames') }
/** Removes what can't be seen, so layers in Figma stay clean. */
const CLEAN = `window.clean=(el)=>{const c=el.cloneNode(true);const a=[el,...el.querySelectorAll('*')],b=[c,...c.querySelectorAll('*')];const dead=[];a.forEach((x,i)=>{const s=getComputedStyle(x);if(s.display==='none'||(s.visibility==='hidden'&&!(x instanceof SVGElement))||x.matches('.sr-only,.confetti,.curtain,script'))dead.push(b[i]);if(x.matches('input[type=range]')){const d=document.createElement('div');d.className='range';d.innerHTML='<i style="width:'+x.style.getPropertyValue('--at')+'"></i><b style="left:'+x.style.getPropertyValue('--at')+'"></b>';b[i].replaceWith(d)}});dead.forEach(x=>x.remove());c.removeAttribute('inert');c.querySelectorAll('[inert]').forEach(x=>x.removeAttribute('inert'));c.querySelectorAll('[aria-label]').forEach(x=>{});return c.outerHTML};window.w=ms=>new Promise(r=>setTimeout(r,ms));`
const PHONE = `.phone .body + .foot{margin-top:-1px;padding-top:13px}.phone .foot + .tab-room,.phone .body + .tab-room,.sheet + .tab-room{margin-top:-1px;height:87px}.device{animation:none;padding:0;border-radius:0;background:none;box-shadow:none;width:390px}.device::before,.device::after{display:none}.phone{border-radius:0!important}.row{display:flex;flex-wrap:wrap;gap:60px;width:4000px}.range{position:relative;height:14px;border-radius:7px;background:#e3e9f1}.range i{display:block;height:14px;border-radius:7px;background:var(--amber-500)}.range b{position:absolute;top:-10px;width:34px;height:34px;margin-left:-17px;border:5px solid #fff;border-radius:50%;background:var(--blue-700);box-shadow:0 2px 8px rgb(10 37 73 / .35)}`
const start = async (w, h, port, opt) => { const c = await open(w, h, port, opt); await c.send('Page.addScriptToEvaluateOnNewDocument', { source: `globalThis.__STATIC__=true` }); if (!opt?.gl) await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); return c }

if (part === 'system') {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
  const { default: Sheet } = await vite.ssrLoadModule('/scripts/figma-sheet.tsx')
  page('system', photos(renderToStaticMarkup(createElement(Sheet))).replace(/<span class="sr-only">[^<]*<\/span>/g, ''), css(1440, 900, readFileSync('scripts/figma-sheet.css', 'utf8')))
  await vite.close(); process.exit(0)
}
if (part === 'landing') {
  for (const [name, w, h, port] of [['landing', 1440, 900, 9801], ['landing-phone', 390, 844, 9802]]) {
    const c = await start(w, h, port, { mobile: w < 500 })
    await c.go(U); await c.sleep(2600); await c.js(CLEAN)
    const [top, stages, rest] = await c.js(`document.querySelectorAll('[data-reveal]').forEach(e=>e.setAttribute('data-seen',''));document.documentElement.removeAttribute('data-scrolled');await w(300);
      const j=document.querySelector('.journey');const L=[1,2,3].map(n=>{const s=j.querySelector('.journey-stage').cloneNode(true);s.querySelectorAll('.journey-photo').forEach((p,i)=>{if(i!==n-1)p.remove()});s.querySelectorAll('.journey-edge').forEach(e=>e.remove());s.querySelectorAll('.journey-lines li').forEach((l,i)=>{if(i===n-1)l.classList.add('is-on');else l.remove()});s.querySelectorAll('.journey-marks svg').forEach((m,i)=>m.classList.toggle('is-on',i<n));return s.outerHTML});
      const r=document.querySelector('#root').cloneNode(true);const live=document.querySelector('#root');const html=clean(live);const d=document.createElement('div');d.innerHTML=html;d.querySelector('.journey').innerHTML='@@';return ['',L,d.firstElementChild.innerHTML]`)
    const stage = (n) => `<div class="journey still-stage">${stages[n]}</div>`
    const body = `<div class="cut site" aria-label="Landing page">${rest.replace('@@', stages[0]).replace(/<div class="journey"[^>]*>/, '<div class="journey still-stage">')}</div>` + (w > 500 ? `<div class="cut site" aria-label="Scroll to Level 2">${stage(1)}</div><div class="cut site" aria-label="Scroll to Level 3">${stage(2)}</div><div class="cut site opening" aria-label="Opening screen">${await c.js(`const d=document.createElement('div');d.innerHTML=(await import('/node_modules/.vite/deps/react-dom_server.browser.js').catch(()=>null))?'':'';return ''`)}@@OPEN</div>` : '')
    const vite = w > 500 ? await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' }) : null
    const L = vite && await vite.ssrLoadModule('/src/logo.tsx')
    page(name, photos(body.replace('@@OPEN', L ? renderToStaticMarkup(createElement('div', { className: 'opening-in' }, createElement(L.Logo, { light: true }), createElement(L.ForBank))) : '')), css(w, h, `.site{position:relative;width:${w}px;overflow:hidden;background:#fff}.site .header{position:absolute;width:${w}px}.still-stage{--g:1;--s:0;height:${h}px!important;margin-top:${w > 500 ? 36 : 28}px}.site>.still-stage{margin-top:0}.journey-stage{position:relative!important;top:0;height:${h}px!important}.journey-photo{clip-path:none!important}.journey-scene{clip-path:none!important}.photo-1,.photo-2,.photo-3{--r:1}.journey-lines .mask-line>span{transform:none}.wrap{width:${w}px}.opening{height:${h}px;background:var(--navy-900)}.opening-in{display:grid;place-items:center;height:${h}px}.opening .brand{width:220px;height:112px}.opening .for-bank{position:absolute;bottom:40px}`))
    await vite?.close(); console.log(c.errors); c.close()
  }
  process.exit(0)
}
// ---- App screens, taken from the running app
if (part === 'app-3') { // In-between screens the prototype needs, from a saved game
  const c = await start(1440, 950, 9805), S = {}
  const base = { name: 'Aline', avatar: 1, level: 1, goal: 'Phone', tier: 1, coins: 550, done: { s1: 3, s2: 3, 's-chest': 1, s3: 2 }, prefs: { confetti: false } }, home = { id: 'Home', value: 5000, income: 480 }
  for (const [name, o] of [['Hills, goal ready', { screen: 'home' }], ['Learning path, run open', { screen: 'learn' }], ['Hills, Level 2', { screen: 'home', level: 2, bought: true, coins: 1500 }], ['Hills, Level 3', { screen: 'home', level: 3, bought: true, coins: 1900, assets: [home], month: 8, earned: 3500, market: 'handled', exchanged: true, linked: true, deposited: 3000, arrived: true, medal: 1 }]]) {
    await c.go(U + 'app.html'); await c.js(`localStorage.setItem('tunga-game-v1',JSON.stringify(${JSON.stringify({ ...base, ...o })}));location.reload()`); await c.sleep(1800); await c.js(CLEAN); if (/run open/.test(name)) await c.js(`document.querySelector('.learn-body').firstElementChild.style.marginTop='-230px'`); S[name] = await c.js(`return clean(document.querySelector('.phone'))`)
  }
  console.log(c.errors); c.close()
  page('app-3', `<div class="row">${Object.entries(S).map(([n, h]) => `<div class="cut device" aria-label="${n}">${photos(h)}</div>`).join('')}</div>`, css(1440, 950, PHONE)); process.exit(0)
}
const c = await start(1440, 950, 9803), S = {}
const grab = async (name) => { S[name] = await c.js(`return clean(document.querySelector('.phone'))`) }
const at = async (id) => { await c.go(`${U}app.html?screen=${id}`, ".phone .screen > *"); await c.js(CLEAN) }
const one = async (name, id, js) => { await at(id); if (js) { await c.js(js); await c.sleep(350) } await grab(name) }
if (part === 'app-1') {
  for (const [n, id, js] of [['Welcome', 'welcome'], ['Profile', 'profile'], ['Choose a region', 'profile', `document.querySelector('.select-box').click()`], ['Choose a goal', 'goal'], ['Your own goal', 'own'], ['Choose a tier', 'tier'], ['Sign the pledge', 'pledge'], ['Hills', 'home'], ['Learning path', 'learn'], ['Lesson tip', 'quiz']]) await one(n, id, js)
  const solve = `const e=(()=>{const x=document.querySelector('.lesson-body').textContent,t=document.querySelector('.lesson-body h1').textContent;for(const n of P.NODES)if(n.kind==='lesson'&&/^s[12]$/.test(n.id))for(const e of n.exercises)if(e.k==='say'?x.includes(e.says):e.ask===t)return e})();const T=[...document.querySelectorAll('.lesson-body .tap')],by=x=>T.find(b=>b.textContent===x||b.textContent.endsWith(x));if(e.k==='choose')T[e.answer].click();if(e.k==='say')T[e.answer?0:1].click();if(e.k==='sort')for(const i of e.items){document.querySelectorAll('.sort .opts .tap')[i[1]].click();await w(450)}if(e.k==='match')for(const [a,b] of e.pairs){by(a).click();await w(50);by(b).click();await w(60)}if(e.k==='order')for(const x of e.steps){by(x).click();await w(40)}if(e.k==='fill')for(const x of e.answer){T.find(b=>b.textContent===x).click();await w(50)}await w(120);`
  const foot = `document.querySelector('.lesson-foot .button').click();await w(300);`
  const begin = async (id) => { await at('learn'); await c.js(`window.P=await import('/src/app/path.ts');document.querySelector('[data-node="${id}"] button').click();await w(300);${foot}`) }
  await begin('s1'); await grab('Sort cards'); await c.js(solve + foot + foot); await c.js(solve); await grab('Choose an answer'); await c.js(foot); await grab('Right answer'); await c.js(foot); await grab('Agree or disagree'); await c.js(solve + foot + foot)
  await c.js(`document.querySelectorAll('.lesson-body .tap')[1].click();await w(100)`); await grab('Put in order')
  await begin('s2'); await c.js(solve + foot + foot); await c.js(`for(let i=0;i<4;i++){document.querySelector('[aria-label=More]').click();await w(30)}`); await grab('Set an amount'); await c.js(foot); await grab('Wrong answer'); await c.js(foot)
  await c.js(`document.querySelectorAll('.lesson-body .tap')[0].click();await w(100)`); await grab('Match pairs'); await c.js(`document.querySelectorAll('.lesson-body .tap')[0].click();await w(60);` + solve + foot + foot); await c.js(`document.querySelectorAll('.lesson-body .tap')[1].click();await w(100)`); await grab('Fill the gaps')
} else {
  for (const [n, id, js] of [['Lesson result', 'result'], ['Congratulations', 'cheer'], ['Goal reached', 'badge'], ['Level 2 begins', 'level2'], ['Choose an asset', 'invest'], ['Compare assets', 'invest', `[...document.querySelectorAll('.phone button')].find(b=>b.textContent==='Compare').click()`], ['Not enough coins', 'short'], ['Loan offer', 'loan'], ['Rental plan', 'plan'], ['My assets', 'portfolio'], ['Prices fall', 'market'], ['Prices rise', 'rise'], ['Level 2 complete', 'badge2'], ['Ranking', 'leaderboard'], ['Medal', 'medal'], ['Medal to coins', 'convert'], ['Link BK account', 'link'], ['Confirm deposit', 'deposit'], ['Money deposited', 'done'], ['Quests and badges', 'badges'], ['Mentor a player', 'mentor'], ['Settings', 'settings'], ['BK link fails', 'linkfail'], ['Deposit on its way', 'sending'], ['No internet', 'home', `Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});dispatchEvent(new Event('offline'))`]]) await one(n, id, js)
}
console.log(c.errors); c.close()
if (part === 'app-2') { // The hill run is a live 3D scene, so its picture is a render and the controls stay editable
  const g = await start(1440, 950, 9804, { gl: true })
  await g.go(U + 'app.html'); await g.js(`localStorage.setItem('tunga-game-v1',JSON.stringify({screen:'learn',level:1,name:'Aline',avatar:1,done:{s1:3,s2:3,'s-chest':1,s3:2}}));location.reload()`); await g.sleep(2500); await g.js(CLEAN)
  await g.js(`document.querySelector('[data-node="s-run"] button').click()`)
  const run = async (name) => { const html = await g.js(`return clean(document.querySelector('.phone'))`); await g.js(`document.head.insertAdjacentHTML('beforeend','<style id=hide>.run>*:not(.stage3d),.status{visibility:hidden!important}.phone{border-radius:0!important}</style>')`); const r = await g.js(`const r=document.querySelector('.run').getBoundingClientRect();return [r.left,r.top,r.width,r.height]`); const p = (await g.send('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { x: r[0], y: r[1], width: r[2], height: r[3], scale: 2 } })).result.data; await g.js(`document.querySelector('#hide').remove()`); S[name] = html.replace(/<canvas[^>]*><\/canvas>/, `<img alt="3D scene" style="display:block;width:390px;height:844px;object-fit:cover" src="data:image/jpeg;base64,${p}">`) }
  await g.sleep(4500); await run('Hill run'); for (let i = 0; i < 80 && !(await g.js(`return !!document.querySelector('.run-gates')`)); i++) await g.sleep(300); await g.sleep(2500); await run('Hill run, choose a gate'); g.close()
}
const names = Object.keys(S), half = part === 'app-1' ? [names] : [names]
for (const list of half) for (let i = 0; i * 20 < list.length; i++) page(`${part}${list.length > 20 ? 'ab'[i] : ''}`, `<div class="row">${list.slice(i * 20, i * 20 + 20).map((n) => `<div class="cut device" aria-label="${n}">${photos(S[n])}</div>`).join('')}</div>`, css(1440, 950, PHONE))
process.exit(0)
