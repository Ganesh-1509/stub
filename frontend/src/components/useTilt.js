import { useCallback } from 'react'
import { canTilt, tiltFor } from '../lib/motion'

/**
 * Subtle 3D tilt towards the pointer, for cards you can act on.
 *
 * - Writes the transform straight to the element's style on pointer move (no React
 *   re-render, no CSS-variable cascade), and a light sheen position for ::after.
 * - Leaving resets it; the card's CSS `transition` eases it back, and because it's a
 *   transition (not a keyframe animation) it can be interrupted mid-way.
 * - Off on touch screens and under prefers-reduced-motion.
 */
export default function useTilt(max = 4) {
  const onPointerMove = useCallback(
    (event) => {
      if (!canTilt()) return
      const el = event.currentTarget
      const rect = el.getBoundingClientRect()
      const { rx, ry } = tiltFor({ x: event.clientX, y: event.clientY }, rect, max)
      el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px) scale(1.02)`
      el.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`)
      el.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`)
    },
    [max],
  )

  const onPointerLeave = useCallback((event) => {
    event.currentTarget.style.transform = ''
  }, [])

  return { onPointerMove, onPointerLeave }
}
