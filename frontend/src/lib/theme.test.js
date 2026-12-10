import { describe, expect, it } from 'vitest'
import { CATEGORIES } from './images'
import { categoryTone } from './theme'

describe('categoryTone', () => {
  it('gives concerts the sage tone', () => {
    expect(categoryTone('concert')).toEqual({ name: 'sage', tint: '#D2E1C8', ink: '#3E5C44' })
  })

  it('gives conferences the sky tone', () => {
    expect(categoryTone('conference')).toEqual({ name: 'sky', tint: '#CCDFEC', ink: '#2D5670' })
  })

  it('gives every category its own tone, so categories are told apart at a glance', () => {
    const names = CATEGORIES.map((category) => categoryTone(category).name)

    expect(new Set(names).size).toBe(CATEGORIES.length)
  })

  it('keeps every tone in the blue, green and beige family', () => {
    const family = ['sage', 'sky', 'mint', 'sand', 'butter', 'seafoam', 'olive']

    for (const category of CATEGORIES) {
      expect(family).toContain(categoryTone(category).name)
    }
  })

  it('falls back to a neutral sand tone for a category it does not know', () => {
    expect(categoryTone('opera')).toEqual({ name: 'neutral', tint: '#EAE1D1', ink: '#4A4438' })
  })
})
