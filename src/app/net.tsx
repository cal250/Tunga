import { Component, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

/** Whether the phone has a connection right now. */
export function useOnline() {
  const [on, setOn] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false)
  useEffect(() => {
    const read = () => setOn(navigator.onLine)
    addEventListener('online', read); addEventListener('offline', read)
    return () => { removeEventListener('online', read); removeEventListener('offline', read) }
  }, [])
  return on
}

/** A thin line at the top while offline, and for a moment after the connection returns. */
export function NetBar() {
  const on = useOnline(), was = useRef(on)
  const [back, setBack] = useState(false)
  useEffect(() => {
    if (on && !was.current) { setBack(true); const t = setTimeout(() => setBack(false), 3000); was.current = on; return () => clearTimeout(t) }
    was.current = on
    if (!on) setBack(false)
  }, [on])
  return <div className={`net ${!on ? 'is-off' : back ? 'is-back' : ''}`} role="status">{!on ? <p><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9c5-5 13-5 18 0M6.500 12.500c3-3 8-3 11 0M10 16c1-1 3-1 4 0M4 4l16 16" /></svg><span><b>You’re offline.</b> Keep playing, it’s all saved.</span></p> : back ? <p><b>You’re back online</b></p> : null}</div>
}

/** Shows the simple version when a 3D part can't be loaded, for example without internet. */
export class Safe extends Component<{ instead: ReactNode; children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() { return this.state.broken ? this.props.instead : this.props.children }
}

/** The shape of a screen in pale blue. Appears only if loading takes longer than half a second. */
export const Skeleton = () => <div className="skeleton" role="status" aria-label="Loading"><i /><i /><i /><i /><i /></div>
