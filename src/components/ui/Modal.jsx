import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useEscapeKey } from '../../lib/hooks'
import { cn } from '../../lib/utils'

const sizes = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-3xl',
}

export function Modal({
  open,
  onClose,
  title,
  description,
  icon: Icon,
  iconTone = 'bg-brand-50 text-brand-600',
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
}) {
  useEscapeKey(onClose, open)

  useEffect(() => {
    if (!open) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 animate-fade-in bg-ink-950/45 backdrop-blur-[2px]"
        onClick={closeOnBackdrop ? onClose : undefined}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'relative flex max-h-[92vh] w-full animate-scale-in flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-pop sm:rounded-2xl',
          sizes[size] || sizes.md,
        )}
      >
        <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          {Icon ? (
            <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', iconTone)}>
              <Icon size={19} strokeWidth={2} />
            </span>
          ) : null}
          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink-900">{title}</h2>
            {description ? (
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-ring"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        <div className="scrollbar-thin overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer ? (
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}
