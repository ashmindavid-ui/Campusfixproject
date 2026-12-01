import { cn } from '../../lib/utils'

export function SegmentedTabs({ tabs, value, onChange, className, size = 'md' }) {
  return (
    <div
      className={cn(
        'no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/80 p-1',
        className,
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const active = value === tab.value
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-lg font-semibold transition focus-ring',
              size === 'sm' ? 'px-2.5 py-1.5 text-[12px]' : 'px-3 py-1.5 text-[12.5px]',
              active
                ? 'bg-white text-ink-900 shadow-[0_1px_2px_rgba(16,24,40,0.08)]'
                : 'text-ink-500 hover:text-ink-800',
            )}
          >
            {tab.label}
            {tab.count !== undefined ? (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
                  active ? 'bg-brand-50 text-brand-700' : 'bg-slate-200/70 text-ink-500',
                )}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
