/** Ticket helpers: the printed ticket code and the seat-availability map. */

/** The code printed on a ticket and in its QR code, e.g. STUB-000099-HAMLET-PRI. */
export function ticketCode(booking) {
  return `STUB-${String(booking.id).padStart(6, '0')}-${booking.event.code}`
}

/**
 * Cells for the seat map, in order: sold seats, then the seats you are about to
 * take, then the ones still free. Venues larger than `max` are scaled down so the
 * map stays readable; proportions are kept and a group that exists never vanishes.
 * (The backend tracks seat counts, not numbered seats, so this is an availability
 * picture, not a seat picker.)
 */
export function seatMap({ capacity, available, selecting, max = 120 }) {
  const yours = Math.min(selecting, available)
  const free = available - yours
  const sold = capacity - available

  let counts = { sold, yours, free }
  if (capacity > max) {
    const scaled = (n) => (n > 0 ? Math.max(1, Math.round((n / capacity) * max)) : 0)
    const yoursCells = scaled(yours)
    const freeCells = scaled(free)
    counts = { sold: Math.max(0, max - yoursCells - freeCells), yours: yoursCells, free: freeCells }
  }
  return [
    ...Array(counts.sold).fill('sold'),
    ...Array(counts.yours).fill('yours'),
    ...Array(counts.free).fill('free'),
  ]
}
