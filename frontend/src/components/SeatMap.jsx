import { seatMap } from '../lib/ticket'

const CELL = {
  sold: 'bg-petrol/25',
  yours: 'bg-saffron shadow-[0_0_0_2px_rgb(247_167_36/0.35)] scale-110',
  free: 'bg-ok/70',
}

/**
 * Live seat availability: sold, free, and the seats you are about to take.
 * One image to screen readers, described in words.
 */
export default function SeatMap({ capacity, available, selecting }) {
  const cells = seatMap({ capacity, available, selecting })
  const sold = capacity - available
  const taking = Math.min(selecting, available)
  return (
    <figure className="m-0">
      <div
        role="img"
        aria-label={`${sold} of ${capacity} seats sold, ${available} left; you are taking ${taking}`}
        className="seat-map grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1 rounded-[var(--radius-control)] bg-ground p-3 [perspective:600px]"
      >
        {cells.map((kind, index) => (
          <span
            key={index}
            className={`aspect-square rounded-[3px] transition duration-300 ${CELL[kind]}`}
            style={{ transitionDelay: kind === 'yours' ? `${(index % 20) * 12}ms` : undefined }}
          />
        ))}
      </div>
      <figcaption className="mt-2 flex gap-4 text-xs text-muted" aria-hidden="true">
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[3px] bg-petrol/25" />Sold</span>
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[3px] bg-saffron" />Yours</span>
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[3px] bg-ok/70" />Free</span>
        {cells.length < capacity && (
          <span className="ml-auto">1 square ≈ {Math.round(capacity / cells.length)} seats</span>
        )}
      </figcaption>
    </figure>
  )
}
