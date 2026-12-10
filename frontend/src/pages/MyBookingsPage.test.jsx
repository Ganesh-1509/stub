import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiBooking, apiEvent, fakeApi, logIn, renderPage } from '../test/helpers'
import MyBookingsPage from './MyBookingsPage'

const upcoming = apiBooking({ id: 10, tickets: 2, event: apiEvent({ id: 1, name: 'Hamlet' }) })
const past = apiBooking({
  id: 11,
  can_cancel: false,
  event: apiEvent({ id: 2, code: 'OLD', name: 'Old Gig', has_started: true, is_bookable: false }),
})
const cancelled = apiBooking({
  id: 12,
  status: 'cancelled',
  can_cancel: false,
  cancelled_at: '2026-12-02T10:00:00+00:00',
  event: apiEvent({ id: 3, code: 'PYCON', name: 'PyCon India' }),
})

beforeEach(() => logIn())
afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('MyBookingsPage', () => {
  it('shows only upcoming bookings first, with a ticket summary', async () => {
    fakeApi({ 'GET /api/bookings/me': [upcoming, past, cancelled] })

    renderPage(<MyBookingsPage />)

    expect(await screen.findByText('2 tickets for 1 upcoming event.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Hamlet' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Old Gig' })).not.toBeInTheDocument()
  })

  it('moves past and cancelled bookings to their own view', async () => {
    fakeApi({ 'GET /api/bookings/me': [upcoming, past, cancelled] })
    renderPage(<MyBookingsPage />)

    await userEvent.click(await screen.findByRole('button', { name: /past and cancelled/i }))

    expect(screen.getByRole('heading', { name: 'Old Gig' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'PyCon India' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Hamlet' })).not.toBeInTheDocument()
  })

  it('asks before cancelling, and keeping the booking sends nothing', async () => {
    const calls = fakeApi({ 'GET /api/bookings/me': [upcoming] })
    renderPage(<MyBookingsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }))
    expect(screen.getByText('Release 2 seats?')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Keep it' }))

    expect(calls.filter((c) => c.method === 'POST')).toHaveLength(0)
    expect(screen.getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument()
  })

  it('cancels after confirmation and moves the booking out of upcoming', async () => {
    const calls = fakeApi({
      'GET /api/bookings/me': [upcoming],
      'POST /api/bookings/10/cancel': {
        ...upcoming,
        status: 'cancelled',
        can_cancel: false,
        cancelled_at: '2026-12-11T10:00:00+00:00',
      },
    })
    renderPage(<MyBookingsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }))
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel' }))

    expect(await screen.findByText('Cancelled. 2 seats released.')).toBeInTheDocument()
    expect(calls.some((c) => c.method === 'POST' && c.url === '/api/bookings/10/cancel')).toBe(true)
    expect(screen.getByText('No upcoming tickets')).toBeInTheDocument()
  })

  it('shows the reason when a cancel is refused', async () => {
    fakeApi({
      'GET /api/bookings/me': [upcoming],
      'POST /api/bookings/10/cancel': { status: 400, body: { detail: 'Event has already started' } },
    })
    renderPage(<MyBookingsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }))
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel' }))

    expect(await screen.findByText('Event has already started')).toBeInTheDocument()
    const list = screen.getByRole('list')
    expect(within(list).getByText('Confirmed')).toBeInTheDocument()
  })

  it('offers to undo a cancellation, and undoing restores the booking', async () => {
    const calls = fakeApi({
      'GET /api/bookings/me': [upcoming],
      'POST /api/bookings/10/cancel': {
        ...upcoming,
        status: 'cancelled',
        can_cancel: false,
        cancelled_at: '2026-12-11T10:00:00+00:00',
      },
      'POST /api/bookings/10/restore': { ...upcoming },
    })
    renderPage(<MyBookingsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }))
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))

    expect(await screen.findByText('Booking restored')).toBeInTheDocument()
    expect(calls.some((c) => c.method === 'POST' && c.url === '/api/bookings/10/restore')).toBe(true)
    expect(screen.getByRole('heading', { name: 'Hamlet' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument()
  })

  it('says why an undo failed, for example when the seats were taken', async () => {
    fakeApi({
      'GET /api/bookings/me': [upcoming],
      'POST /api/bookings/10/cancel': { ...upcoming, status: 'cancelled', can_cancel: false },
      'POST /api/bookings/10/restore': { status: 400, body: { detail: 'Only 1 seat left for this event' } },
    })
    renderPage(<MyBookingsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }))
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))

    expect(await screen.findByText('Only 1 seat left for this event')).toBeInTheDocument()
  })
})
