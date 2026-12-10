/** Display helpers shared by the event and booking screens. */

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatPrice(amount) {
  return Number(amount) === 0 ? 'Free' : rupees.format(amount)
}

export const MAX_TICKETS_PER_BOOKING = 10

export function maxTickets(event) {
  return Math.min(event.seats_available, MAX_TICKETS_PER_BOOKING)
}

/**
 * Turns an event's seat numbers into what the UI shows: a state for styling,
 * a short label, and how full the event is.
 */
export function availability(event) {
  const { seats_available: left, capacity, has_started: started } = event
  const percentSold = capacity > 0 ? Math.round(((capacity - left) / capacity) * 100) : 100

  if (started) return { state: 'started', label: 'Already started', percentSold }
  if (left === 0) return { state: 'soldout', label: 'Sold out', percentSold }
  if (left <= Math.max(10, capacity * 0.05)) {
    return { state: 'low', label: `Only ${left} left`, percentSold }
  }
  return { state: 'open', label: `${left.toLocaleString('en-IN')} seats left`, percentSold }
}

const dayFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric' })
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short' })
const longFormat = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
})

export function dateParts(iso) {
  const date = new Date(iso)
  return { day: dayFormat.format(date), month: monthFormat.format(date) }
}

export function formatDateTime(iso) {
  return longFormat.format(new Date(iso))
}
