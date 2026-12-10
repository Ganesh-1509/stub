import { useState } from 'react'
import { CATEGORIES, categoryLabel } from '../lib/images'
import Modal from './Modal'

/** Converts an ISO date from the API into the value a datetime-local input expects. */
function toLocalInput(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

const EMPTY = {
  code: '',
  name: '',
  description: '',
  venue: '',
  category: 'concert',
  starts_at: '',
  price: '',
  seats: '',
}

/**
 * Create or edit an event. Errors from the API are shown under the field they
 * belong to (e.g. a duplicate code under "Event code").
 * onSave(payload) must return a Promise.
 */
export default function EventFormDialog({ event, onSave, onClose }) {
  const editing = Boolean(event)
  const [form, setForm] = useState(() =>
    editing ? { ...event, starts_at: toLocalInput(event.starts_at), price: String(event.price) } : EMPTY,
  )
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((errs) => ({ ...errs, [field]: undefined }))
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setFormError('')
    const payload = {
      code: form.code,
      name: form.name,
      description: form.description,
      venue: form.venue,
      category: form.category,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : '',
      price: form.price === '' ? '' : Number(form.price),
      ...(editing ? {} : { seats: form.seats === '' ? '' : Number(form.seats) }),
    }
    try {
      await onSave(payload)
    } catch (err) {
      const byField = Object.fromEntries(err.fieldErrors.map((f) => [f.field, f.message]))
      if (err.status === 409) byField.code = err.message
      if (err.message === 'Event date must be in the future') byField.starts_at = err.message
      setErrors(byField)
      if (Object.keys(byField).length === 0) setFormError(err.message)
      setBusy(false)
    }
  }

  const field = (name, label, input, hint) => (
    <div>
      <label htmlFor={`event-${name}`} className="label">{label}</label>
      {input({ id: `event-${name}`, 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `event-${name}-error` : undefined })}
      {errors[name] ? (
        <p id={`event-${name}-error`} className="mt-1.5 text-xs text-danger">{errors[name]}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>
      )}
    </div>
  )

  return (
    <Modal title={editing ? `Edit ${event.name}` : 'Add an event'} onClose={onClose} wide>
      <form onSubmit={submit} className="p-6 pt-8 sm:p-8" noValidate>
        <p className="eyebrow">{editing ? 'Edit event' : 'New event'}</p>
        <h2 className="mt-1 text-2xl">{editing ? event.name : 'Add an event'}</h2>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {field('name', 'Name', (p) => <input {...p} className="field" required maxLength={150} value={form.name} onChange={set('name')} />)}
          {field('code', 'Event code', (p) => <input {...p} className="field font-mono uppercase" required maxLength={30} value={form.code} onChange={set('code')} />, 'Unique, e.g. ROCK-2027.')}
          {field('venue', 'Venue', (p) => <input {...p} className="field" required maxLength={150} value={form.venue} onChange={set('venue')} />)}
          {field('category', 'Category', (p) => (
            <select {...p} className="field" value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
            </select>
          ))}
          {field('starts_at', 'Date and time', (p) => <input {...p} type="datetime-local" className="field" required value={form.starts_at} onChange={set('starts_at')} />)}
          {field('price', 'Ticket price (₹)', (p) => <input {...p} type="number" min="0" step="0.01" inputMode="decimal" className="field" required value={form.price} onChange={set('price')} />, '0 makes the event free.')}
          {!editing &&
            field('seats', 'Seats', (p) => <input {...p} type="number" min="0" step="1" inputMode="numeric" className="field" required value={form.seats} onChange={set('seats')} />)}
          <div className="sm:col-span-2">
            {field('description', 'Description', (p) => <textarea {...p} rows={3} className="field py-2.5" maxLength={2000} value={form.description} onChange={set('description')} />)}
          </div>
        </div>

        {formError && (
          <p role="alert" className="mt-4 rounded-[var(--radius-control)] bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{formError}</p>
        )}

        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-ghost" onClick={onClose}>Discard</button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Add event'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
