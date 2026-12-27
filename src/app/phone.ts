import { useEffect, useState } from 'react'

/** Shrinks the phone on short windows, so all of it stays in view. */
export function usePhoneSize() {
  const [size, setSize] = useState({ height: 844, zoom: 1 })
  useEffect(() => {
    const fit = () => {
      const room = innerHeight - 56
      setSize({ height: Math.max(720, Math.min(844, room)), zoom: Math.max(0.6, Math.min(1, room / 720)) })
    }
    fit()
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [])
  return size
}
