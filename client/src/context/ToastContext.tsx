import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, X } from 'lucide-react'

type Toast = { id: number; message: string }
const ToastContext = createContext<((message: string) => void) | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const sequence = useRef(0)

  const notify = (message: string) => {
    const id = ++sequence.current
    setToasts((items) => [...items, { id, message }])
  }

  useEffect(() => {
    if (!toasts.length) return
    const timer = window.setTimeout(() => setToasts((items) => items.slice(1)), 3600)
    return () => window.clearTimeout(timer)
  }, [toasts])

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div className="toast" key={toast.id} role="status">
            <Check size={17} aria-hidden="true" />
            <span>{toast.message}</span>
            <button type="button" aria-label="Dismiss notification" onClick={() => setToasts((items) => items.filter((item) => item.id !== toast.id))}>
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const notify = useContext(ToastContext)
  if (!notify) throw new Error('useToast must be used within ToastProvider')
  return notify
}
