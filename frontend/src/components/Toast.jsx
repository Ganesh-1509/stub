import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const ToastContext = createContext(() => {})

/** Small confirmations ("Booking cancelled") that disappear on their own. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1)

  const show = useCallback((message, tone = 'ok') => {
    const id = nextId.current++
    setToasts((list) => [...list, { id, message, tone }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3800)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      {createPortal(
      <div
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4"
        role="status"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex items-center gap-2.5 surface-light rounded-full bg-card px-4 py-2.5 text-sm font-medium text-ink ring-1 ring-black/10 shadow-[var(--shadow-lift)] animate-[var(--animate-pop)]"
          >
            <span
              className={`size-2 rounded-full ${toast.tone === 'error' ? 'bg-danger' : 'bg-[#5fd39a]'}`}
              aria-hidden="true"
            />
            {toast.message}
          </div>
        ))}
      </div>,
      document.body,
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
