import * as THREE from 'three'

export type Stage = { scene: THREE.Scene; camera: THREE.PerspectiveCamera; renderer: THREE.WebGLRenderer; onFrame: (dt: number, t: number) => void; onResize?: (w: number, h: number) => void }

/** Puts a 3D view inside an element. It stops drawing while hidden, and frees everything when removed. */
export function mountStage(host: HTMLElement, build: (s: Stage) => (() => void) | void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  host.append(renderer.domElement)
  const stage: Stage = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(32, 1, 0.1, 120), renderer, onFrame: () => {} }
  const undo = build(stage)
  const size = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1
    renderer.setSize(w, h, false)
    stage.camera.aspect = w / h
    stage.onResize?.(w, h)
    stage.camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(size)
  ro.observe(host)
  size()
  let seen = true, frame = 0, last = performance.now(), slow = 0
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting })
  io.observe(host)
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const raw = Math.max(0, (now - last) / 1000) // the first frame can be stamped before setup ended
    last = now
    if (!seen) return
    // Weaker phones get fewer pixels rather than a jerky picture.
    if (raw > 0.032 && raw < 0.5) { if (++slow === 50 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); size() } } else slow = Math.max(0, slow - 1)
    stage.onFrame(Math.min(raw, 0.05), now / 1000)
    renderer.render(stage.scene, stage.camera)
  }
  frame = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(frame)
    ro.disconnect(); io.disconnect(); undo?.()
    stage.scene.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      for (const x of m.material ? [m.material].flat() : []) { for (const v of Object.values(x)) if (v instanceof THREE.Texture) v.dispose(); x.dispose() }
    })
    renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove()
  }
}
