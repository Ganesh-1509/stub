/**
 * Motion helpers (design-motion-principles: purposeful, subtle, pausable).
 */

const MOTION_KEY = 'stub.motion'

/**
 * How far to tilt a card towards the pointer, in degrees, as { rx, ry }.
 * The centre gives no tilt; an edge gives the full `max`; never more than `max`.
 */
export function tiltFor(pointer, rect, max = 4) {
  const clamp = (value) => Math.max(-1, Math.min(1, value))
  const nx = clamp((pointer.x - (rect.left + rect.width / 2)) / (rect.width / 2))
  const ny = clamp((pointer.y - (rect.top + rect.height / 2)) / (rect.height / 2))
  const round = (value) => Math.round(value * 100) / 100 || 0 // `|| 0` turns -0 into 0
  return { rx: round(-ny * max), ry: round(nx * max) }
}

export function loadMotionPaused() {
  try {
    return localStorage.getItem(MOTION_KEY) === 'paused'
  } catch {
    return false
  }
}

export function saveMotionPaused(paused) {
  try {
    if (paused) localStorage.setItem(MOTION_KEY, 'paused')
    else localStorage.removeItem(MOTION_KEY)
  } catch {
    /* storage unavailable: the choice lasts for this page only */
  }
}

/** True when the device has a fine pointer that can hover, and motion is welcome. */
export function canTilt() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
