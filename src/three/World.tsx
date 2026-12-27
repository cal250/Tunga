import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Look } from '../app/game'
import { HEX, apartments, car, coin, field, hill, house, hut, lights, mesh, mat, pattern, person, tree } from './kit'
import { mountStage } from './stage'

type Tap = { name: string; note: string }
// Remembers what already stood on the hills, so only new things rise out of the ground.
const built = new Set<string>()

/** The player's hills as a small world. Drag to turn it, tap things to see what they do. */
export default function World({ owned, look, avatar, notes, first }: { owned: string[]; look: Look; avatar: number; notes: Record<string, string>; first: string }) {
  const host = useRef<HTMLDivElement>(null)
  const [tap, setTap] = useState<Tap | null>(null)
  const key = owned.join()
  useEffect(() => mountStage(host.current!, (stage) => {
    const { scene, camera } = stage
    const night = look === 'night'
    lights(scene, look)
    const world = new THREE.Group()
    scene.add(world)

    // The base: a round table of land with a patterned edge
    const side = new THREE.MeshStandardMaterial({ map: pattern(HEX.navy, HEX.amber, HEX.white, 26, 1), roughness: 0.9 })
    const base = new THREE.Mesh(new THREE.CylinderGeometry(9, 8.3, 1.5, 72), [side, mat('#2b7f55'), mat(HEX.navy)])
    base.position.y = -0.75; base.receiveShadow = true
    world.add(base)
    const road = mesh(new THREE.RingGeometry(7.1, 8.3, 72).rotateX(-Math.PI / 2), mat('#e4c48a'), 0, 0.02, 0)
    road.castShadow = false
    world.add(road)
    for (const [r, h, top, x, z, a, b, c, n] of [
      [4.3, 2.9, 1.7, 0.3, 0.2, HEX.blue, HEX.white, HEX.amber, 7], [3.3, 3.9, 1.35, 3.3, -3.4, HEX.light, HEX.pale, HEX.white, 6],
      [3.1, 2.1, 1.55, -3.9, -2.6, HEX.sky, HEX.white, HEX.amber, 6], [2.5, 1.0, 1.75, -3.1, 3.4, '#3f9d66', HEX.pale, HEX.amber, 5], [2.1, 0.9, 0.8, 3.9, 2.9, HEX.sky, HEX.white, HEX.amber, 4],
    ] as const) { const m = hill(r, h, top, pattern(a, b, c, n)); m.position.set(x, 0, z); world.add(m) }

    const things: { obj: THREE.Group; name: string; note: string; hop: number }[] = []
    const rising: { obj: THREE.Object3D; to: number; t: number }[] = []
    const put = (id: string, obj: THREE.Group, x: number, y: number, z: number, scale: number, turn = 0, name = id, note = '') => {
      obj.position.set(x, y, z); obj.rotation.y = turn; obj.scale.setScalar(scale)
      if (!built.has(id)) { if (built.size) { obj.scale.setScalar(0.001); rising.push({ obj, to: scale, t: -0.5 - rising.length * 0.3 }) } }
      world.add(obj); things.push({ obj, name, note, hop: 0 })
      return obj
    }
    put('hut', hut(), 3.9, 0.9, 2.9, 0.95, 0.5, 'Your first home', first)
    if (owned.includes('Home')) put('Home', house(night), 0.3, 2.88, 0.2, 1.05, 0.25, 'Home', notes.Home)
    if (owned.includes('Apartments')) put('Apartments', apartments(night), 3.3, 3.88, -3.4, 0.95, 0.35, 'Apartments', notes.Apartments)
    if (owned.includes('Land')) put('Land', field(), -3.1, 1, 3.4, 0.92, 0.3, 'Land', notes.Land)
    const ride = owned.includes('Car') ? put('Car', car(), 7.7, 0.02, 0, 0.95, 0, 'Car', notes.Car) : null
    built.add('hut'); owned.forEach((o) => built.add(o))
    // Empty places show a floating diamond, so there is always something to aim for
    const spots = ([['Home', 0.3, 2.88, 0.2], ['Apartments', 3.3, 3.88, -3.4], ['Land', -3.1, 1, 3.4]] as const).filter(([id]) => !owned.includes(id)).map(([, x, y, z]) => { const c = coin(0.42); c.position.set(x, y + 1, z); c.userData.y = y + 1; world.add(c); return c })
    const me = person(avatar)
    me.position.set(1.5, 2.88, 1.1); me.scale.setScalar(0.62); me.rotation.y = 0.35
    world.add(me); things.push({ obj: me, name: 'You', note: 'These hills are yours to build.', hop: 0 })
    for (const [x, z, y, s] of [[-3.9, -2.6, 2.1, 1], [-4.6, -1.9, 2.05, 0.75], [-3.2, -3.4, 2.05, 0.85], [6.2, 0.9, 0, 0.9], [5.6, 4.6, 0, 1], [-6.3, 0.8, 0, 1.1], [-5.8, 1.9, 0, 0.8], [0.3, 6.1, 0, 0.9], [1.4, 5.6, 0, 0.7], [-0.9, -6, 0, 1], [6, -1.4, 0, 0.8]]) { const t = tree(0.9 + (Math.abs(x * 7) % 3) / 6); t.position.set(x, y, z); t.scale.setScalar(s); world.add(t) }
    const clouds = [[-6, 5.3, -4, 1], [5.5, 5.9, -2.5, 0.8], [0.5, 6.3, -6, 0.7]].map(([x, y, z, s]) => {
      const c = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: night ? '#5e76a8' : '#ffffff', emissive: night ? '#1b2c52' : '#ffffff', emissiveIntensity: night ? 1 : 0.42, roughness: 1, transparent: true, opacity: 0.93 })
      for (const [a, b, r] of [[0, 0, 0.8], [0.8, -0.1, 0.6], [-0.8, -0.12, 0.55], [0.25, 0.35, 0.55]]) { const q = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), m); q.position.set(a, b, 0); c.add(q) }
      c.position.set(x, y, z); c.scale.setScalar(s); world.add(c); return c
    })
    const orb = new THREE.Mesh(new THREE.SphereGeometry(night ? 1.1 : 1.6, 32, 24), new THREE.MeshBasicMaterial({ color: night ? HEX.pale : HEX.amber, fog: false }))
    orb.position.set(7, 9.5, -16); scene.add(orb)
    if (night) { const g = new THREE.BufferGeometry(); const p: number[] = []; for (let i = 0; i < 90; i++) p.push(((i * 37) % 60) - 30, 4 + ((i * 17) % 20), -22 - (i % 5)); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: HEX.amber, size: 0.16 }))) }

    // Turning, with a little glide after letting go
    let angle = -0.25, speed = 0, dragging = false, from = 0, moved = 0, idle = 0
    const el = stage.renderer.domElement
    const down = (e: PointerEvent) => { dragging = true; from = e.clientX; moved = 0; speed = 0; el.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => { if (!dragging) return; const d = e.clientX - from; from = e.clientX; moved += Math.abs(d); speed = d * 0.55; angle += d * 0.0095; idle = 0 }
    const ray = new THREE.Raycaster()
    const up = (e: PointerEvent) => {
      if (!dragging) return
      dragging = false
      if (moved > 7) return
      const r = el.getBoundingClientRect()
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera)
      const hit = things.map((t) => ({ t, d: ray.intersectObject(t.obj, true)[0]?.distance ?? Infinity })).sort((a, b) => a.d - b.d)[0]
      if (hit && hit.d < Infinity) { hit.t.hop = 1; setTap({ name: hit.t.name, note: hit.t.note }) } else setTap(null)
    }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { dragging = false })
    const turn = (e: Event) => { angle += (e as CustomEvent<number>).detail; idle = 0 }
    host.current!.addEventListener('turnworld', turn)

    stage.onResize = (w, h) => {
      // Fit the whole table across, whatever the shape of the space
      const tan = Math.tan((camera.fov * Math.PI) / 360)
      const dist = Math.max(9.4 / (tan * (w / h)), 8.2 / tan)
      camera.position.set(0, dist * 0.42 + 1, dist * 0.92)
      camera.lookAt(0, 1.5, 0)
      camera.setViewOffset(w, h, 0, h * 0.02, w, h)
    }
    stage.onFrame = (dt, t) => {
      idle += dt
      if (!dragging) { speed *= Math.exp(-dt * 3); angle += speed * dt * 0.5 + (idle > 3 ? dt * 0.09 : 0) }
      world.rotation.y = angle
      me.userData.run(t * 0.5, 0.06)
      spots.forEach((c, i) => { c.rotation.y = t * 1.8 + i; c.position.y = c.userData.y + Math.sin(t * 2 + i) * 0.12 })
      clouds.forEach((c, i) => { c.position.x += dt * (0.12 + i * 0.04); if (c.position.x > 8) c.position.x = -8; c.rotation.y = -angle })
      if (ride) { const a = t * 0.28; ride.position.x = Math.cos(a) * 7.7; ride.position.z = Math.sin(a) * 7.7; ride.rotation.y = -a - Math.PI / 2 }
      for (const r of rising) { r.t += dt * 1.5; const k = Math.max(0, Math.min(1, r.t)); r.obj.scale.setScalar(Math.max(0.001, r.to * (k === 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2))) }
      for (const x of things) { if (!x.hop) continue; const y0 = (x.obj.userData.y0 ??= x.obj.position.y); x.hop = Math.max(0, x.hop - dt * 1.8); x.obj.position.y = y0 + Math.sin(x.hop * Math.PI) * 0.6 }
    }
    const node = host.current!
    return () => node.removeEventListener('turnworld', turn)
  }), [key, look, avatar])
  const nudge = (by: number) => host.current?.dispatchEvent(new CustomEvent('turnworld', { detail: by }))
  return (
    <>
      <div className="stage3d" ref={host} role="img" tabIndex={0} aria-label={`Your hills in 3D${owned.length ? `, with ${owned.join(', ').toLowerCase()}` : ''}. Use the left and right arrow keys to turn them.`} onKeyDown={(e) => { if (e.key === 'ArrowLeft') nudge(-0.35); if (e.key === 'ArrowRight') nudge(0.35) }} />
      <p className="world-note" aria-live="polite">{tap ? <><b>{tap.name}</b> {tap.note}</> : 'Drag to turn. Tap to explore.'}</p>
    </>
  )
}
