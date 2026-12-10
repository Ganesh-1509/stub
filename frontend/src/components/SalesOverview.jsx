import { formatPrice } from '../lib/format'

// One series, one colour: deep saffron, validated with the dataviz skill's palette
// checker against the ivory card (lightness band, chroma floor, >= 3:1 contrast).
const BAR = '#c27700'

/**
 * Admin sales overview: revenue as the one hero figure, tickets and bookings as
 * stat tiles, and a horizontal bar chart of revenue per event.
 *
 * Bars: <= 24px thick, rounded at the value end and square at the baseline; each bar
 * is its own hover/focus target with a tooltip, and the accessible name carries the
 * value. A table view keeps every number reachable without hover.
 */
export default function SalesOverview({ stats }) {
  const { totals, events } = stats
  const top = Math.max(1, ...events.map((e) => Number(e.revenue)))

  return (
    <section aria-label="Sales overview" className="card mb-8 grid gap-8 p-6 sm:p-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div className="space-y-6">
        <div>
          <p className="text-sm text-muted">Revenue</p>
          <p className="font-display text-5xl leading-none tracking-tight">{formatPrice(totals.revenue)}</p>
        </div>
        <dl className="grid grid-cols-2 gap-4">
          <div className="rounded-[var(--radius-control)] bg-ground p-4">
            <dt className="text-sm text-muted">Tickets sold</dt>
            <dd className="mt-1 font-display text-2xl font-semibold">{totals.tickets_sold.toLocaleString('en-IN')}</dd>
          </div>
          <div className="rounded-[var(--radius-control)] bg-ground p-4">
            <dt className="text-sm text-muted">Bookings</dt>
            <dd className="mt-1 font-display text-2xl font-semibold">{totals.bookings.toLocaleString('en-IN')}</dd>
          </div>
        </dl>
      </div>

      <div>
        <h2 className="text-lg">Revenue by event</h2>
        <ul className="mt-4 space-y-1.5">
          {events.map((event, index) => {
            const label = `${event.name}: ${formatPrice(event.revenue)} from ${event.tickets_sold} ${event.tickets_sold === 1 ? 'ticket' : 'tickets'}`
            const width = (Number(event.revenue) / top) * 100
            return (
              <li key={event.id} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
                <span className="truncate text-sm" title={event.name}>{event.name}</span>
                <div
                  role="img"
                  aria-label={label}
                  tabIndex={0}
                  className="group relative flex h-8 items-center rounded-sm border-l border-line outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    className="bar-grow block h-3.5 rounded-r-[4px] transition-[filter] duration-150 group-hover:brightness-110 group-focus-visible:brightness-110"
                    style={{ width: `${Math.max(width, event.revenue > 0 ? 1.5 : 0)}%`, background: BAR, animationDelay: `${index * 45}ms` }}
                  />
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full left-0 z-10 mb-1 hidden rounded-lg bg-petrol px-2.5 py-1.5 text-xs whitespace-nowrap text-ivory shadow-lg group-hover:block group-focus-visible:block"
                  >
                    {label}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
        <details className="mt-4 text-sm">
          <summary className="min-h-11 py-2 text-muted hover:text-ink">Show as table</summary>
          <table className="mt-2 w-full text-left">
            <thead className="text-muted">
              <tr><th className="py-1 font-medium">Event</th><th className="py-1 text-right font-medium">Tickets</th><th className="py-1 text-right font-medium">Revenue</th></tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="border-t border-line">
                  <td className="py-1.5">{event.name}</td>
                  <td className="py-1.5 text-right tabular-nums">{event.tickets_sold}</td>
                  <td className="py-1.5 text-right tabular-nums">{formatPrice(event.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
    </section>
  )
}
