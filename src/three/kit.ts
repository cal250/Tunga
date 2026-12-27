/* Small 3D models made in code, in the same colours as the drawings. */
import * as THREE from 'three'
import type { Look } from '../app/game'

export const HEX = { blue: '#034ea2', sky: '#1e6ac0', light: '#6fa8e6', pale: '#e6eef6', navy: '#0a2549', amber: '#f2b145', deep: '#e39614', white: '#ffffff', green: '#2f8f5b', leaf: '#1f7048', earth: '#8a4b2a', silver: '#c5d0e7', bronze: '#c9824a' }
export const SKIES: Record<Look, string> = { day: '#1e6ac0', sunset: '#c4532d', night: '#06172f' }
const FACES = [['#8d5a3b', '#14100e', '#f2b145'], ['#6b4129', '#14100e', '#1e6ac0'], ['#a56a45', '#2a1a14', '#ffffff'], ['#5a3522', '#1b1210', '#e39614'], ['#7b4c30', '#14100e', '#6fa8e6'], ['#94603e', '#2a1a14', '#034ea2']]

export const mat = (color: string, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...more })
export function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
export function group(...parts: THREE.Object3D[]) { const g = new THREE.Group(); g.add(...parts); return g }

/** Imigongo-style zigzags and diamonds, painted once and wrapped around hills. */
export function pattern(ground: string, line: string, accent: string, repeat: number, rows = 3) {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 512
  const g = c.getContext('2d')!
  g.fillStyle = ground; g.fillRect(0, 0, 256, 512)
  const step = 512 / rows
  for (let r = 0; r < rows; r++) {
    const y = r * step
    g.strokeStyle = line; g.lineWidth = step * 0.075; g.lineJoin = 'miter'
    for (const o of [0.14, 0.32]) { g.beginPath(); for (let i = -1; i <= 9; i++) g.lineTo(i * 32, y + step * (o + (i % 2 ? 0.13 : 0))); g.stroke() }
    g.fillRect(0, 0, 0, 0)
    g.fillStyle = accent
    for (let i = 0; i <= 4; i++) { const x = i * 64, m = y + step * 0.76, s = step * 0.15; g.beginPath(); g.moveTo(x, m - s); g.lineTo(x + s * 1.1, m); g.lineTo(x, m + s); g.lineTo(x - s * 1.1, m); g.fill() }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(repeat, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}
export function hill(radius: number, height: number, top: number, map: THREE.Texture) {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= 22; i++) { const k = i / 22; pts.push(new THREE.Vector2(radius + (top - radius) * k, height * (0.5 - 0.5 * Math.cos(Math.PI * k)))) }
  pts.push(new THREE.Vector2(0, height))
  return mesh(new THREE.LatheGeometry(pts, 56), new THREE.MeshStandardMaterial({ map, roughness: 0.9, side: THREE.DoubleSide }))
}

export function house(night = false) {
  const glass = mat(HEX.light, night ? { emissive: '#ffcf6b', emissiveIntensity: 1.3 } : {})
  const roof = mesh(new THREE.ConeGeometry(1.75, 0.95, 4), mat(HEX.amber), 0, 1.6, 0)
  roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.82)
  return group(mesh(box(2, 1.15, 1.5), mat(HEX.white), 0, 0.57, 0), roof, mesh(box(0.42, 0.75, 0.08), mat(HEX.blue), 0, 0.38, 0.76), mesh(box(0.38, 0.38, 0.08), glass, -0.62, 0.68, 0.76), mesh(box(0.38, 0.38, 0.08), glass, 0.62, 0.68, 0.76))
}
export function hut() {
  const wall = mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.75, 20), new THREE.MeshStandardMaterial({ map: pattern(HEX.white, HEX.navy, HEX.white, 2, 1), roughness: 0.9 }), 0, 0.37, 0)
  return group(wall, mesh(new THREE.ConeGeometry(1, 1.05, 20), mat(HEX.amber), 0, 1.2, 0), mesh(box(0.32, 0.5, 0.1), mat(HEX.navy), 0, 0.25, 0.63))
}
export function apartments(night = false) {
  const g = new THREE.Group()
  const glass = mat(night ? '#ffcf6b' : HEX.blue, night ? { emissive: '#ffcf6b', emissiveIntensity: 1 } : {})
  for (const [x, w, h, c] of [[-0.55, 1.15, 3.1, HEX.white], [0.62, 0.95, 2.2, HEX.silver]] as const) {
    g.add(mesh(box(w, h, 1.1), mat(c), x, h / 2, 0), mesh(box(w + 0.12, 0.12, 1.22), mat(HEX.amber), x, h + 0.06, 0))
    for (let r = 0; r < Math.floor(h / 0.5) - 1; r++) for (const s of [-1, 1]) for (const z of [0.56, -0.56]) g.add(mesh(box(0.24, 0.26, 0.05), glass, x + s * w * 0.24, 0.5 + r * 0.5, z))
  }
  return g
}
export function car() {
  const g = group(mesh(box(1.7, 0.36, 0.8), mat(HEX.white, { roughness: 0.35 }), 0, 0.38, 0), mesh(box(0.95, 0.34, 0.7), mat(HEX.navy, { roughness: 0.2 }), -0.08, 0.72, 0), mesh(box(1.72, 0.07, 0.82), mat(HEX.amber), 0, 0.34, 0))
  for (const x of [-0.52, 0.52]) for (const z of [-0.38, 0.38]) { const w = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 16), mat('#16181d'), x, 0.2, z); w.rotation.x = Math.PI / 2; g.add(w) }
  return g
}
export function field() {
  const g = new THREE.Group()
  const plants = new THREE.InstancedMesh(new THREE.ConeGeometry(0.13, 0.36, 5), mat('#58b36b'), 35)
  plants.castShadow = true
  const m = new THREE.Matrix4()
  for (let i = 0; i < 35; i++) plants.setMatrixAt(i, m.makeTranslation((i % 7) * 0.36 - 1.08, 0.24, Math.floor(i / 7) * 0.42 - 0.84))
  g.add(mesh(box(2.7, 0.12, 2.2), mat(HEX.earth), 0, 0.04, 0), plants)
  return g
}
export function tree(tall = 1) {
  return group(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 6), mat('#5b3a22'), 0, 0.25, 0), mesh(new THREE.OctahedronGeometry(0.42).scale(0.85, 1.35 * tall, 0.85), mat(HEX.green, { flatShading: true }), 0, 0.42 + 0.5 * tall, 0))
}
export function coin(size = 0.32) {
  const g = new THREE.Group()
  const disc = mesh(new THREE.CylinderGeometry(size, size, size * 0.28, 24), mat(HEX.amber, { roughness: 0.35, metalness: 0.25, emissive: HEX.deep, emissiveIntensity: 0.25 }))
  disc.rotation.x = Math.PI / 2
  const mark = mesh(new THREE.OctahedronGeometry(size * 0.55).scale(0.7, 1, 0.42), mat(HEX.navy))
  g.add(disc, mark)
  return g
}

