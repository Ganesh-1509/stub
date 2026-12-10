import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const ToastContext = createContext(() => {})

const PLAIN_MS = 3800
const WITH_ACTION_MS = 7000 // long enough to read and press Undo

/**
 * Small confirmations ("Booking cancelled") that disappear on their own.
 * show(message, tone?, action?) where action = { label, onClick } adds a button
 * (for example Undo); pressing it runs the action and dismisses the toast.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1)

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  const show = useCallback(
    (message, tone = 'ok', action = null) => {
      const id = nextId.current++
      setToasts((list) => [...list, { id, message, tone, action }])
      setTimeout(() => dismiss(id), action ? WITH_ACTION_MS : PLAIN_MS)
    },
    [dismiss],
  )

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
              className="surface-light pointer-events-auto flex items-center gap-2.5 rounded-full bg-card py-2 pr-2 pl-4 text-sm font-medium text-ink shadow-[var(--shadow-lift)] ring-1 ring-black/10 animate-[var(--animate-pop)]"
            >
              <span
                className={`size-2 rounded-full ${toast.tone === 'error' ? 'bg-danger' : 'bg-[#1f9d6b]'}`}
                aria-hidden="true"
              />
              <span className={toast.action ? '' : 'pr-2'}>{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  className="min-h-9 rounded-full bg-petrol px-3.5 text-xs font-semibold text-ivory transition hover:bg-petrol-600 active:scale-95"
                  onClick={() => {
                    dismiss(toast.id)
                    toast.action.onClick()
                  }}
                >
                  {toast.action.label}
                </button>
              )}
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
