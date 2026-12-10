import { describe, expect, it } from 'vitest'
import { availability, formatPrice, maxTickets } from './format'

const event = (overrides = {}) => ({
  seats_available: 500,
  capacity: 1000,
  has_started: false,
  ...overrides,
})

describe('formatPrice', () => {
  it('shows free events as "Free"', () => {
    expect(formatPrice(0)).toBe('Free')
  })

  it('formats rupees with Indian digit grouping and no paise for whole amounts', () => {
    expect(formatPrice(250000)).toBe('₹2,50,000')
  })

  it('keeps paise when there are any', () => {
    expect(formatPrice(49.99)).toBe('₹49.99')
  })
})

describe('availability', () => {
  it('says an event that has started can no longer be booked', () => {
    expect(availability(event({ has_started: true }))).toMatchObject({
      state: 'started',
      label: 'Already started',
    })
  })

  it('says sold out when no seats are left', () => {
    expect(availability(event({ seats_available: 0 }))).toMatchObject({
      state: 'soldout',
      label: 'Sold out',
    })
  })

  it('warns when only a few seats are left', () => {
    expect(availability(event({ seats_available: 6, capacity: 220 }))).toMatchObject({
      state: 'low',
      label: 'Only 6 left',
    })
  })

  it('treats under 5% of a big venue as a few seats', () => {
    expect(availability(event({ seats_available: 38, capacity: 1200 })).state).toBe('low')
  })

  it('otherwise shows how many seats are left', () => {
    expect(availability(event({ seats_available: 2200, capacity: 30000 }))).toMatchObject({
      state: 'open',
      label: '2,200 seats left',
    })
  })

  it('reports how full the event is, as a percentage', () => {
    expect(availability(event({ seats_available: 250, capacity: 1000 })).percentSold).toBe(75)
  })
})

describe('maxTickets', () => {
  it('is capped at 10 per booking', () => {
    expect(maxTickets(event({ seats_available: 500 }))).toBe(10)
  })

  it('is the seats left when fewer than 10 remain', () => {
    expect(maxTickets(event({ seats_available: 3 }))).toBe(3)
  })
})
