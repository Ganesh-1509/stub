import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { endpoints } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import BookingDialog from '../components/BookingDialog'
import EventCard from '../components/EventCard'
import FilterPanel from '../components/FilterPanel'
import { useToast } from '../components/Toast'
import TypingHeadline from '../components/TypingHeadline'
import { activeFilterCount, filtersFromParams, paramsFromFilters } from '../lib/filters'
import { availability, formatDateTime, formatPrice } from '../lib/format'
import { CATEGORIES, categoryLabel, eventImage } from '../lib/images'
import { categoryTone } from '../lib/theme'

const SEARCH_DELAY_MS = 250

export default function EventsPage() {
  const { token, user } = useAuth()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = filtersFromParams(searchParams)
  const queryString = paramsFromFilters(filters).toString()

  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const [bookingFor, setBookingFor] = useState(null)
  const [showFilters, setShowFilters] = useState(activeFilterCount(filters) > 0)
  const [searchText, setSearchText] = useState(filters.q)
  const searchInput = useRef(null)

  const load = useCallback(async () => {
    try {
      const result = queryString
        ? await endpoints.searchEvents(token, queryString)
        : await endpoints.listEvents(token)
      setEvents(result)
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [token, queryString])

  useEffect(() => {
    load()
  }, [load])

  // Typing updates the URL after a short pause, which triggers the search.
  useEffect(() => {
    if (searchText === filters.q) return
    const timer = setTimeout(() => updateFilters({ q: searchText }, { replace: true }), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText])

  // Press "/" anywhere to jump to the search box.
  useEffect(() => {
    function onKey(event) {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      if (event.key === '/' && !typing) {
        event.preventDefault()
        searchInput.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  function updateFilters(changes, options) {
    setSearchParams(paramsFromFilters({ ...filters, ...changes }), options)
  }

  function clearAll() {
    setSearchText('')
    setSearchParams(new URLSearchParams())
  }

  async function book(eventId, tickets) {
    const booking = await endpoints.book(token, eventId, tickets)
    toast(`Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${booking.event.name}`)
    // Show the new seat count straight away.
    setEvents((list) => list.map((e) => (e.id === eventId ? booking.event : e)))
    return booking
  }

  const filterCount = activeFilterCount(filters)
  const nextUp = soonestBookable(events)
  const firstName = user.name.split(' ')[0]

  return (
    <>
      <section className="relative mt-6 overflow-hidden rounded-[32px] px-5 py-10 sm:mt-8 sm:px-12 sm:py-14 animate-[var(--animate-enter)] bg-petrol-700/85 bg-[radial-gradient(60%_90%_at_100%_0%,rgb(247_167_36/0.18),transparent_60%)] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] ring-1 ring-white/10">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
          <div>
            <p className="eyebrow">Hi {firstName}</p>
            <TypingHeadline
              text="Book seats for concerts, matches and talks"
              className="mt-2 max-w-3xl text-4xl leading-[1.02] sm:text-6xl"
            />
            <p className="mt-4 max-w-xl text-muted">
              Every event shows the seats left before you book. Choose how many you need and you're in.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <svg viewBox="0 0 20 20" className="pointer-events-none absolute top-1/2 left-4 z-10 size-5 -translate-y-1/2 text-[#3e5458]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="9" cy="9" r="5.5" />
                  <path d="M13.5 13.5L17 17" strokeLinecap="round" />
                </svg>
                <label htmlFor="search" className="sr-only">Search events</label>
                <input
                  id="search"
                  ref={searchInput}
                  type="search"
                  className="field min-h-14 pr-12 pl-12 text-base"
                  placeholder="Search by event, venue or city"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  autoComplete="off"
                />
                <kbd className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded border border-line bg-ground px-1.5 py-0.5 font-mono text-xs text-muted sm:block">
                  /
                </kbd>
              </div>
              <button
                type="button"
                className="btn-quiet min-h-14 px-5"
                aria-expanded={showFilters}
                aria-controls="filters"
                onClick={() => setShowFilters((open) => !open)}
              >
                <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M3 5h14M6 10h8M8.5 15h3" />
                </svg>
                Filters
                {filterCount > 0 && (
                  <span className="grid size-5 place-items-center rounded-full bg-accent text-[11px] font-semibold text-accent-ink">
                    {filterCount}
                  </span>
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Category">
              <CategoryChip active={!filters.category} onClick={() => updateFilters({ category: '' })}>
                All
              </CategoryChip>
              {CATEGORIES.map((category) => (
                <CategoryChip
                  key={category}
                  tone={categoryTone(category)}
                  active={filters.category === category}
                  onClick={() => updateFilters({ category: filters.category === category ? '' : category })}
                >
                  {categoryLabel(category)}
                </CategoryChip>
              ))}
            </div>
          </div>
          {nextUp && <NextUp event={nextUp} onBook={setBookingFor} />}
        </div>


        {showFilters && (
          <FilterPanel
            id="filters"
            filters={filters}
            onChange={(changes) => updateFilters(changes)}
            onClear={clearAll}
          />
        )}
      </section>

      <section aria-labelledby="results-heading" className="mt-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="results-heading" className="text-lg">
            {events === null
              ? 'Loading events'
              : `${events.length} ${events.length === 1 ? 'event' : 'events'} ${queryString ? 'match' : 'coming up'}`}
          </h2>
          {queryString && (
            <button type="button" className="btn-ghost" onClick={clearAll}>
              Clear search
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="card p-5 text-danger">
            {error}
          </p>
        )}

        {events === null && !error && <SkeletonGrid />}

        {events?.length === 0 && (
          <div className="card flex flex-col items-center px-6 py-16 text-center">
            <p className="font-display text-2xl">No events match that search</p>
            <p className="mt-2 max-w-sm text-muted">Try a different word, a wider date range or another category.</p>
            <button type="button" className="btn-quiet mt-6" onClick={clearAll}>
              Show all events
            </button>
          </div>
        )}

        {events?.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {events.map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={setBookingFor}
                style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
              />
            ))}
          </div>
        )}
      </section>

      {bookingFor && (
        <BookingDialog event={bookingFor} onBook={book} onClose={() => setBookingFor(null)} />
      )}
    </>
  )
}

/** The soonest event in the list that can still be booked, or null. */
function soonestBookable(events) {
  const bookable = (events ?? []).filter((event) => event.is_bookable)
  bookable.sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
  return bookable[0] ?? null
}

/** The header's spotlight: the next event you can still get into, bookable in one click. */
function NextUp({ event, onBook }) {
  const tone = categoryTone(event.category)
  const seats = availability(event)
  const image = eventImage(event)
  return (
    <aside
      aria-label="Next up"
      className="group surface-light relative overflow-hidden rounded-[var(--radius-card)] bg-card shadow-[var(--shadow-lift)] animate-[var(--animate-pop)] [animation-delay:140ms]"
    >
      <div className="p-2 pb-0" style={{ background: tone.tint }}>
        <div className="relative aspect-[16/9] overflow-hidden rounded-[18px]">
          <img src={image.src} srcSet={image.srcSet} sizes="400px" alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
          <span className="absolute top-3 left-3 rounded-full bg-card/95 px-3 py-1 text-xs font-medium text-ink shadow-sm">
            Next up
          </span>
        </div>
      </div>
      <div className="space-y-3 p-5">
        <div>
          <p className="font-display text-2xl leading-tight tracking-tight">{event.name}</p>
          <p className="mt-1 text-sm text-muted">
            {formatDateTime(event.starts_at)} · {event.venue}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-xl tracking-tight">{formatPrice(event.price)}</p>
            <p className={`text-xs ${seats.state === 'low' ? 'font-medium text-warn' : 'text-muted'}`}>{seats.label}</p>
          </div>
          <button type="button" className="btn-primary" aria-label={`Book next: ${event.name}`} onClick={() => onBook(event)}>
            Book tickets
          </button>
        </div>
      </div>
    </aside>
  )
}

function CategoryChip({ active, onClick, tone, children }) {
  // A category chip shows its pastel dot, and fills with its tint when selected.
  const selected = tone
    ? { background: tone.tint, color: tone.ink, borderColor: tone.ink }
    : { background: 'var(--color-saffron)', color: 'var(--color-petrol)', borderColor: 'var(--color-saffron)' }
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={active ? selected : undefined}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition duration-200 active:scale-95 ${
        active ? 'font-medium' : 'border-line bg-petrol-600/60 text-ink hover:-translate-y-0.5 hover:border-accent'
      }`}
    >
      {tone && (
        <span
          aria-hidden="true"
          className="size-2.5 rounded-full ring-1 ring-black/5"
          style={{ background: active ? tone.ink : tone.tint }}
        />
      )}
      {children}
    </button>
  )
}

function SkeletonGrid() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="card overflow-hidden">
          <div className="skeleton aspect-[16/10]" />
          <div className="space-y-3 p-5">
            <div className="skeleton h-6 w-2/3 rounded" />
            <div className="skeleton h-4 w-1/2 rounded" />
            <div className="skeleton h-10 w-full rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}
