import { describe, expect, it } from 'vitest'
import { buildIcs } from './calendar'

const booking = {
  id: 42,
  tickets: 2,
  event: {
    name: 'Hamlet',
    venue: 'Prithvi Theatre, Mumbai',
    starts_at: '2027-01-15T14:30:00+00:00',
  },
}

describe('buildIcs', () => {
  it('creates a calendar entry starting at the event time in UTC', () => {
    const ics = buildIcs(booking)

    expect(ics).toContain('BEGIN:VCALENDAR')
    expect(ics).toContain('DTSTART:20270115T143000Z')
    expect(ics).toContain('SUMMARY:Hamlet')
    expect(ics).toContain('LOCATION:Prithvi Theatre\\, Mumbai')
    expect(ics).toContain('UID:booking-42@stub')
    expect(ics).toContain('END:VCALENDAR')
  })

  it('assumes the event lasts three hours', () => {
    expect(buildIcs(booking)).toContain('DTEND:20270115T173000Z')
  })
})
