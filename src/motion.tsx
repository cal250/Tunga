import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

/** Set by scripts/export-figma.mjs: render plain labels and numbers, without animation twins. */
const isStatic = '__STATIC__' in globalThis

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Marks [data-reveal] elements as seen, gives each [data-parallax] element a --p from -1 to 1,
    and gives each [data-draw] element a --d from 0 to 1 as it crosses the screen. */
export function usePageMotion() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.setAttribute('data-seen', '')
      io.unobserve(e.target)
    }), { threshold: 0.15 })
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el))

    let frame = 0
    const still = reducedMotion()
    const update = () => {
      frame = 0
      document.documentElement.toggleAttribute('data-scrolled', scrollY > 60)
      document.querySelectorAll<HTMLElement>('[data-draw]').forEach((el) => {
        const { top, height } = el.getBoundingClientRect()
        const d = still ? 1 : (innerHeight * 0.92 - top) / (innerHeight * 0.62 + height)
        el.style.setProperty('--d', Math.max(0, Math.min(1, d)).toFixed(4))
      })
      if (still) return
      document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const { top, height } = el.getBoundingClientRect()
        if (top > innerHeight || top + height < 0) return
        const p = (top + height / 2 - innerHeight / 2) / ((innerHeight + height) / 2)
        el.style.setProperty('--p', p.toFixed(3))
      })
    }
    const onScroll = () => { frame ||= requestAnimationFrame(update) }
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
    }
  }, [])
}

const ramp = (x: number, from: number, to: number) => Math.max(0, Math.min(1, (x - from) / (to - from)))
/** Drives the pinned hero. --g grows the scene to full width, --r2 and --r3 open levels 2 and 3, --s is the whole journey. */
export function useJourney() {
  const ref = useRef<HTMLDivElement>(null)
  const [level, setLevel] = useState(1)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = ref.current
      if (!el) return
      const { top, height } = el.getBoundingClientRect()
      const s = ramp(-top, 0, height - innerHeight)
      const snap = (r: number) => (reducedMotion() ? Math.round(r) : r)
      el.style.setProperty('--g', ramp(-top, -innerHeight * 0.55, 0).toFixed(4))
      el.style.setProperty('--s', s.toFixed(4))
      el.style.setProperty('--r2', snap(ramp(s, 0.2, 0.42)).toFixed(4))
      el.style.setProperty('--r3', snap(ramp(s, 0.6, 0.82)).toFixed(4))
      setLevel(s < 0.31 ? 1 : s < 0.71 ? 2 : 3)
    }
    const queue = () => { frame ||= requestAnimationFrame(update) }
    update()
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', queue); removeEventListener('resize', queue) }
  }, [])
  return { ref, level }
}

/** True while at least a third of the element is on screen. */
export function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.33 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return [ref, on] as const
}

/** Label rolls up and is replaced by its twin while the fill rises. */
export function Button({ href, onClick, quiet, disabled, children }: { href?: string; onClick?: () => void; quiet?: boolean; disabled?: boolean; children: string }) {
  const inner = isStatic ? <span>{children}</span> : <><span className="roll"><span>{children}</span><span aria-hidden="true">{children}</span></span></>
  const cls = `button${quiet ? ' is-quiet' : ''}`
  return href ? <a className={cls} href={href}>{inner}</a> : <button type="button" className={cls} disabled={disabled} onClick={onClick}>{inner}</button>
}

/** Heading that rises out of a mask when it scrolls into view. */
export function Title({ children }: { children: ReactNode }) {
  return <h2 className="mask" data-reveal><span>{children}</span></h2>
}

/** Odometer digits. */
export function Digits({ value }: { value: number }) {
  if (isStatic) return <>{value.toLocaleString('en')}</>
  const digits = value.toLocaleString('en').split('')
  return (
    <span className="digits">
      <span className="sr-only">{value}</span>
      {digits.map((d, i) => d === ',' ? <span key={digits.length - i} aria-hidden="true">,</span> : (
        <span className="digit" key={digits.length - i} aria-hidden="true">
          <span style={{ transform: `translateY(${-10 * Number(d)}%)` }}>{'0123456789'.split('').map((n) => <i key={n}>{n}</i>)}</span>
        </span>
      ))}
    </span>
  )
}

export function useAnimatedDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  const timer = useRef(0)
  const [open, setOpen] = useState(false)
  const show = () => {
    clearTimeout(timer.current)
    ref.current?.showModal()
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)))
  }
  const hide = () => {
    setOpen(false)
    timer.current = window.setTimeout(() => ref.current?.close(), reducedMotion() ? 0 : 750)
  }
  return { ref, open, show, hide }
}
