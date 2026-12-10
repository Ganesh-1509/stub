import { afterEach, describe, expect, it } from 'vitest'
import { loadMotionPaused, saveMotionPaused, tiltFor } from './motion'

const rect = { left: 100, top: 200, width: 400, height: 300 }

describe('tiltFor', () => {
  it('does not tilt when the pointer is at the centre', () => {
    expect(tiltFor({ x: 300, y: 350 }, rect)).toEqual({ rx: 0, ry: 0 })
  })

  it('turns towards a pointer on the right edge by the full amount', () => {
    expect(tiltFor({ x: 500, y: 350 }, rect, 4)).toEqual({ rx: 0, ry: 4 })
  })

  it('tips the top towards the viewer when the pointer is at the top edge', () => {
    expect(tiltFor({ x: 300, y: 200 }, rect, 4)).toEqual({ rx: 4, ry: 0 })
  })

  it('tilts both ways in the bottom-left corner', () => {
    expect(tiltFor({ x: 100, y: 500 }, rect, 4)).toEqual({ rx: -4, ry: -4 })
  })

  it('never tilts past the maximum, even outside the card', () => {
    expect(tiltFor({ x: 2000, y: -500 }, rect, 4)).toEqual({ rx: 4, ry: 4 })
  })

  it('scales with the maximum it is given', () => {
    expect(tiltFor({ x: 400, y: 350 }, rect, 6)).toEqual({ rx: 0, ry: 3 })
  })
})

describe('motion pause preference', () => {
  afterEach(() => localStorage.clear())

  it('is off by default', () => {
    expect(loadMotionPaused()).toBe(false)
  })

  it('is remembered once saved', () => {
    saveMotionPaused(true)

    expect(loadMotionPaused()).toBe(true)
  })

  it('can be turned back on', () => {
    saveMotionPaused(true)
    saveMotionPaused(false)

    expect(loadMotionPaused()).toBe(false)
  })
})