export type Person = THREE.Group & { userData: { run: (t: number, pace: number) => void } }
export function person(avatar: number): Person {
  const [skin, hair, shirt] = FACES[avatar] ?? FACES[0]
  const s = mat(skin), h = mat(hair), c = mat(shirt), p = mat(avatar === 5 ? HEX.amber : HEX.navy)
  const limb = (m: THREE.Material, len: number, r: number, x: number, y: number) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.add(mesh(new THREE.CapsuleGeometry(r, len, 4, 10), m, 0, -len / 2, 0)); return g }
  const legs = [limb(p, 0.46, 0.115, -0.15, 0.7), limb(p, 0.46, 0.115, 0.15, 0.7)]
  const arms = [limb(s, 0.4, 0.085, -0.37, 1.24), limb(s, 0.4, 0.085, 0.37, 1.24)]
  legs.forEach((l) => l.add(mesh(box(0.2, 0.12, 0.34), mat(HEX.white), 0, -0.6, 0.05)))
  const head = group(mesh(new THREE.SphereGeometry(0.31, 24, 18), s))
  if (avatar !== 3) { const cap = mesh(new THREE.SphereGeometry(0.335, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), avatar === 2 ? mat(HEX.amber) : h, 0, 0.03, -0.03); cap.rotation.x = -0.32; head.add(cap) }
  if (avatar === 1) head.add(mesh(new THREE.SphereGeometry(0.15, 16, 12), h, 0, 0.42, -0.05))
  if (avatar === 2) head.add(mesh(new THREE.SphereGeometry(0.17, 16, 12), mat(HEX.deep), 0, 0.32, -0.16))
  if (avatar === 4) for (const x of [-0.27, -0.1, 0.1, 0.27]) head.add(mesh(new THREE.CapsuleGeometry(0.05, 0.42, 3, 8), h, x, -0.2, -0.24))
  if (avatar === 5) head.add(mesh(new THREE.SphereGeometry(0.46, 20, 16), h, 0, 0.14, -0.14))
  head.position.y = 1.68
  const body = group(mesh(new THREE.CapsuleGeometry(0.27, 0.36, 6, 14), c, 0, 1.03, 0), ...arms, head)
  // A patterned band across the shirt
  body.add(mesh(new THREE.CylinderGeometry(0.283, 0.283, 0.14, 20), new THREE.MeshStandardMaterial({ map: pattern(HEX.navy, HEX.white, HEX.white, 5, 1) }), 0, 1.02, 0))
  const g = group(body, ...legs) as Person
  g.userData.run = (t, pace) => {
    const k = Math.sin(t * 11) * 0.95 * pace
    legs[0].rotation.x = k; legs[1].rotation.x = -k; arms[0].rotation.x = -k * 0.9; arms[1].rotation.x = k * 0.9
    body.position.y = Math.abs(Math.sin(t * 11)) * 0.07 * pace + Math.sin(t * 2.4) * 0.012
    body.rotation.x = -0.13 * pace
  }
  return g
}

