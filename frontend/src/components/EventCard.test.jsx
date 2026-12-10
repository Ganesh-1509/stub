import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import EventCard from './EventCard'

const baseEvent = {
  id: 7,
  code: 'HAMLET-PRI',
  name: 'Hamlet',
  venue: 'Prithvi Theatre, Mumbai',
  category: 'theatre',
  description: '',
  starts_at: '2027-01-15T14:30:00+00:00',
  price: 750,
  seats_available: 120,
  capacity: 220,
  image_url: null,
  has_started: false,
  is_bookable: true,
}

function renderCard(overrides = {}, onBook = vi.fn()) {
  render(<EventCard event={{ ...baseEvent, ...overrides }} onBook={onBook} />)
  return onBook
}

describe('EventCard', () => {
  it('shows the event name, venue and price', () => {
    renderCard()

    expect(screen.getByRole('heading', { name: 'Hamlet' })).toBeInTheDocument()
    expect(screen.getByText('Prithvi Theatre, Mumbai')).toBeInTheDocument()
    expect(screen.getByText('₹750')).toBeInTheDocument()
  })

  it('lets the user book a bookable event', async () => {
    const onBook = renderCard()

    await userEvent.click(screen.getByRole('button', { name: /book tickets for hamlet/i }))

    expect(onBook).toHaveBeenCalledWith(expect.objectContaining({ id: 7 }))
  })

  it('disables booking when the event is sold out', () => {
    renderCard({ seats_available: 0, is_bookable: false })

    expect(screen.getByRole('button', { name: /hamlet/i })).toBeDisabled()
    expect(screen.getAllByText('Sold out').length).toBeGreaterThan(0)
  })

  it('disables booking when the event has started', () => {
    renderCard({ has_started: true, is_bookable: false })

    expect(screen.getByRole('button', { name: /hamlet/i })).toBeDisabled()
    expect(screen.getAllByText('Already started').length).toBeGreaterThan(0)
  })

  it('warns when only a few seats are left', () => {
    renderCard({ seats_available: 6 })

    expect(screen.getByText('Only 6 left')).toBeInTheDocument()
  })
})
