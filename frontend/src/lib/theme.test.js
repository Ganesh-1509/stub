import { describe, expect, it } from 'vitest'
import { categoryTone } from './theme'
import { CATEGORIES } from './images'

describe('categoryTone', () => {
  it('gives concerts the rose tone', () => {
    expect(categoryTone('concert')).toEqual({ name: 'rose', tint: '#FBD9E3', ink: '#7A2340' })
  })

  it('gives every category its own tone, so categories are told apart at a glance', () => {
    const names = CATEGORIES.map((category) => categoryTone(category).name)

    expect(new Set(names).size).toBe(CATEGORIES.length)
  })

  it('falls back to a neutral tone for a category it does not know', () => {
    expect(categoryTone('opera')).toEqual({ name: 'neutral', tint: '#EFEAE3', ink: '#3A3640' })
  })
})
