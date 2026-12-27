import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

/** A dropdown in the app's own style. Opens upwards when there is no room below. */
export function Select({ id, value, options, onChange, startOpen = false }: { id: string; value: string; options: string[]; onChange: (value: string) => void; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen)
  const [up, setUp] = useState(false)
  const [at, setAt] = useState(Math.max(0, options.indexOf(value)))
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const typed = useRef({ text: '', time: 0 })
  const key = useId()

  const show = () => {
    const box = root.current!.getBoundingClientRect()
    const area = (root.current!.closest('.body') ?? document.documentElement).getBoundingClientRect()
    const need = box.height * options.length + 24
    setUp(area.bottom - box.bottom < need && box.top - area.top > area.bottom - box.bottom)
    setAt(Math.max(0, options.indexOf(value)))
    setOpen(true)
  }
  const pick = (i: number) => { onChange(options[i]); setOpen(false) }

  useEffect(() => {
    if (!open || startOpen) return
    list.current?.scrollIntoView({ block: 'nearest' })
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (e.key === 'Tab') { setOpen(false); return }
    if (e.key === 'Escape') { if (open) { e.preventDefault(); setOpen(false) } return }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (open) pick(at); else show(); return }
    if (step) { e.preventDefault(); if (open) setAt((at + step + options.length) % options.length); else show(); return }
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); if (!open) show(); setAt(e.key === 'Home' ? 0 : options.length - 1); return }
    if (e.key.length === 1) {
      // Typing the first letters jumps to a match
      const now = Date.now()
      typed.current = { text: (now - typed.current.time < 700 ? typed.current.text : '') + e.key.toLowerCase(), time: now }
      const found = options.findIndex((o) => o.toLowerCase().startsWith(typed.current.text))
      if (found >= 0) { if (!open) show(); setAt(found) }
    }
  }
  return (
    <div className={`select ${open ? 'is-open' : ''} ${up ? 'is-up' : ''}`} ref={root}>
      <button type="button" id={id} className="select-box" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${key}-list`} aria-activedescendant={open ? `${key}-${at}` : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKeyDown}>
        <span>{value}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.500l6 6 6-6" /></svg>
      </button>
      {open && (
        <ul className="select-list" id={`${key}-list`} role="listbox" aria-labelledby={id} ref={list}>
          {options.map((o, i) => (
            <li key={o} id={`${key}-${i}`} role="option" aria-selected={o === value} className={i === at ? 'is-at' : ''} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setAt(i) }} onClick={() => pick(i)}>
              {o}{o === value && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 9-7 9-7-9Z" /></svg>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
