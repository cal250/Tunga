/* Sounds are generated, so there are no audio files to load. */
import type { Prefs } from './game'

export type Feel = 'right' | 'wrong' | 'coin' | 'win'
// [frequency in Hz, start in seconds]
const NOTES: Record<Feel, [number, number][]> = {
  right: [[660, 0], [880, 0.09]],
  wrong: [[300, 0], [250, 0.13]],
  coin: [[990, 0], [1320, 0.07]],
  win: [[523, 0], [659, 0.11], [784, 0.22], [1047, 0.33]],
}
const BUZZ: Record<Feel, number[]> = { right: [20], wrong: [40, 40, 40], coin: [15], win: [30, 50, 80] }
let audio: AudioContext | undefined

export function feel(kind: Feel, prefs: Pick<Prefs, 'sound' | 'vibrate'>) {
  if (prefs.vibrate) navigator.vibrate?.(BUZZ[kind])
  if (!prefs.sound) return
  try {
    audio ??= new AudioContext()
    void audio.resume()
    for (const [hz, at] of NOTES[kind]) {
      const t = audio.currentTime + at
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      osc.type = 'triangle'
      osc.frequency.value = hz
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28)
      osc.connect(gain).connect(audio.destination)
      osc.start(t)
      osc.stop(t + 0.3)
    }
  } catch { /* no audio on this device */ }
}
