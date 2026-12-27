// Drives a separate, invisible Chrome for checking screens. Nothing here ships with the app.
// Usage: const c = await open(width, height, port, { mobile, gl }); await c.go(url); await c.js('return document.title'); await c.shot(file); c.close()
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'

export async function open(w, h, port, { mobile = false, gl = false } = {}) {
  const dir = mkdtempSync(`${tmpdir()}/tunga-chrome-`)
  const flags = gl ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--disable-gpu']
  const p = spawn('google-chrome', ['--headless=new', ...flags, '--hide-scrollbars', '--mute-audio', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore' })
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  let page
  for (let i = 0; i < 50 && !page; i++) { await sleep(200); try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page') } catch { /* still starting */ } }
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((r) => { ws.onopen = r })
  let id = 0
  const waiting = new Map(), errors = []
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id) { waiting.get(d.id)(d); waiting.delete(d.id) }
    else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description)
    else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value).join(' '))
  }
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
  await send('Runtime.enable'); await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile })
  const js = async (code) => {
    const r = await send('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true, userGesture: true })
    if (r.result.exceptionDetails) throw Error(r.result.exceptionDetails.exception?.description)
    return r.result.result.value
  }
  const go = async (url, ready = '#root>*') => {
    await send('Page.navigate', { url }); await sleep(400)
    for (let i = 0; i < 60; i++) { if (await js(`return document.readyState==='complete'&&!!document.querySelector(${JSON.stringify(ready)})`).catch(() => false)) break; await sleep(200) }
    await sleep(900)
  }
  const shot = async (file) => writeFileSync(file, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'))
  const close = () => { ws.close(); p.kill(); setTimeout(() => { try { rmSync(dir, { recursive: true, force: true, maxRetries: 3 }) } catch { /* Chrome is still closing */ } }, 800) }
  return { send, js, sleep, errors, go, shot, close }
}
