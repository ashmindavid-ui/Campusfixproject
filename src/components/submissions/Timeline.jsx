import { cn, formatDateTime, relativeTime } from '../../lib/utils'
import { timelineIcons, timelineTones } from './meta'

export function Timeline({ events = [], showInternal = true, className }) {
  const visible = events.filter((event) => showInternal || !event.internal)

  if (!visible.length) {
    return <p className="py-6 text-center text-[12.5px] text-ink-400">No activity yet.</p>
  }

  return (
    <ol className={cn('relative space-y-0', className)}>
      {visible.map((event, index) => {
        const Icon = timelineIcons[event.type] || timelineIcons.created
        const tone = timelineTones[event.type] || timelineTones.created
        const isLast = index === visible.length - 1
        return (
          <li key={event.id || index} className="relative flex gap-3 pb-5 last:pb-0">
            {!isLast ? (
              <span
                className="absolute left-[15px] top-8 h-[calc(100%-24px)] w-px bg-slate-200"
                aria-hidden="true"
              />
            ) : null}
            <span
              className={cn(
                'relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 ring-inset',
                event.internal ? 'bg-amber-50 text-amber-600 ring-amber-200' : tone,
              )}
            >
              <Icon size={14} strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <p className="text-[12.5px] font-bold text-ink-800">{event.title}</p>
                {event.internal ? (
                  <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-700 ring-1 ring-inset ring-amber-200">
                    Internal
                  </span>
                ) : null}
              </div>
              {event.description ? (
                <p className="mt-0.5 whitespace-pre-line text-[12px] leading-relaxed text-ink-500">
                  {event.description}
                </p>
              ) : null}
              <p className="mt-1 text-[10.5px] text-ink-400">
                {event.actorName} · <span title={formatDateTime(event.at)}>{relativeTime(event.at)}</span>
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
