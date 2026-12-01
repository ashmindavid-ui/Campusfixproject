import { Star } from 'lucide-react'
import { cn } from '../../lib/utils'

export function Stars({ value = 0, onChange, size = 22, readOnly = false, className }) {
  return (
    <div className={cn('flex items-center gap-1', className)} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((score) => {
        const active = score <= value
        return readOnly ? (
          <Star
            key={score}
            size={size}
            className={active ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}
            strokeWidth={1.8}
          />
        ) : (
          <button
            key={score}
            type="button"
            onClick={() => onChange?.(score)}
            className="rounded-md p-0.5 transition hover:scale-110 focus-ring"
            aria-label={`Rate ${score} out of 5`}
          >
            <Star
              size={size}
              className={active ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}
              strokeWidth={1.8}
            />
          </button>
        )
      })}
    </div>
  )
}
