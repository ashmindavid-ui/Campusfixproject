import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cn, formatDate, getStatus, relativeTime, truncate } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { PriorityBadge, StatusBadge, TypeBadge } from '../ui/Badge'
import { typeIcons } from './meta'

export function SubmissionListItem({
  submission,
  to,
  showSubmitter = false,
  showAssignee = false,
  variant = 'user',
  className,
}) {
  const { users, departments } = useApp()
  const submitter = users.find((user) => user.id === submission.submittedById)
  const department = departments.find((dept) => dept.id === submission.departmentId)
  const Icon = typeIcons[submission.type] || typeIcons.complaint
  const statusMeta = getStatus(submission.status)
  const isOps = variant === 'ops'

  return (
    <Link
      to={to}
      className={cn(
        'group flex items-start gap-3.5 transition',
        isOps
          ? 'px-3.5 py-3 hover:bg-slate-50/90'
          : 'px-4 py-4 hover:bg-slate-50/80 sm:px-5',
        className,
      )}
    >
      <span
        className={cn(
          'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center ring-1 ring-inset',
          isOps ? 'h-9 w-9 rounded-lg' : 'rounded-xl',
          statusMeta.badge,
        )}
      >
        <Icon size={isOps ? 15 : 17} strokeWidth={2} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wide text-ink-400">
            {submission.ref}
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
          <span className="text-[10.5px] font-medium text-ink-400">
            {department?.name || 'Unassigned'}
          </span>
          {submission.anonymous ? (
            <>
              <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
              <span className="text-[10.5px] font-medium text-ink-400">Anonymous</span>
            </>
          ) : null}
        </div>
        <p
          className={cn(
            'mt-1 truncate font-semibold text-ink-900 transition',
            isOps
              ? 'text-[12.5px] group-hover:text-emerald-700'
              : 'text-[13.5px] group-hover:text-brand-700',
          )}
        >
          {submission.title}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-ink-400">
          <span className="hidden sm:inline">{truncate(submission.description, 82)}</span>
          <span className="sm:hidden">{formatDate(submission.createdAt)}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <TypeBadge type={submission.type} />
          <PriorityBadge priority={submission.priority} />
          {showSubmitter ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-500">
              <Avatar name={submission.anonymous ? 'Anonymous' : submitter?.name} size="xs" />
              {submission.anonymous ? 'Anonymous' : submitter?.name}
            </span>
          ) : null}
          {showAssignee && submission.assignedTo ? (
            <span className="hidden items-center gap-1 text-[11px] font-medium text-ink-400 sm:inline-flex">
              Assigned to {submission.assignedTo.name}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2 pl-1">
        <StatusBadge status={submission.status} type={submission.type} />
        <span className="hidden text-[10.5px] text-ink-400 sm:block" title={formatDate(submission.createdAt)}>
          {relativeTime(submission.updatedAt)}
        </span>
        <ChevronRight
          size={15}
          className="mt-0.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
        />
      </div>
    </Link>
  )
}
