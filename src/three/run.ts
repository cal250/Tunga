/* The run: an endless hill path with three lanes. React shows the words; this file moves the world. */
import * as THREE from 'three'
import type { Look } from '../app/game'
import { HEX, SKIES, coin, group, hill, hut, lights, mat, mesh, pattern, person, tree } from './kit'
import type { Stage } from './stage'

const LANES = [-2.05, 0, 2.05]
type Thing = { obj: THREE.Object3D; kind: 'coin' | 'trap' | 'gate' | 'side'; lane: number; done?: boolean }
export type RunEvents = { coin: () => void; trap: () => void; asked: () => void; answered: (lane: number) => void }
export type Run = { left: () => void; right: () => void; choose: (lane: number) => void; next: () => void; finish: () => void }

export function buildRun(stage: Stage, look: Look, avatar: number, answers: number[], on: RunEvents): Run {
  const { scene, camera } = stage
  const sky = SKIES[look]
  scene.fog = new THREE.Fog(look === 'day' ? '#8fbdf0' : sky, 22, 58)
  lights(scene, look, 14)
  const ground = mesh(new THREE.PlaneGeometry(120, 90).rotateX(-Math.PI / 2), mat(look === 'night' ? '#1b5440' : '#2f8a5c'), 0, -0.06, -30)
  ground.castShadow = false
  scene.add(ground)
  const path = document.createElement('canvas'); path.width = 256; path.height = 256
  const g = path.getContext('2d')!
  g.fillStyle = '#ecd2a0'; g.fillRect(0, 0, 256, 256)
  g.fillStyle = HEX.navy; g.fillRect(0, 0, 22, 256); g.fillRect(234, 0, 22, 256)
  g.fillStyle = HEX.amber
  for (const x of [11, 245]) for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(x, i * 32); g.lineTo(x + 9, i * 32 + 16); g.lineTo(x, i * 32 + 32); g.lineTo(x - 9, i * 32 + 16); g.fill() }
  g.fillStyle = 'rgba(138,75,42,0.28)'
  for (const x of [88, 168]) for (let i = 0; i < 4; i++) g.fillRect(x - 2, i * 64 + 8, 4, 32)
  const tex = new THREE.CanvasTexture(path)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 14); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
  const track = mesh(new THREE.PlaneGeometry(6.9, 90).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }), 0, 0, -30)
  track.castShadow = false
  scene.add(track)

  const me = person(avatar)
  me.rotation.y = Math.PI
  scene.add(me)
  const things: Thing[] = []
  const add = (t: Thing) => { scene.add(t.obj); things.push(t); return t }
  const skins = [pattern(HEX.blue, HEX.white, HEX.amber, 6), pattern(HEX.light, HEX.pale, HEX.white, 6), pattern(HEX.sky, HEX.white, HEX.amber, 6)]
  for (let i = 0; i < 16; i++) {
    const s = i % 2 ? 1 : -1
    const o = i % 4 < 2 ? hill(5 + (i % 3), 3 + ((i * 5) % 4), 0.8, skins[i % 3]) : i % 8 === 2 ? hut() : tree(1.2)
    o.position.set(s * (i % 4 < 2 ? 12.5 + (i % 3) * 2 : 5.4 + (i % 3)), -0.05, -i * 4.6 + 4)
    if (i % 4 >= 2) o.scale.setScalar(1.7)
    add({ obj: o, kind: 'side', lane: 0 })
  }
  // An impulse buy: a shopping bag with a red tag
  const bag = () => { const b = group(mesh(new THREE.BoxGeometry(0.95, 0.95, 0.5), mat('#c5352b'), 0, 0.5, 0), mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 18, Math.PI), mat(HEX.white), 0, 0.97, 0)); const tag = mesh(new THREE.OctahedronGeometry(0.24).scale(1, 1, 0.2), mat(HEX.white), 0, 0.5, 0.28); b.add(tag); return b }
  const letter = (text: string) => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = HEX.navy; x.font = '600 96px "Outfit Variable", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 64, 70)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return new THREE.MeshBasicMaterial({ map: t })
  }
  const gate = (i: number) => {
    const post = mat(HEX.blue), top = mat(HEX.amber)
    const o = group(mesh(new THREE.BoxGeometry(0.2, 2.7, 0.3), post, -0.88, 1.35, 0), mesh(new THREE.BoxGeometry(0.2, 2.7, 0.3), post, 0.88, 1.35, 0), mesh(new THREE.BoxGeometry(2, 0.3, 0.4), top, 0, 2.75, 0), mesh(new THREE.BoxGeometry(0.95, 0.95, 0.14), letter('ABC'[i]), 0, 3.38, 0))
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 2.6), new THREE.MeshBasicMaterial({ color: HEX.light, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }))
    veil.position.y = 1.3; o.add(veil); o.userData = { post, top, veil: veil.material }
    return o
  }
  let lane = 1, k = 0, speed = 0, want = 9, dist = 0, trip = 0, cheer = 0, chosen = -1, state: 'collect' | 'ask' | 'stop' | 'end' = 'collect', left = 0
  const spawn = () => {
    state = 'collect'; chosen = -1; want = 10 + k; left = 0
    // Coins come in short lines, with a bag in another lane now and then
    for (let row = 0; row < 14; row++) {
      const at = [1, 0, 2, 1][(Math.floor(row / 4) + k) % 4]
      const c = coin(0.36); c.position.set(LANES[at], 0.85, -20 - row * 2.7)
      add({ obj: c, kind: 'coin', lane: at }); left++
      if (row % 5 === 3) { const b = at === 1 ? (row % 2 ? 0 : 2) : 1; const o = bag(); o.position.set(LANES[b], 0, -20 - row * 2.7 - 1); add({ obj: o, kind: 'trap', lane: b }) }
    }
  }
  const ask = () => {
    state = 'ask'; want = 7
    for (let i = 0; i < 3; i++) { const o = gate(i); o.position.set(LANES[i], 0, -34); add({ obj: o, kind: 'gate', lane: i }) }
    on.asked()
  }
  spawn()

  const sparks = Array.from({ length: 26 }, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), new THREE.MeshBasicMaterial({ color: HEX.amber })); m.visible = false; scene.add(m); return { m, v: new THREE.Vector3(), life: 0 } })
  let spark = 0
  const burst = (n: number, x: number, y: number, z: number, color: string) => { for (let i = 0; i < n; i++) { const s = sparks[spark++ % sparks.length]; s.m.position.set(x, y, z); (s.m.material as THREE.MeshBasicMaterial).color.set(color); s.v.set(Math.sin(i * 2.4 + spark) * 3, 2.5 + (i % 4), Math.cos(i * 2.4) * 2); s.life = 0.7; s.m.visible = true } }

  stage.onResize = (w, h) => {
    // Tall phones need a wider view to keep all three lanes in sight. Words cover the lower third.
    camera.fov = w / h < 0.7 ? 58 : 46
    camera.position.set(camera.position.x, 4.9, 8.3); camera.rotation.set(-0.225, 0, 0)
    camera.setViewOffset(w, h, 0, h * 0.13, w, h)
  }
  stage.onFrame = (dt, t) => {
    const gates = things.filter((x) => x.kind === 'gate')
    const near = gates[0]?.obj.position.z ?? -99
    // The run waits at the gates for as long as the player needs.
    if (state === 'ask') want = chosen < 0 ? Math.max(0, Math.min(7, (-9.5 - near) * 1.4)) : 14
    if (state === 'stop') want = 0
    speed += (want - speed) * (1 - Math.exp(-dt * (state === 'stop' ? 7 : 4)))
    if (speed < 0.02) speed = 0
    dist += speed * dt
    tex.offset.y = (dist * 14) / 90
    trip = Math.max(0, trip - dt); cheer = Math.max(0, cheer - dt)
    me.position.x += (LANES[lane] - me.position.x) * (1 - Math.exp(-dt * 11))
    camera.position.x += (me.position.x * 0.62 - camera.position.x) * (1 - Math.exp(-dt * 6))
    me.rotation.z = (me.position.x - LANES[lane]) * 0.16 + Math.sin(trip * 26) * trip * 0.35
    me.position.y = cheer > 0 ? Math.abs(Math.sin(cheer * 7)) * 0.75 : 0
    me.userData.run(t, Math.min(1, speed / 7))
    for (const x of [...things]) {
      const p = x.obj.position
      p.z += speed * dt
      if (x.kind === 'side') { if (p.z > 14) p.z -= 73.6; continue }
      if (x.kind === 'coin') x.obj.rotation.y = t * 3.2 + p.z * 0.2
      // Gates light up just ahead, so the runner stays in view
      if (!x.done && p.z > (x.kind === 'gate' ? -4.6 : -0.35)) {
        x.done = true
        const same = Math.abs(me.position.x - LANES[x.lane]) < 1
        if (x.kind === 'coin') { left--; if (same) { x.obj.visible = false; burst(5, p.x, 1, 0, HEX.amber); on.coin() } }
        if (x.kind === 'trap' && same) { trip = 0.8; speed *= 0.35; burst(7, p.x, 1, 0, '#c5352b'); on.trap() }
        if (x.kind === 'gate' && x.lane === lane) {
          state = 'stop'
          for (const y of gates) { const good = y.lane === answers[k]; const color = good ? '#23a865' : y.lane === lane ? '#c5352b' : '#7f8ba3'; for (const m of [y.obj.userData.post, y.obj.userData.top, y.obj.userData.veil]) m.color.set(color) }
          if (lane === answers[k]) { cheer = 1.35; burst(22, me.position.x, 1.6, 0, HEX.amber) }
          on.answered(lane)
        }
      }
      if (p.z > 9) { scene.remove(x.obj); things.splice(things.indexOf(x), 1); x.obj.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose() }) }
    }
    if (state === 'collect' && left === 0) ask()
    for (const s of sparks) { if (s.life <= 0) continue; s.life -= dt; s.v.y -= 9 * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x += dt * 8; s.m.visible = s.life > 0 }
    if (state === 'end') me.position.z -= dt * 7
  }
  const go = (to: number) => { if (state !== 'stop') lane = Math.max(0, Math.min(2, to)) }
  return {
    left: () => go(lane - 1), right: () => go(lane + 1),
    choose: (to) => { if (state === 'ask') { lane = to; chosen = to } },
    next: () => { k++; speed = 6; spawn() },
    finish: () => { state = 'end'; want = 11; cheer = 1.5 },
  }
}
