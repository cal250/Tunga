import { useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { PRICE_DAYS } from './game'

const W = 300, H = 150, PAD = 14
const n = (x: number) => x.toLocaleString('en')
/** Round numbers for the scale, such as 4,000 / 4,500 / 5,000. */
function ticks(lo: number, hi: number) {
  const raw = (hi - lo) / 3, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s >= raw)!
  const out: number[] = []
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(v)
  return out
}

/** What the player's assets were worth on each of the last 30 days. Slide a finger, or use the arrow keys, to read any day. */
export function PriceChart({ worth, kind }: { worth: number; kind: 'fall' | 'rise' }) {
  const path = PRICE_DAYS[kind], last = path.length - 1
  const before = Math.round(worth / path[last])
  const values = path.map((p, i) => (i === last ? worth : Math.round(before * p)))
  const [day, setDay] = useState<number | null>(null)
  const plot = useRef<HTMLDivElement>(null)

  const lo = Math.min(...values), hi = Math.max(...values)
  const x = (i: number) => (i / last) * W
  const y = (v: number) => PAD + ((hi - v) / (hi - lo)) * (H - PAD * 2)
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')
  // The colour fills the gap between the line and the starting price, so its size is the gain or loss
  const gap = (above: boolean) => {
    let d = '', open = false
    const base = y(before), inside = (v: number) => (above ? v > before : v < before)
    values.forEach((v, i) => {
      if (i) {
        const u = values[i - 1]
        if (inside(u) !== inside(v)) { const cx = (x(i - 1) + ((before - u) / (v - u)) * (x(i) - x(i - 1))).toFixed(1); d += open ? `L${cx} ${base.toFixed(1)}Z` : `M${cx} ${base.toFixed(1)}`; open = !open }
      }
      if (open) d += `L${x(i).toFixed(1)} ${y(v).toFixed(1)}`
    })
    return open ? `${d}L${W} ${base.toFixed(1)}Z` : d
  }

  const at = day ?? last, value = values[at], diff = value - before
  const ago = at === last ? 'today' : last - at === 1 ? 'yesterday' : `${last - at} days ago`
  const change = diff ? `${n(Math.abs(diff))} coins ${diff < 0 ? 'lower' : 'higher'}` : 'No change'
  const read = (e: PointerEvent) => { const r = plot.current!.getBoundingClientRect(); setDay(Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last)))) }
  const key = (e: KeyboardEvent) => {
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[e.key]
    if (to === undefined) return
    e.preventDefault(); setDay(Math.max(0, Math.min(last, to)))
  }
  const up = (v: number) => `${(y(v) / H) * 100}%`
  return (
    <figure className={`price is-${kind}`}>
      <figcaption>
        <span>Your assets {ago}</span>
        <strong><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#f2b145" /><path d="M12 5l5 7-5 7-5-7Z" fill="#0a2549" /></svg>{n(value)}</strong>
        <em className={diff < 0 ? 'is-down' : diff > 0 ? 'is-up' : ''}>{diff !== 0 && <svg viewBox="0 0 12 12" aria-hidden="true"><path d={diff < 0 ? 'M1.500 3.500h9L6 9.500Z' : 'M1.500 8.500h9L6 2.500Z'} /></svg>}{change}</em>
      </figcaption>
      <div className="price-row">
        <div className="price-plot" ref={plot} role="slider" tabIndex={0} aria-label="Worth of your assets over the last 30 days" aria-valuemin={0} aria-valuemax={last} aria-valuenow={at} aria-valuetext={`${ago}: ${n(value)} coins. ${diff ? `${change} than 30 days ago` : 'The starting price'}`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); read(e) }} onPointerMove={(e) => { if (e.pointerType === 'mouse' || e.buttons) read(e) }} onPointerUp={(e) => { if (e.pointerType !== 'mouse') setDay(null) }} onPointerCancel={() => setDay(null)} onPointerLeave={() => setDay(null)} onKeyDown={key} onBlur={() => setDay(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            {ticks(lo, hi).map((v) => <path key={v} d={`M0 ${y(v).toFixed(1)}H${W}`} className="price-grid" />)}
            <path d={gap(true)} className="price-gap is-up" /><path d={gap(false)} className="price-gap is-down" />
            <path d={`M0 ${y(before).toFixed(1)}H${W}`} className="price-start" />
            <path d={line} pathLength={1} className="price-line" />
            {day !== null && <path d={`M${x(at)} 0V${H}`} className="price-hair" />}
            <path d={`M${x(at)} ${y(value) - 10}l8 10-8 10-8-10Z`} className="price-mark" />
          </svg>
          <span className={`price-label ${kind === 'rise' ? 'is-below' : ''}`} style={{ top: up(before) }}>Before: {n(before)}</span>
        </div>
        <div className="price-scale" aria-hidden="true">{ticks(lo, hi).filter((v) => Math.abs(y(v) - y(before)) > 9 || v === before).map((v) => <span key={v} style={{ top: up(v) }}>{n(v)}</span>)}</div>
      </div>
      <p className="price-days" aria-hidden="true"><span>30 days ago</span><span>15</span><span>Today</span></p>
    </figure>
  )
}
