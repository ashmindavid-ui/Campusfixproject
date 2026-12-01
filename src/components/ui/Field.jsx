import { forwardRef, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AlertCircle, Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

function FieldShell({ label, htmlFor, hint, error, required, className, children }) {
  return (
    <div className={className}>
      {label ? (
        <label htmlFor={htmlFor} className="label">
          {label}
          {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-rose-600">
          <AlertCircle size={13} />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] leading-relaxed text-ink-400">{hint}</p>
      ) : null}
    </div>
  )
}

export const Input = forwardRef(function Input(
  { label, hint, error, icon: Icon, className, containerClassName, id, required, ...props },
  ref,
) {
  const autoId = useId()
  const inputId = id || autoId
  return (
    <FieldShell
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      required={required}
      className={containerClassName}
    >
      <div className="relative">
        {Icon ? (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon size={16} strokeWidth={2} />
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={Boolean(error)}
          className={cn(
            'input-base',
            Icon && 'pl-10',
            error && 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10',
            className,
          )}
          {...props}
        />
      </div>
    </FieldShell>
  )
})

export const Textarea = forwardRef(function Textarea(
  { label, hint, error, className, containerClassName, id, required, rows = 4, ...props },
  ref,
) {
  const autoId = useId()
  const inputId = id || autoId
  return (
    <FieldShell
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      required={required}
      className={containerClassName}
    >
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        className={cn(
          'input-base resize-none leading-relaxed',
          error && 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10',
          className,
        )}
        {...props}
      />
    </FieldShell>
  )
})

export const Select = forwardRef(function Select(
  {
    label,
    hint,
    error,
    options = [],
    placeholder,
    className,
    containerClassName,
    id,
    required,
    value,
    onChange,
    name,
    disabled,
    ...props
  },
  ref,
) {
  const autoId = useId()
  const inputId = id || autoId
  const listboxId = `${inputId}-listbox`
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [position, setPosition] = useState(null)
  const triggerRef = useRef(null)
  const panelRef = useRef(null)

  const selected = options.find((option) => String(option.value) === String(value ?? ''))
  const display = selected ? selected.label : placeholder || 'Select an option'
  const isPlaceholder = !selected

  const setTriggerRef = (node) => {
    triggerRef.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }

  const updatePosition = () => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const width = Math.min(Math.max(rect.width, 190), viewportWidth - 16)
    const left = Math.min(Math.max(8, rect.left), viewportWidth - width - 8)
    const spaceBelow = viewportHeight - rect.bottom - 12
    const spaceAbove = rect.top - 12
    const openUp = spaceBelow < 200 && spaceAbove > spaceBelow
    const maxHeight = Math.max(140, Math.min(288, openUp ? spaceAbove : spaceBelow))
    setPosition(
      openUp
        ? { left, width, bottom: viewportHeight - rect.top + 8, maxHeight }
        : { left, width, top: rect.bottom + 8, maxHeight },
    )
  }

  const openPanel = () => {
    if (disabled) return
    updatePosition()
    const index = options.findIndex((option) => String(option.value) === String(value ?? ''))
    const fallback = options.findIndex((option) => !option.disabled)
    setActiveIndex(index >= 0 && !options[index]?.disabled ? index : fallback)
    setOpen(true)
  }

  const closePanel = (focusTrigger = false) => {
    setOpen(false)
    setActiveIndex(-1)
    if (focusTrigger) triggerRef.current?.focus()
  }

  const choose = (option) => {
    if (!option || option.disabled) return
    onChange?.({
      target: { value: option.value, name },
      currentTarget: { value: option.value, name },
      type: 'change',
    })
    closePanel(true)
  }

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (triggerRef.current?.contains(event.target)) return
      if (panelRef.current?.contains(event.target)) return
      setOpen(false)
    }
    const onViewportChange = () => updatePosition()
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('resize', onViewportChange)
    window.addEventListener('scroll', onViewportChange, true)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('resize', onViewportChange)
      window.removeEventListener('scroll', onViewportChange, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const move = (direction) => {
      setActiveIndex((prev) => {
        if (!options.length) return -1
        let next = prev
        for (let step = 0; step < options.length; step += 1) {
          next = (next + direction + options.length) % options.length
          if (!options[next].disabled) return next
        }
        return prev
      })
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closePanel(true)
      } else if (event.key === 'ArrowDown') {
        event.preventDefault()
        event.stopPropagation()
        move(1)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        event.stopPropagation()
        move(-1)
      } else if (event.key === 'Home') {
        event.preventDefault()
        event.stopPropagation()
        setActiveIndex(options.findIndex((option) => !option.disabled))
      } else if (event.key === 'End') {
        event.preventDefault()
        event.stopPropagation()
        const last = [...options].reverse().findIndex((option) => !option.disabled)
        setActiveIndex(last >= 0 ? options.length - 1 - last : -1)
      } else if (event.key === 'Enter' || event.key === ' ') {
        if (activeIndex >= 0 && options[activeIndex] && !options[activeIndex].disabled) {
          event.preventDefault()
          event.stopPropagation()
          choose(options[activeIndex])
        }
      } else if (event.key === 'Tab') {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeIndex, options])

  useEffect(() => {
    if (!open || activeIndex < 0) return
    panelRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  return (
    <FieldShell
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      required={required}
      className={containerClassName}
    >
      <button
        ref={setTriggerRef}
        type="button"
        id={inputId}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={
          open && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
        }
        aria-invalid={Boolean(error)}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (open ? closePanel() : openPanel())}
        onKeyDown={(event) => {
          if (open || disabled) return
          if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
            event.preventDefault()
            openPanel()
          }
        }}
        className={cn(
          'group flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm shadow-[0_1px_2px_rgba(16,24,40,0.04)] outline-none transition duration-150',
          open
            ? 'border-brand-400 ring-4 ring-brand-500/10'
            : 'border-slate-200 hover:border-slate-300 hover:shadow-[0_2px_6px_rgba(16,24,40,0.06)]',
          error && 'border-rose-300 ring-rose-500/10 focus:border-rose-400',
          disabled && 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 shadow-none',
          className,
        )}
        {...props}
      >
        <span
          className={cn(
            'min-w-0 flex-1 truncate',
            isPlaceholder ? 'text-slate-400' : 'font-medium text-ink-800',
            disabled && 'text-slate-400',
          )}
        >
          {display}
        </span>
        <span
          className={cn(
            'flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition duration-150',
            open
              ? 'bg-brand-50 text-brand-600'
              : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200/70 group-hover:text-slate-500',
            disabled && 'bg-transparent text-slate-300',
          )}
        >
          <ChevronDown
            size={14}
            strokeWidth={2.4}
            className={cn('transition-transform duration-200', open && 'rotate-180')}
          />
        </span>
      </button>

      {open && position
        ? createPortal(
            <div
              ref={panelRef}
              id={listboxId}
              role="listbox"
              aria-labelledby={label ? inputId : undefined}
              aria-label={props['aria-label']}
              style={{
                position: 'fixed',
                left: position.left,
                width: position.width,
                top: position.top,
                bottom: position.bottom,
                maxHeight: position.maxHeight,
                zIndex: 90,
              }}
              className="scrollbar-thin origin-top animate-scale-in overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_18px_50px_-12px_rgba(15,23,42,0.28)] ring-1 ring-black/[0.03]"
            >
              {options.length ? (
                options.map((option, index) => {
                  const isSelected = String(option.value) === String(value ?? '')
                  const isActive = index === activeIndex
                  return (
                    <button
                      key={`${option.value}-${index}`}
                      type="button"
                      role="option"
                      id={`${listboxId}-option-${index}`}
                      data-index={index}
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onMouseEnter={() => !option.disabled && setActiveIndex(index)}
                      onClick={() => choose(option)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] transition duration-100',
                        option.disabled
                          ? 'cursor-not-allowed text-slate-300'
                          : 'text-ink-700 hover:bg-slate-50',
                        isActive && !option.disabled && !isSelected && 'bg-slate-50',
                        isSelected &&
                          'bg-brand-50 font-semibold text-brand-700 hover:bg-brand-50',
                      )}
                    >
                      <span className="min-w-0 truncate">{option.label}</span>
                      {isSelected ? (
                        <Check size={14} strokeWidth={2.6} className="shrink-0 text-brand-600" />
                      ) : null}
                    </button>
                  )
                })
              ) : (
                <p className="px-3 py-2 text-[12px] text-ink-400">No options available</p>
              )}
            </div>,
            document.body,
          )
        : null}
    </FieldShell>
  )
})

export function Checkbox({ label, description, className, id, ...props }) {
  const autoId = useId()
  const inputId = id || autoId
  return (
    <label
      htmlFor={inputId}
      className={cn(
        'group flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-slate-300',
        className,
      )}
    >
      <input
        id={inputId}
        type="checkbox"
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-brand-600 accent-brand-600 focus:ring-brand-500"
        {...props}
      />
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold text-ink-800">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-[12px] leading-relaxed text-ink-400">{description}</span>
        ) : null}
      </span>
    </label>
  )
}

export function Toggle({ checked, onChange, label, description, disabled = false }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink-800">{label}</p>
        {description ? (
          <p className="mt-0.5 text-[12px] leading-relaxed text-ink-400">{description}</p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-transparent transition focus-ring disabled:opacity-50',
          checked ? 'bg-brand-600' : 'bg-slate-200',
        )}
      >
        <span
          className={cn(
            'inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow-sm transition',
            checked ? 'translate-x-[22px]' : 'translate-x-[3px]',
          )}
        />
      </button>
    </div>
  )
}
