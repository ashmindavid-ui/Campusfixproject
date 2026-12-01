import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '../../lib/utils'

const tones = {
  brand: 'bg-brand-50 text-brand-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
  rose: 'bg-rose-50 text-rose-600',
  slate: 'bg-slate-100 text-slate-600',
}

export function StatCard({ label, value, helper, icon: Icon, tone = 'brand', trend, className }) {
  return (
    <div className={cn('card p-4 sm:p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-ink-500">{label}</p>
          <p className="mt-2 text-[26px] font-bold leading-none tracking-[-0.03em] text-ink-900">
            {value}
          </p>
        </div>
        {Icon ? (
          <span
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
              tones[tone] || tones.brand,
            )}
          >
            <Icon size={17} strokeWidth={2} />
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-[11.5px]">
        {trend !== undefined ? (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-semibold',
              trend >= 0 ? 'text-emerald-600' : 'text-rose-600',
            )}
          >
            {trend >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {Math.abs(trend)}%
          </span>
        ) : null}
        {helper ? <span className="truncate text-ink-400">{helper}</span> : null}
      </div>
    </div>
  )
}
