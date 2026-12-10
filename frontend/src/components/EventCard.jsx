import { availability, dateParts, formatDateTime, formatPrice } from '../lib/format'
import { categoryLabel, eventImage } from '../lib/images'
import SeatMeter from './SeatMeter'

const STATUS_TONE = {
  open: 'text-muted',
  low: 'text-warn font-medium',
  soldout: 'text-ink font-medium',
  started: 'text-ink font-medium',
}

/** One event, styled as a ticket: photo, perforation, then the details and the Book action. */
export default function EventCard({ event, onBook, style }) {
  const seats = availability(event)
  const { day, month } = dateParts(event.starts_at)
  const image = eventImage(event)
  const canBook = event.is_bookable

  return (
    <article
      className="group card flex flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] animate-[var(--animate-pop)]"
      style={style}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface">
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
          alt=""
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] ${canBook ? '' : 'grayscale-[0.6]'}`}
        />
        <span className="absolute top-3 left-3 rounded-full bg-ink/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {categoryLabel(event.category)}
        </span>
        <time
          dateTime={event.starts_at}
          className="absolute top-3 right-3 flex min-w-14 flex-col items-center rounded-xl bg-card px-2.5 py-1.5 leading-none shadow-sm"
        >
          <span className="font-display text-2xl tracking-tight">{day}</span>
          <span className="eyebrow mt-1 text-[10px]">{month}</span>
        </time>
        {!canBook && (
          <span className="absolute bottom-3 left-3 rounded-full bg-card px-3 py-1 text-xs font-semibold text-ink">
            {seats.label}
          </span>
        )}
      </div>

      <div className="perforation mt-0" aria-hidden="true" />

      <div className="flex flex-1 flex-col gap-4 p-5 pt-4">
        <div className="space-y-1">
          <h3 className="text-xl leading-tight">{event.name}</h3>
          <p className="text-sm text-muted">{event.venue}</p>
          <p className="text-sm text-muted">{formatDateTime(event.starts_at)}</p>
        </div>

        <div className="mt-auto space-y-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className={STATUS_TONE[seats.state]}>{seats.label}</span>
            <span className="font-mono text-xs text-muted">{seats.percentSold}% sold</span>
          </div>
          <SeatMeter percentSold={seats.percentSold} state={seats.state} />
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-2xl tracking-tight">{formatPrice(event.price)}</p>
          <button
            type="button"
            className="btn-primary"
            disabled={!canBook}
            aria-label={canBook ? `Book tickets for ${event.name}` : `${event.name}: ${seats.label}`}
            onClick={() => onBook(event)}
          >
            {canBook ? 'Book tickets' : seats.label}
          </button>
        </div>
      </div>
    </article>
  )
}
