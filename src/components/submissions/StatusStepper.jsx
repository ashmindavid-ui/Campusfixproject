import { Check } from 'lucide-react'
import { TYPE_STEP_LABELS } from '../../lib/constants'
import { cn } from '../../lib/utils'

const indexByStatus = {
  pending: 0,
  under_review: 1,
  info_requested: 1,
  accepted: 2,
  in_progress: 3,
  resolved: 4,
  closed: 5,
  rejected: 1,
}

export function StatusStepper({ status, type = 'complaint', className }) {
  const steps = TYPE_STEP_LABELS[type] || TYPE_STEP_LABELS.complaint
  const current = indexByStatus[status] ?? 0
  const rejected = status === 'rejected'
  const negativeReject = rejected && type === 'complaint'
  const rejectedLabel =
    type === 'feedback' ? 'Noted' : type === 'suggestion' ? 'Not proceeding' : 'Rejected'

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-start">
        {steps.map((step, index) => {
          const complete = index < current || (index === current && ['resolved', 'closed'].includes(status))
          const active = index === current && !complete
          const isRejectedNode = rejected && index === 1
          return (
            <div key={step} className="flex min-w-0 flex-1 flex-col items-center">
              <div className="flex w-full items-center">
                <div
                  className={cn(
                    'h-0.5 flex-1',
                    index === 0
                      ? 'bg-transparent'
                      : index <= current
                        ? isRejectedNode
                          ? negativeReject
                            ? 'bg-rose-300'
                            : 'bg-slate-300'
                          : 'bg-brand-500'
                        : 'bg-slate-200',
                  )}
                />
                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold transition',
                    complete &&
                      !isRejectedNode &&
                      'border-brand-600 bg-brand-600 text-white',
                    isRejectedNode &&
                      (negativeReject
                        ? 'border-rose-500 bg-rose-500 text-white'
                        : 'border-slate-400 bg-slate-400 text-white'),
                    active && !isRejectedNode && 'border-brand-500 bg-white text-brand-700 ring-4 ring-brand-500/10',
                    !complete && !active && !isRejectedNode && 'border-slate-200 bg-white text-slate-400',
                  )}
                >
                  {complete && !isRejectedNode ? (
                    <Check size={12} strokeWidth={3} />
                  ) : isRejectedNode ? (
                    negativeReject ? '×' : '–'
                  ) : (
                    index + 1
                  )}
                </span>
                <div
                  className={cn(
                    'h-0.5 flex-1',
                    index === steps.length - 1
                      ? 'bg-transparent'
                      : index < current
                        ? isRejectedNode
                          ? negativeReject
                            ? 'bg-rose-300'
                            : 'bg-slate-300'
                          : 'bg-brand-500'
                        : 'bg-slate-200',
                  )}
                />
              </div>
              <span
                className={cn(
                  'mt-2 hidden text-center text-[10px] font-semibold sm:block',
                  index === current ? 'text-ink-900' : 'text-ink-400',
                  rejected && index > 1 && 'text-ink-300',
                )}
              >
                {isRejectedNode ? rejectedLabel : step}
              </span>
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex justify-between text-[10px] font-semibold text-ink-400 sm:hidden">
        <span>{steps[0]}</span>
        <span>{rejected ? rejectedLabel : steps[current]}</span>
      </div>
    </div>
  )
}
