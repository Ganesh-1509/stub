import { useEffect, useState } from 'react'

function isoDate(date) {
  return date.toISOString().slice(0, 10)
}

/** Quick date ranges, so the common cases are one click. */
function presets() {
  const today = new Date()
  const in7 = new Date(today)
  in7.setDate(today.getDate() + 7)
  const in30 = new Date(today)
  in30.setDate(today.getDate() + 30)
  return [
    { label: 'Next 7 days', from: isoDate(today), to: isoDate(in7) },
    { label: 'Next 30 days', from: isoDate(today), to: isoDate(in30) },
  ]
}

/**
 * Venue, date and price filters. Text and number fields are applied when the
 * user leaves the field or presses Enter, so the list doesn't jump while typing.
 */
export default function FilterPanel({ id, filters, onChange, onClear }) {
  const [draft, setDraft] = useState(filters)
  useEffect(() => setDraft(filters), [filters.venue, filters.min_price, filters.max_price, filters.date_from, filters.date_to]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (field) => (event) => setDraft((d) => ({ ...d, [field]: event.target.value }))
  const commit = (field) => () => {
    if (draft[field] !== filters[field]) onChange({ [field]: draft[field] })
  }
  const onEnter = (field) => (event) => {
    if (event.key === 'Enter') commit(field)()
  }

  return (
    <div id={id} className="card mt-4 grid gap-5 p-5 animate-[var(--animate-pop)] sm:grid-cols-2 lg:grid-cols-[1.2fr_1.6fr_1fr]">
      <div>
        <label htmlFor="venue" className="label">Venue or city</label>
        <input
          id="venue"
          className="field"
          placeholder="e.g. Mumbai"
          value={draft.venue}
          onChange={set('venue')}
          onBlur={commit('venue')}
          onKeyDown={onEnter('venue')}
        />
      </div>

      <fieldset>
        <legend className="label">Dates</legend>
        <div className="flex items-center gap-2">
          <label htmlFor="date_from" className="sr-only">From</label>
          <input id="date_from" type="date" className="field" value={draft.date_from} onChange={(e) => onChange({ date_from: e.target.value })} />
          <span className="text-muted" aria-hidden="true">–</span>
          <label htmlFor="date_to" className="sr-only">To</label>
          <input id="date_to" type="date" className="field" value={draft.date_to} min={draft.date_from || undefined} onChange={(e) => onChange({ date_to: e.target.value })} />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {presets().map((preset) => {
            const active = filters.date_from === preset.from && filters.date_to === preset.to
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active}
                className={`min-h-9 rounded-full px-3 text-xs transition ${active ? 'bg-accent text-accent-ink' : 'bg-ground text-ink hover:bg-ivory-deep'}`}
                onClick={() => onChange(active ? { date_from: '', date_to: '' } : { date_from: preset.from, date_to: preset.to })}
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">Price (₹)</legend>
        <div className="flex items-center gap-2">
          <label htmlFor="min_price" className="sr-only">Minimum price</label>
          <input id="min_price" type="number" inputMode="numeric" min="0" className="field" placeholder="Min" value={draft.min_price} onChange={set('min_price')} onBlur={commit('min_price')} onKeyDown={onEnter('min_price')} />
          <span className="text-muted" aria-hidden="true">–</span>
          <label htmlFor="max_price" className="sr-only">Maximum price</label>
          <input id="max_price" type="number" inputMode="numeric" min="0" className="field" placeholder="Max" value={draft.max_price} onChange={set('max_price')} onBlur={commit('max_price')} onKeyDown={onEnter('max_price')} />
        </div>
        <button type="button" className="mt-2 text-xs text-muted underline-offset-4 hover:text-ink hover:underline min-h-9" onClick={() => onChange({ min_price: '0', max_price: '0' })}>
          Free events only
        </button>
      </fieldset>

      <div className="flex justify-end sm:col-span-2 lg:col-span-3">
        <button type="button" className="btn-ghost" onClick={onClear}>
          Clear all filters
        </button>
      </div>
    </div>
  )
}
