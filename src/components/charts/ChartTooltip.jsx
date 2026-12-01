import { cn } from '../../lib/utils'

export function ChartTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="min-w-[140px] rounded-xl border border-slate-200 bg-white p-3 shadow-pop">
      {label ? <p className="mb-2 text-[10.5px] font-bold text-ink-800">{label}</p> : null}
      <div className="space-y-1.5">
        {payload.map((item) => (
          <div key={item.dataKey || item.name} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-[10px] text-ink-500">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: item.color || item.payload?.fill || '#1d64f0' }}
              />
              {item.name}
            </span>
            <span className="text-[10.5px] font-bold text-ink-900">
              {item.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function DonutLegend({ data, className }) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  return (
    <div className={cn('space-y-2.5', className)}>
      {data.map((item) => (
        <div key={item.name} className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
          <span className="flex-1 text-[10.5px] font-medium text-ink-500">{item.name}</span>
          <span className="text-[10.5px] font-bold text-ink-800">{item.value}</span>
          <span className="w-9 text-right text-[9.5px] text-ink-400">
            {total ? Math.round((item.value / total) * 100) : 0}%
          </span>
        </div>
      ))}
    </div>
  )
}
