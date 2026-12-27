import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { shieldModel } from './kit'
import { mountStage } from './stage'

/** A metal shield that spins in, then can be turned by dragging. */
export default function Trophy({ color, picture }: { color: string; picture?: string }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => mountStage(host.current!, (stage) => {
    const { scene, camera, renderer } = stage
    const maker = new THREE.PMREMGenerator(renderer)
    const env = maker.fromScene(new RoomEnvironment(), 0.03)
    scene.environment = env.texture
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    const key = new THREE.DirectionalLight('#fff3d8', 2.2); key.position.set(3, 4, 6)
    scene.add(key)
    const shield = shieldModel(color, picture)
    scene.add(shield)
    let angle = -7, speed = 0, dragging = false, from = 0, born = 0
    const el = renderer.domElement
    const down = (e: PointerEvent) => { dragging = true; from = e.clientX; el.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => { if (dragging) { const d = e.clientX - from; from = e.clientX; angle += d * 0.013; speed = d * 0.8 } }
    const up = () => { dragging = false }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    stage.onResize = (w, h) => { const tan = Math.tan((camera.fov * Math.PI) / 360); camera.position.set(0, 0, Math.max(1.85 / tan, 1.5 / (tan * (w / h)))); camera.lookAt(0, 0, 0) }
    stage.onFrame = (dt, t) => {
      born += dt
      if (!dragging) {
        speed *= Math.exp(-dt * 2)
        angle += speed * dt
        // Settle facing forward, by the shortest way round
        const home = Math.round(angle / (Math.PI * 2)) * Math.PI * 2
        if (Math.abs(speed) < 1.2) angle += ((born < 1.6 ? 0 : home) - angle) * (1 - Math.exp(-dt * 2.6))
      }
      shield.rotation.y = angle + Math.sin(t * 1.1) * 0.34
      shield.rotation.x = Math.sin(t * 0.8) * 0.06
      shield.scale.setScalar(Math.min(1, 0.4 + born * 1.1))
      shield.position.y = Math.sin(t * 1.4) * 0.05
    }
    return () => { env.dispose(); maker.dispose() }
  }), [color, picture])
  return <div className="stage3d trophy" ref={host} aria-hidden="true" />
}
