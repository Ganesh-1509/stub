import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

/**
 * Accessible modal: labelled dialog, closes on Escape or backdrop click,
 * moves focus inside on open and returns it on close.
 */
export default function Modal({ title, onClose, children, wide = false }) {
  const panel = useRef(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const first = panel.current?.querySelector(
      '[data-autofocus], input, select, textarea, button:not([data-close])',
    )
    first?.focus()

    function onKey(event) {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') trapFocus(event, panel.current)
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previouslyFocused?.focus?.()
    }
  }, [onClose])

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[3px] animate-[var(--animate-fade)]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`surface-light relative max-h-[92vh] w-full overflow-y-auto rounded-t-[var(--radius-card)] bg-card shadow-[var(--shadow-lift)] origin-top animate-[var(--animate-swing)] sm:rounded-[var(--radius-card)] ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}
      >
        <button
          type="button"
          data-close
          onClick={onClose}
          className="btn-ghost absolute top-2 right-2 size-11 rounded-full p-0"
          aria-label="Close"
        >
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        {children}
      </div>
    </div>,
    document.body,
  )
}

function trapFocus(event, container) {
  if (!container) return
  const focusable = [
    ...container.querySelectorAll('a[href], button:not([disabled]), input, select, textarea'),
  ]
  if (focusable.length === 0) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}
