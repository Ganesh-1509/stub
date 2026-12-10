import { describe, expect, it } from 'vitest'
import { activeFilterCount, filtersFromParams, paramsFromFilters } from './filters'

describe('filters <-> URL', () => {
  it('reads known filters from the query string', () => {
    const params = new URLSearchParams('q=rock&category=concert&min_price=100&junk=1')

    expect(filtersFromParams(params)).toEqual({
      q: 'rock',
      category: 'concert',
      venue: '',
      date_from: '',
      date_to: '',
      min_price: '100',
      max_price: '',
    })
  })

  it('writes only the filters that are set, trimmed', () => {
    const params = paramsFromFilters({ q: '  jazz ', category: '', venue: 'Mumbai', max_price: '' })

    expect(params.toString()).toBe('q=jazz&venue=Mumbai')
  })

  it('counts filters other than the free-text search', () => {
    expect(activeFilterCount({ q: 'rock', category: 'concert', min_price: '10' })).toBe(2)
  })
})
