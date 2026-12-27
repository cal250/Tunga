/* Kept apart from the 3D library, so checking for support doesn't download it. */
let supported: boolean | undefined
export function hasWebGL() {
  if (supported === undefined) {
    try { const gl = document.createElement('canvas').getContext('webgl2'); supported = !!gl; gl?.getExtension('WEBGL_lose_context')?.loseContext() } catch { supported = false }
  }
  return supported
}
