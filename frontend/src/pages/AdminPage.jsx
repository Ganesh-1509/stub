import { useCallback, useEffect, useState } from 'react'
import { endpoints } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import EventFormDialog from '../components/EventFormDialog'
import SalesOverview from '../components/SalesOverview'
import SeatMeter from '../components/SeatMeter'
import { useToast } from '../components/Toast'
import { availability, formatDateTime, formatPrice } from '../lib/format'
import { categoryLabel } from '../lib/images'
import { categoryTone } from '../lib/theme'

export default function AdminPage() {
  const { token } = useAuth()
  const toast = useToast()
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | event
  const [filter, setFilter] = useState('')

  const [stats, setStats] = useState(null)

  useEffect(() => {
    endpoints.listEvents(token).then(setEvents, (err) => setError(err.message))
  }, [token])

  // The sales overview is extra: if it can't load, event management still works.
  const loadStats = useCallback(() => {
    endpoints.salesStats(token).then(setStats, () => setStats(null))
  }, [token])
  useEffect(loadStats, [loadStats])

  const replace = (updated) => setEvents((list) => list.map((e) => (e.id === updated.id ? updated : e)))

  async function save(payload) {
    if (editing === 'new') {
      const created = await endpoints.createEvent(token, payload)
      setEvents((list) =>
        [...list, created].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at)),
      )
      toast(`${created.name} is live`)
    } else {
      replace(await endpoints.updateEvent(token, editing.id, payload))
      toast('Changes saved')
    }
    setEditing(null)
  }

  async function remove(event) {
    try {
      await endpoints.deleteEvent(token, event.id)
      setEvents((list) => list.filter((e) => e.id !== event.id))
      toast(`${event.name} deleted`)
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  async function addSeats(event, seats) {
    const updated = await endpoints.addSeats(token, event.id, seats)
    replace(updated)
    toast(`Added ${seats} seats to ${event.name}`)
  }

  const needle = filter.trim().toLowerCase()
  const shown =
    events?.filter((e) => !needle || `${e.name} ${e.code} ${e.venue}`.toLowerCase().includes(needle)) ?? []
  const totalSeatsLeft = events?.reduce((sum, e) => sum + e.seats_available, 0) ?? 0

  return (
    <>
      <section className="relative mt-6 overflow-hidden rounded-[32px] px-5 py-10 sm:mt-8 sm:px-12 sm:py-14 animate-[var(--animate-enter)] mb-8 flex flex-col gap-6 bg-petrol-600/70 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] ring-1 ring-white/10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="mt-2 text-4xl leading-[1.02] sm:text-6xl">Manage events</h1>
          {events && (
            <p className="mt-4 text-muted">
              {events.length} upcoming events · {totalSeatsLeft.toLocaleString('en-IN')} seats on sale
            </p>
          )}
        </div>
        <button type="button" className="btn-primary self-start sm:self-auto" onClick={() => setEditing('new')}>
          <svg viewBox="0 0 20 20" className="size-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M10 4v12M4 10h12" />
          </svg>
          Add event
        </button>
      </section>

      {stats && <SalesOverview stats={stats} />}

      <div className="mb-4 max-w-sm">
        <label htmlFor="admin-filter" className="sr-only">Find an event</label>
        <input
          id="admin-filter"
          type="search"
          className="field"
          placeholder="Find by name, code or venue"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      {error && <p role="alert" className="card p-5 text-danger">{error}</p>}
      {events === null && !error && <div className="skeleton h-80 rounded-[var(--radius-card)]" aria-hidden="true" />}

      {events && (
        <ul className="card divide-y divide-line overflow-hidden">
          {shown.length === 0 && <li className="p-8 text-center text-muted">No events match “{filter}”.</li>}
          {shown.map((event) => (
            <AdminRow key={event.id} event={event} onEdit={() => setEditing(event)} onDelete={remove} onAddSeats={addSeats} />
          ))}
        </ul>
      )}

      {editing && (
        <EventFormDialog
          event={editing === 'new' ? null : editing}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

function AdminRow({ event, onEdit, onDelete, onAddSeats }) {
  const [mode, setMode] = useState('idle') // idle | seats | delete
  const [seats, setSeats] = useState('50')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const seatInfo = availability(event)
  const tone = categoryTone(event.category)

  async function submitSeats(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onAddSeats(event, Number(seats))
      setMode('idle')
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  return (
    <li className="grid gap-4 p-5 transition hover:bg-ground/60 lg:grid-cols-[2fr_1.3fr_1.2fr_auto] lg:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg leading-tight">{event.name}</h3>
          <span className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted">{event.code}</span>
        </div>
        <p className="mt-0.5 truncate text-sm text-muted">
          <span className="mr-1.5 rounded-full px-2 py-0.5 text-xs font-medium" style={{ background: tone.tint, color: tone.ink }}>
            {categoryLabel(event.category)}
          </span>
          {event.venue}
        </p>
      </div>
      <div className="text-sm">
        <p>{formatDateTime(event.starts_at)}</p>
        <p className="text-muted">{formatPrice(event.price)}</p>
      </div>
      <div className="space-y-1.5 text-sm">
        <p className="flex justify-between gap-2">
          <span className={seatInfo.state === 'low' ? 'font-medium text-warn' : ''}>
            {event.seats_available.toLocaleString('en-IN')} / {event.capacity.toLocaleString('en-IN')} left
          </span>
          <span className="font-mono text-xs text-muted">{seatInfo.percentSold}%</span>
        </p>
        <SeatMeter percentSold={seatInfo.percentSold} state={seatInfo.state} tone={tone.ink} />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
        {mode === 'idle' && (
          <>
            <button type="button" className="btn-quiet" onClick={() => setMode('seats')}>Add seats</button>
            <button type="button" className="btn-ghost" onClick={onEdit}>Edit</button>
            <button type="button" className="btn-ghost hover:text-danger" onClick={() => setMode('delete')}>Delete</button>
          </>
        )}
        {mode === 'seats' && (
          <form onSubmit={submitSeats} className="flex flex-wrap items-center gap-1.5 animate-[var(--animate-fade)]">
            <label htmlFor={`seats-${event.id}`} className="sr-only">Seats to add</label>
            <input
              id={`seats-${event.id}`}
              type="number"
              min="1"
              step="1"
              className="field w-24"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn-primary" disabled={busy}>Add</button>
            <button type="button" className="btn-ghost" onClick={() => { setMode('idle'); setError('') }}>Back</button>
            {error && <p role="alert" className="w-full text-xs text-danger">{error}</p>}
          </form>
        )}
        {mode === 'delete' && (
          <div className="flex flex-wrap items-center gap-1.5 animate-[var(--animate-fade)]">
            <span className="text-sm">Delete with its bookings?</span>
            <button type="button" className="btn-danger" onClick={() => onDelete(event)}>Delete event</button>
            <button type="button" className="btn-ghost" onClick={() => setMode('idle')}>Keep it</button>
          </div>
        )}
      </div>
    </li>
  )
}
