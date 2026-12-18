/**
 * Mutable, render-loop-friendly state shared between the DOM and the 3D scene.
 * No React re-renders: the DOM writes, useFrame reads.
 */
export const spark = {
  /** 0 → 1 as the crystal assembles after ignition */
  intro: 0,
  /** set by DOM: 0..1 flare impulse, decays in the render loop */
  flare: 0,
  /** dims the core (404 page) */
  dim: false,
  /** screen-space point the crystal should lean toward (px), or null */
  lean: null as null | { x: number; y: number },
  /** smoothed scroll velocity from Lenis (px/frame) */
  velocity: 0,
}

export const flareSpark = (amount = 1) => { spark.flare = Math.max(spark.flare, amount) }
export const leanSpark = (p: { x: number; y: number } | null) => { spark.lean = p }

export type SparkTier = 'high' | 'mid' | 'low'

/**
 * Starting tier: high = desktop glass, mid = phones (real glass, fewer samples), low = software GL.
 * CPU-core and memory counts are not used: privacy browsers (Brave) fake them, which put fast Macs
 * on the fallback crystal. A slow GPU is caught at runtime instead (PerformanceMonitor steps down).
 */
export function sparkTier(): SparkTier {
  if (softwareGL()) return 'low'
  return matchMedia('(max-width: 767px)').matches ? 'mid' : 'high'
}

function softwareGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    if (!gl) return true
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const r = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r)
  } catch { return false }
}

export const lowerTier = (t: SparkTier): SparkTier => (t === 'high' ? 'mid' : 'low')
