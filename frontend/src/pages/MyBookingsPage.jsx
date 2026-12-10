import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { endpoints } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useToast } from '../components/Toast'
import { downloadIcs } from '../lib/calendar'
import { dateParts, formatDateTime, formatPrice } from '../lib/format'
import { categoryLabel, eventImage } from '../lib/images'
import { categoryTone } from '../lib/theme'

export default function MyBookingsPage() {
  const { token } = useAuth()
  const toast = useToast()
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')
  const [view, setView] = useState('upcoming')

  useEffect(() => {
    endpoints.myBookings(token).then(setBookings, (err) => setError(err.message))
  }, [token])

  async function cancel(booking) {
    try {
      const updated = await endpoints.cancelBooking(token, booking.id)
      setBookings((list) => list.map((b) => (b.id === updated.id ? updated : b)))
      toast(`Cancelled. ${booking.tickets} ${booking.tickets === 1 ? 'seat' : 'seats'} released.`, 'ok', {
        label: 'Undo',
        onClick: () => restore(booking),
      })
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  async function restore(booking) {
    try {
      const restored = await endpoints.restoreBooking(token, booking.id)
      setBookings((list) => list.map((b) => (b.id === restored.id ? restored : b)))
      toast('Booking restored')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  const upcoming = bookings?.filter((b) => b.status === 'confirmed' && !b.event.has_started) ?? []
  const history = bookings?.filter((b) => !upcoming.includes(b)) ?? []
  const shown = view === 'upcoming' ? upcoming : history
  const ticketsAhead = upcoming.reduce((sum, b) => sum + b.tickets, 0)

  return (
    <>
      <section className="relative mt-6 overflow-hidden rounded-[32px] px-5 py-10 sm:mt-8 sm:px-12 sm:py-14 animate-[var(--animate-enter)] mb-8 bg-[linear-gradient(135deg,rgb(247_167_36/0.22),rgb(11_62_75/0.9)_55%)] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] ring-1 ring-white/10">
        <p className="eyebrow">My bookings</p>
        <h1 className="mt-2 text-4xl leading-[1.02] sm:text-6xl">Your tickets</h1>
        {bookings && (
          <p className="mt-4 text-muted">
            {upcoming.length === 0
              ? 'Nothing coming up yet.'
              : `${ticketsAhead} ${ticketsAhead === 1 ? 'ticket' : 'tickets'} for ${upcoming.length} upcoming ${upcoming.length === 1 ? 'event' : 'events'}.`}
          </p>
        )}

        <div className="mt-8 inline-flex rounded-full bg-surface p-1" role="group" aria-label="Show">
          {[
            ['upcoming', 'Upcoming', upcoming.length],
            ['history', 'Past and cancelled', history.length],
          ].map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              aria-pressed={view === key}
              onClick={() => setView(key)}
              className={`min-h-10 rounded-full px-4 text-sm transition ${view === key ? 'surface-light bg-card font-medium text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
            >
              {label} <span className="ml-1 font-mono text-xs text-muted">{count}</span>
            </button>
          ))}
        </div>
      </section>

      {error && <p role="alert" className="card p-5 text-danger">{error}</p>}

      {bookings === null && !error && (
        <div className="space-y-4" aria-hidden="true">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton h-32 rounded-[var(--radius-card)]" />)}
        </div>
      )}

      {bookings && shown.length === 0 && (
        <div className="card flex flex-col items-center px-6 py-16 text-center">
          <p className="font-display text-2xl">
            {view === 'upcoming' ? 'No upcoming tickets' : 'No past or cancelled bookings'}
          </p>
          {view === 'upcoming' && (
            <>
              <p className="mt-2 text-muted">Find something to go to this month.</p>
              <Link to="/" className="btn-primary mt-6">Browse events</Link>
            </>
          )}
        </div>
      )}

      <ul className="space-y-4">
        {shown.map((booking, index) => (
          <BookingTicket
            key={booking.id}
            booking={booking}
            onCancel={cancel}
            style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
          />
        ))}
      </ul>
    </>
  )
}

function BookingTicket({ booking, onCancel, style }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const { event } = booking
  const { day, month } = dateParts(event.starts_at)
  const cancelled = booking.status === 'cancelled'
  const image = eventImage(event)
  const tone = categoryTone(event.category)

  async function confirmCancel() {
    setBusy(true)
    await onCancel(booking)
    setBusy(false)
    setConfirming(false)
  }

  return (
    <li
      className={`card flex flex-col overflow-hidden animate-[var(--animate-card-in)] sm:flex-row ${cancelled ? 'opacity-70' : ''}`}
      style={style}
    >
      <div className="relative h-32 shrink-0 p-2 sm:h-auto sm:w-48" style={{ background: tone.tint }}>
        <img src={image.src} alt="" loading="lazy" className={`h-full w-full rounded-[16px] object-cover ${cancelled ? 'grayscale' : ''}`} />
        <span className="absolute right-4 bottom-4 rounded-full px-2.5 py-0.5 text-xs font-medium shadow-sm" style={{ background: tone.tint, color: tone.ink }}>
          {categoryLabel(event.category)}
        </span>
        <time dateTime={event.starts_at} className="absolute top-4 left-4 flex min-w-12 flex-col items-center rounded-xl bg-card px-2 py-1.5 leading-none shadow-sm">
          <span className="font-display text-xl">{day}</span>
          <span className="eyebrow mt-1 text-[10px]">{month}</span>
        </time>
      </div>

      {/* vertical perforation between stub and body on wide screens */}
      <div className="hidden w-px self-stretch bg-[linear-gradient(to_bottom,var(--color-line)_55%,transparent_0)] bg-[length:1px_9px] sm:block" aria-hidden="true" />

      <div className="flex flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl leading-tight">{event.name}</h3>
            <StatusPill booking={booking} />
          </div>
          <p className="text-sm text-muted">{formatDateTime(event.starts_at)} · {event.venue}</p>
          <p className="text-sm">
            {booking.tickets} × {formatPrice(booking.unit_price)} ={' '}
            <span className="font-medium">{formatPrice(booking.total_price)}</span>
            <span className="ml-2 font-mono text-xs text-muted">#{booking.id}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2 sm:justify-end">
          {confirming ? (
            <div className="flex flex-wrap items-center gap-2 animate-[var(--animate-fade)]">
              <span className="text-sm">Release {booking.tickets} {booking.tickets === 1 ? 'seat' : 'seats'}?</span>
              <button type="button" className="btn-danger" disabled={busy} onClick={confirmCancel}>
                {busy ? 'Cancelling…' : 'Yes, cancel'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setConfirming(false)}>Keep it</button>
            </div>
          ) : (
            booking.can_cancel && (
              <>
                <button type="button" className="btn-quiet" onClick={() => downloadIcs(booking)}>
                  Add to calendar
                </button>
                <button type="button" className="btn-ghost" onClick={() => setConfirming(true)}>
                  Cancel booking
                </button>
              </>
            )
          )}
        </div>
      </div>
    </li>
  )
}

function StatusPill({ booking }) {
  if (booking.status === 'cancelled') {
    return <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-muted">Cancelled</span>
  }
  if (booking.event.has_started) {
    return <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-muted">Attended</span>
  }
  return <span className="rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-medium text-ok">Confirmed</span>
}
