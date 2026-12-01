import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

const variants = {
  primary:
    'bg-brand-600 text-white shadow-[0_1px_2px_rgba(16,24,40,0.08)] hover:bg-brand-700 active:bg-brand-800 border border-transparent',
  secondary:
    'bg-white text-ink-700 border border-slate-200 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100',
  ghost: 'bg-transparent text-ink-600 border border-transparent hover:bg-slate-100 hover:text-ink-900',
  dark: 'bg-ink-900 text-white border border-transparent hover:bg-ink-800 active:bg-ink-950',
  danger:
    'bg-rose-600 text-white border border-transparent shadow-[0_1px_2px_rgba(16,24,40,0.08)] hover:bg-rose-700 active:bg-rose-800',
  dangerSoft:
    'bg-rose-50 text-rose-700 border border-rose-200/80 hover:bg-rose-100 active:bg-rose-200/70',
  success:
    'bg-emerald-600 text-white border border-transparent hover:bg-emerald-700 active:bg-emerald-800',
  white:
    'bg-white/10 text-white border border-white/15 backdrop-blur hover:bg-white/15 active:bg-white/20',
  link: 'bg-transparent text-brand-600 border border-transparent p-0 hover:text-brand-700',
}

const sizes = {
  xs: 'h-8 px-2.5 text-xs gap-1.5 rounded-lg',
  sm: 'h-9 px-3 text-[13px] gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-11 px-5 text-sm gap-2 rounded-xl',
  icon: 'h-9 w-9 rounded-lg',
  iconSm: 'h-8 w-8 rounded-lg',
}

export function buttonClasses({ variant = 'primary', size = 'md', className } = {}) {
  return cn(
    'inline-flex select-none items-center justify-center whitespace-nowrap font-semibold transition duration-150 focus-ring disabled:pointer-events-none disabled:opacity-50',
    variants[variant] || variants.primary,
    sizes[size] || sizes.md,
    className,
  )
}

export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    className,
    loading = false,
    icon: Icon,
    iconRight: IconRight,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClasses({ variant, size, className })}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" />
      ) : Icon ? (
        <Icon size={16} strokeWidth={2.1} />
      ) : null}
      {children}
      {IconRight && !loading ? <IconRight size={15} strokeWidth={2.1} /> : null}
    </button>
  )
})
