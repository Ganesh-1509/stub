import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import BookingDialog from './BookingDialog'

const event = {
  id: 7,
  code: 'HAMLET-PRI',
  name: 'Hamlet',
  venue: 'Prithvi Theatre, Mumbai',
  category: 'theatre',
  starts_at: '2027-01-15T14:30:00+00:00',
  price: 750,
  seats_available: 3,
  capacity: 220,
  has_started: false,
  is_bookable: true,
}

function renderDialog({ onBook = vi.fn(), onClose = vi.fn(), overrides = {} } = {}) {
  render(
    <MemoryRouter>
      <BookingDialog event={{ ...event, ...overrides }} onBook={onBook} onClose={onClose} />
    </MemoryRouter>,
  )
  return { onBook, onClose }
}

const plus = () => screen.getByRole('button', { name: 'Add a ticket' })
const minus = () => screen.getByRole('button', { name: 'Remove a ticket' })

describe('BookingDialog', () => {
  it('starts at one ticket with the total shown', () => {
    renderDialog()

    expect(screen.getByRole('dialog', { name: /hamlet/i })).toBeInTheDocument()
    expect(screen.getByLabelText('Tickets')).toHaveTextContent('1')
    expect(screen.getByTestId('total')).toHaveTextContent('₹750')
    expect(minus()).toBeDisabled()
  })

  it('updates the total as tickets are added', async () => {
    renderDialog()

    await userEvent.click(plus())

    expect(screen.getByLabelText('Tickets')).toHaveTextContent('2')
    expect(screen.getByTestId('total')).toHaveTextContent('₹1,500')
  })

  it('cannot go above the seats left', async () => {
    renderDialog()

    await userEvent.click(plus())
    await userEvent.click(plus())

    expect(screen.getByLabelText('Tickets')).toHaveTextContent('3')
    expect(plus()).toBeDisabled()
  })

  it('books the chosen number of tickets and confirms', async () => {
    const onBook = vi.fn().mockResolvedValue({ id: 99, tickets: 2, total_price: 1500 })
    renderDialog({ onBook })

    await userEvent.click(plus())
    await userEvent.click(screen.getByRole('button', { name: /confirm 2 tickets/i }))

    expect(onBook).toHaveBeenCalledWith(event.id, 2)
    expect(await screen.findByText(/you're going/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /my bookings/i })).toBeInTheDocument()
  })

  it('shows the reason when the booking is refused', async () => {
    const onBook = vi.fn().mockRejectedValue(new Error('Only 1 seat left for this event'))
    renderDialog({ onBook })

    await userEvent.click(screen.getByRole('button', { name: /confirm 1 ticket/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat left for this event')
  })

  it('closes on Escape', async () => {
    const { onClose } = renderDialog()

    await userEvent.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalled()
  })

  it('shows the booking as a ticket with its code and a QR code', async () => {
    const onBook = vi.fn().mockResolvedValue({ id: 99, tickets: 1, total_price: 750, event })
    renderDialog({ onBook })

    await userEvent.click(screen.getByRole('button', { name: /confirm 1 ticket/i }))

    expect(await screen.findByText('STUB-000099-HAMLET-PRI')).toBeInTheDocument()
    expect(await screen.findByRole('img', { name: 'QR code for ticket STUB-000099-HAMLET-PRI' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Download ticket' })).toBeInTheDocument()
  })

  it('shows which seats are sold, free and about to be yours', async () => {
    renderDialog({ overrides: { seats_available: 3, capacity: 10 } })

    const map = screen.getByRole('img', { name: '7 of 10 seats sold, 3 left; you are taking 1' })
    expect(map).toBeInTheDocument()

    await userEvent.click(plus())

    expect(screen.getByRole('img', { name: '7 of 10 seats sold, 3 left; you are taking 2' })).toBeInTheDocument()
  })

  it('says how many seats each square stands for when a big venue is scaled down', () => {
    renderDialog({ overrides: { seats_available: 300, capacity: 1200 } })

    expect(screen.getByText('1 square ≈ 10 seats')).toBeInTheDocument()
  })

  it('shows no scale note when every seat has its own square', () => {
    renderDialog({ overrides: { seats_available: 3, capacity: 10 } })

    expect(screen.queryByText(/1 square ≈/)).not.toBeInTheDocument()
  })
})