export function lights(scene: THREE.Scene, look: Look, span = 12) {
  const night = look === 'night'
  scene.add(new THREE.HemisphereLight(night ? '#6f8fd0' : look === 'sunset' ? '#ffd9b0' : '#dcebff', night ? '#0b1a38' : '#4d6b52', night ? 1.1 : 1.7))
  const sun = new THREE.DirectionalLight(night ? '#a9c1ff' : look === 'sunset' ? '#ffb66b' : '#fff1d6', night ? 1.1 : 2.6)
  sun.position.set(9, 15, 11)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, far: 50 })
  scene.add(sun)
}

/** The shield from the badges, cut from metal. */
export function shieldModel(color: string, picture?: string) {
  const outline = (k: number) => { const s = new THREE.Shape(); s.moveTo(0, 1.46 * k); s.bezierCurveTo(0.66 * k, 1.0 * k, k, 0.5 * k, k, 0); s.bezierCurveTo(k, -0.5 * k, 0.66 * k, -1 * k, 0, -1.46 * k); s.bezierCurveTo(-0.66 * k, -k, -k, -0.5 * k, -k, 0); s.bezierCurveTo(-k, 0.5 * k, -0.66 * k, k, 0, 1.46 * k); return s }
  const solid = (s: THREE.Shape, depth: number, m: THREE.Material, bevel = 0.05) => { const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 28 }); g.translate(0, 0, -depth / 2); return mesh(g, m) }
  const metal = mat(color, { metalness: 0.85, roughness: 0.26 })
  const enamel = mat(HEX.navy, { metalness: 0.35, roughness: 0.35 })
  const rim = outline(1); rim.holes.push(outline(0.8))
  const diamond = (k: number) => { const s = new THREE.Shape(); s.moveTo(0, k); s.lineTo(k * 0.62, 0); s.lineTo(0, -k); s.lineTo(-k * 0.62, 0); s.closePath(); return s }
  const g = group(solid(rim, 0.3, metal), solid(outline(0.8), 0.14, enamel, 0.02))
  if (picture) {
    g.add(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.36, 48).rotateX(Math.PI / 2), metal))
    new THREE.TextureLoader().load(picture, (t) => { t.colorSpace = THREE.SRGBColorSpace; for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.52, 48), new THREE.MeshBasicMaterial({ map: t })); f.position.z = s * 0.186; if (s < 0) f.rotation.y = Math.PI; g.add(f) } })
  } else { const d = diamond(0.86); d.holes.push(diamond(0.46)); g.add(solid(d, 0.28, metal, 0.035), solid(diamond(0.26), 0.3, metal, 0.03)) }
  return g
}
