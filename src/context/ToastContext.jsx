import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { uid } from '../lib/utils'

const ToastContext = createContext(null)

const toneMap = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-emerald-600 bg-emerald-50',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-rose-600 bg-rose-50',
    bar: 'bg-rose-500',
  },
  info: {
    icon: Info,
    iconClass: 'text-brand-600 bg-brand-50',
    bar: 'bg-brand-500',
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const toast = useCallback(
    ({ title, description, tone = 'success' }) => {
      const id = uid('toast')
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }])
      window.setTimeout(() => dismiss(id), 4500)
      return id
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] flex flex-col items-center gap-2 p-4 sm:items-end sm:p-6"
        role="status"
        aria-live="polite"
      >
        {toasts.map((item) => {
          const tone = toneMap[item.tone] || toneMap.success
          const Icon = tone.icon
          return (
            <div
              key={item.id}
              className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-pop"
            >
              <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone.iconClass}`}>
                <Icon size={17} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-900">{item.title}</p>
                {item.description ? (
                  <p className="mt-0.5 text-[13px] leading-relaxed text-ink-500">{item.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-ring"
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}
