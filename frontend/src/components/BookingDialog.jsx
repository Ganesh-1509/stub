import { useState } from 'react'
import { Link } from 'react-router'
import { formatDateTime, formatPrice, MAX_TICKETS_PER_BOOKING, maxTickets } from '../lib/format'
import { categoryLabel } from '../lib/images'
import { categoryTone } from '../lib/theme'
import Modal from './Modal'
import SeatMap from './SeatMap'
import TicketStub from './TicketStub'

/**
 * Choose how many tickets, see the total, confirm. The result (success or the
 * API's reason for refusing) is shown in the same dialog.
 *
 * onBook(eventId, tickets) must return a Promise of the created booking.
 */
export default function BookingDialog({ event, onBook, onClose }) {
  const [tickets, setTickets] = useState(1)
  const [status, setStatus] = useState('idle') // idle | sending | done
  const [error, setError] = useState('')
  const [booking, setBooking] = useState(null)

  const limit = maxTickets(event)
  const tone = categoryTone(event.category)
  const total = event.price * tickets
  const ticketWord = tickets === 1 ? 'ticket' : 'tickets'

  async function confirm() {
    setStatus('sending')
    setError('')
    try {
      setBooking(await onBook(event.id, tickets))
      setStatus('done')
    } catch (err) {
      setError(err.message)
      setStatus('idle')
    }
  }

  return (
    <Modal title={`Book ${event.name}`} onClose={onClose}>
      {status === 'done' ? (
        <div className="p-6 pt-8 sm:p-8">
          <div className="mb-5 grid size-12 place-items-center rounded-full bg-ok-soft text-ok animate-[var(--animate-pop)]">
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 className="text-2xl">You're going to {event.name}</h2>
          <p className="mt-2 mb-5 text-muted">
            {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} ·{' '}
            {formatPrice(booking.total_price)} · booking{' '}
            <span className="font-mono text-ink">#{booking.id}</span>
          </p>
          <TicketStub booking={booking} event={event} />
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Link to="/bookings" viewTransition className="btn-primary flex-1">
              See my bookings
            </Link>
            <button type="button" className="btn-quiet flex-1" onClick={onClose}>
              Keep browsing
            </button>
          </div>
        </div>
      ) : (
        <div className="p-6 pt-8 sm:p-8">
          <p className="flex items-center gap-2">
            <span className="eyebrow">Book tickets</span>
            <span className="rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ background: tone.tint, color: tone.ink }}>
              {categoryLabel(event.category)}
            </span>
          </p>
          <h2 className="mt-1 pr-8 text-2xl leading-tight">{event.name}</h2>
          <p className="mt-1 text-sm text-muted">
            {formatDateTime(event.starts_at)} · {event.venue}
          </p>

          <div className="mt-7 flex items-center justify-between gap-4 rounded-[var(--radius-control)] bg-ground p-3">
            <div className="pl-1">
              <p className="text-sm font-medium">Tickets</p>
              <p className="text-xs text-muted">
                {limit < MAX_TICKETS_PER_BOOKING
                  ? `Only ${event.seats_available} left`
                  : `Up to ${MAX_TICKETS_PER_BOOKING} per booking`}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <StepButton
                label="Remove a ticket"
                disabled={tickets <= 1 || status === 'sending'}
                onClick={() => setTickets((n) => n - 1)}
              >
                <path d="M5 10h10" />
              </StepButton>
              <output
                aria-label="Tickets"
                aria-live="polite"
                className="w-10 text-center font-display text-2xl tabular-nums"
              >
                {tickets}
              </output>
              <StepButton
                label="Add a ticket"
                disabled={tickets >= limit || status === 'sending'}
                onClick={() => setTickets((n) => n + 1)}
              >
                <path d="M5 10h10M10 5v10" />
              </StepButton>
            </div>
          </div>

          <div className="mt-5">
            <SeatMap capacity={event.capacity} available={event.seats_available} selecting={tickets} />
          </div>

          <dl className="mt-5 space-y-1.5 text-sm">
            <div className="flex justify-between text-muted">
              <dt>
                {tickets} × {formatPrice(event.price)}
              </dt>
              <dd />
            </div>
            <div className="flex items-baseline justify-between">
              <dt className="font-medium">Total</dt>
              <dd data-testid="total" className="font-display text-3xl tracking-tight tabular-nums">
                {formatPrice(total)}
              </dd>
            </div>
          </dl>

          {error && (
            <p role="alert" className="mt-4 rounded-[var(--radius-control)] bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="button"
            data-autofocus
            className="btn-primary mt-6 w-full text-base"
            disabled={status === 'sending'}
            onClick={confirm}
          >
            {status === 'sending' ? 'Booking…' : `Confirm ${tickets} ${ticketWord}`}
          </button>
        </div>
      )}
    </Modal>
  )
}

function StepButton({ label, disabled, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full border border-line bg-card text-ink transition hover:border-ink/40 active:scale-90 disabled:opacity-35"
    >
      <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        {children}
      </svg>
    </button>
  )
}
