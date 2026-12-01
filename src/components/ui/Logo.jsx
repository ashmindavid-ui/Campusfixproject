import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

export function Logo({ variant = 'light', compact = false, className }) {
  return (
    <Link
      to="/"
      className={cn('group inline-flex items-center gap-2.5 focus-ring rounded-lg', className)}
      aria-label="CampusFix home"
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 shadow-[0_6px_16px_-6px_rgba(29,100,240,0.65)]">
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" aria-hidden="true">
          <path
            d="M5 12.5L9.5 17L19 7.5"
            stroke="white"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact ? (
        <span
          className={cn(
            'text-[19px] font-bold tracking-[-0.035em]',
            variant === 'dark' ? 'text-white' : 'text-ink-900',
          )}
        >
          Campus<span className={variant === 'dark' ? 'text-brand-300' : 'text-brand-600'}>Fix</span>
        </span>
      ) : null}
    </Link>
  )
}
