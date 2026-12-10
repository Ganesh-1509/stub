import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiEvent, fakeApi, logIn, renderPage } from '../test/helpers'
import EventsPage from './EventsPage'

const hamlet = apiEvent({ id: 1, name: 'Hamlet', seats_available: 10 })
const derby = apiEvent({ id: 2, code: 'DERBY', name: 'City Derby', category: 'sports', venue: 'Stadium Arena' })

beforeEach(() => logIn())
afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('EventsPage', () => {
  it('lists upcoming events with a count', async () => {
    fakeApi({ 'GET /api/events': [hamlet, derby] })

    renderPage(<EventsPage />)

    expect(await screen.findByRole('heading', { name: '2 events coming up' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Hamlet' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'City Derby' })).toBeInTheDocument()
  })

  it('searches by category when a category chip is pressed', async () => {
    const calls = fakeApi({
      'GET /api/events': [hamlet, derby],
      'GET /api/events/search?category=sports': [derby],
    })
    renderPage(<EventsPage />)
    await screen.findByRole('heading', { name: '2 events coming up' })

    await userEvent.click(screen.getByRole('button', { name: 'Sports' }))

    expect(await screen.findByRole('heading', { name: '1 event match' })).toBeInTheDocument()
    expect(calls.map((c) => c.url)).toContain('/api/events/search?category=sports')
    expect(screen.queryByRole('heading', { name: 'Hamlet' })).not.toBeInTheDocument()
  })

  it('reads filters from the URL, so a shared search link works', async () => {
    const calls = fakeApi({ 'GET /api/events/search?q=derby': [derby] })

    renderPage(<EventsPage />, { route: '/?q=derby' })

    expect(await screen.findByRole('heading', { name: 'City Derby' })).toBeInTheDocument()
    expect(calls[0].url).toBe('/api/events/search?q=derby')
  })

  it('offers to clear a search that finds nothing', async () => {
    fakeApi({
      'GET /api/events/search?q=zzz': [],
      'GET /api/events': [hamlet],
    })
    renderPage(<EventsPage />, { route: '/?q=zzz' })

    await userEvent.click(await screen.findByRole('button', { name: 'Show all events' }))

    expect(await screen.findByRole('heading', { name: 'Hamlet' })).toBeInTheDocument()
  })

  it('books tickets and shows the new seat count on the card', async () => {
    const calls = fakeApi({
      'GET /api/events': [hamlet],
      'POST /api/events/1/book': ({ body }) => ({
        status: 201,
        body: {
          id: 99,
          tickets: body.tickets,
          unit_price: 750,
          total_price: 750 * body.tickets,
          status: 'confirmed',
          booked_at: '2026-12-11T10:00:00+00:00',
          cancelled_at: null,
          can_cancel: true,
          event: { ...hamlet, seats_available: 10 - body.tickets },
        },
      }),
    })
    renderPage(<EventsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Book tickets for Hamlet' }))
    const dialog = screen.getByRole('dialog', { name: /hamlet/i })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add a ticket' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirm 2 tickets' }))

    expect(await within(dialog).findByText(/you're going/i)).toBeInTheDocument()
    expect(calls.find((c) => c.method === 'POST').body).toEqual({ tickets: 2 })
    expect(screen.getByText('Booked 2 tickets for Hamlet')).toBeInTheDocument()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep browsing' }))
    expect(screen.getByText('Only 8 left')).toBeInTheDocument()
  })

  it('shows the API error when the event list cannot load', async () => {
    fakeApi({ 'GET /api/events': { status: 500, body: { detail: 'Database is down' } } })

    renderPage(<EventsPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Database is down')
  })
})
