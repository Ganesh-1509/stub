import { describe, expect, it } from 'vitest'
import { seatMap, ticketCode } from './ticket'

describe('ticketCode', () => {
  it('is the booking number padded to six digits and the event code', () => {
    expect(ticketCode({ id: 99, event: { code: 'HAMLET-PRI' } })).toBe('STUB-000099-HAMLET-PRI')
  })

  it('does not truncate long booking numbers', () => {
    expect(ticketCode({ id: 1234567, event: { code: 'X' } })).toBe('STUB-1234567-X')
  })
})

function count(cells, kind) {
  return cells.filter((cell) => cell === kind).length
}

describe('seatMap', () => {
  it('draws one cell per seat for a small venue', () => {
    const cells = seatMap({ capacity: 12, available: 5, selecting: 2 })

    expect(cells).toHaveLength(12)
    expect(count(cells, 'sold')).toBe(7)
    expect(count(cells, 'yours')).toBe(2)
    expect(count(cells, 'free')).toBe(3)
  })

  it('puts sold seats first, then yours, then the free ones', () => {
    expect(seatMap({ capacity: 5, available: 3, selecting: 1 })).toEqual([
      'sold',
      'sold',
      'yours',
      'free',
      'free',
    ])
  })

  it('scales a big venue down to at most 120 cells, keeping the proportions', () => {
    const cells = seatMap({ capacity: 1200, available: 300, selecting: 0 })

    expect(cells).toHaveLength(120)
    expect(count(cells, 'sold')).toBe(90)
    expect(count(cells, 'free')).toBe(30)
  })

  it('always shows at least one cell for your seats and for any seats left', () => {
    const cells = seatMap({ capacity: 30000, available: 12, selecting: 2 })

    expect(count(cells, 'yours')).toBeGreaterThanOrEqual(1)
    expect(count(cells, 'free')).toBeGreaterThanOrEqual(1)
    expect(cells).toHaveLength(120)
  })

  it('never shows more of your seats than are free', () => {
    const cells = seatMap({ capacity: 10, available: 2, selecting: 5 })

    expect(count(cells, 'yours')).toBe(2)
    expect(count(cells, 'free')).toBe(0)
  })
})
