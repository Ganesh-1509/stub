import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { endpoints } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import BookingDialog from '../components/BookingDialog'
import EventCard from '../components/EventCard'
import FilterPanel from '../components/FilterPanel'
import { useToast } from '../components/Toast'
import { activeFilterCount, filtersFromParams, paramsFromFilters } from '../lib/filters'
import { CATEGORIES, categoryLabel } from '../lib/images'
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
  const firstName = user.name.split(' ')[0]

  return (
    <>
      <section className="pt-10 pb-8 sm:pt-14 animate-[var(--animate-enter)]">
        <p className="eyebrow">Hi {firstName}</p>
        <h1 className="mt-2 max-w-3xl text-4xl leading-[1.02] sm:text-6xl">
          Book seats for concerts, matches and talks
        </h1>
        <p className="mt-4 max-w-xl text-muted">
          Every event shows the seats left before you book. Choose how many you need and you're in.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <svg viewBox="0 0 20 20" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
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
              <span className="grid size-5 place-items-center rounded-full bg-accent text-[11px] font-semibold text-white">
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

        {showFilters && (
          <FilterPanel
            id="filters"
            filters={filters}
            onChange={(changes) => updateFilters(changes)}
            onClear={clearAll}
          />
        )}
      </section>

      <section aria-labelledby="results-heading">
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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

function CategoryChip({ active, onClick, tone, children }) {
  // A category chip shows its pastel dot, and fills with its tint when selected.
  const selected = tone
    ? { background: tone.tint, color: tone.ink, borderColor: tone.ink }
    : { background: 'var(--color-ink)', color: '#fff', borderColor: 'var(--color-ink)' }
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={active ? selected : undefined}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition duration-200 active:scale-95 ${
        active ? 'font-medium' : 'border-line bg-card/80 text-ink hover:-translate-y-0.5 hover:border-ink/30'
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
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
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
