/** A thin bar showing how full an event is. */
export default function SeatMeter({ percentSold, state }) {
  const tone =
    state === 'low' ? 'bg-warn' : state === 'soldout' || state === 'started' ? 'bg-muted' : 'bg-accent'
  return (
    <div
      className="h-1 w-full overflow-hidden rounded-full bg-surface"
      role="meter"
      aria-label="Seats sold"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentSold}
    >
      <div
        className={`h-full rounded-full ${tone} transition-[width] duration-700 ease-out`}
        style={{ width: `${Math.max(percentSold, 2)}%` }}
      />
    </div>
  )
}
