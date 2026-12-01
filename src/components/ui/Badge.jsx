import { AlertCircle, Lightbulb, MessageSquare } from 'lucide-react'
import { getPriority, getStatus, getStatusLabel, getType } from '../../lib/utils'
import { cn } from '../../lib/utils'

export function Badge({ children, className, dot }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset',
        className,
      )}
    >
      {dot ? <span className={cn('h-1.5 w-1.5 rounded-full', dot)} /> : null}
      {children}
    </span>
  )
}

export function StatusBadge({ status, type = 'complaint', className }) {
  const meta = getStatus(status)
  const neutralReject = status === 'rejected' && type !== 'complaint'
  return (
    <Badge
      className={cn(
        neutralReject ? 'bg-slate-100 text-slate-600 ring-slate-200/80' : meta.badge,
        className,
      )}
      dot={neutralReject ? 'bg-slate-400' : meta.dot}
    >
      {getStatusLabel(status, type)}
    </Badge>
  )
}

const typeIcons = {
  complaint: AlertCircle,
  feedback: MessageSquare,
  suggestion: Lightbulb,
}

export function TypeBadge({ type, className, withIcon = true }) {
  const meta = getType(type)
  const Icon = typeIcons[type] || AlertCircle
  return (
    <Badge className={cn(meta.badge, className)}>
      {withIcon ? <Icon size={12} strokeWidth={2.2} /> : null}
      {meta.label}
    </Badge>
  )
}

export function PriorityBadge({ priority, className, withDot = true }) {
  const meta = getPriority(priority)
  return (
    <Badge className={cn(meta.badge, className)} dot={withDot ? meta.dot : null}>
      {meta.label}
    </Badge>
  )
}

export function RoleBadge({ role, className }) {
  const tone =
    role === 'admin'
      ? 'bg-brand-50 text-brand-700 ring-brand-200/70'
      : role === 'management'
        ? 'bg-violet-50 text-violet-700 ring-violet-200/70'
        : role === 'staff'
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/70'
          : 'bg-slate-100 text-slate-600 ring-slate-200'
  const label =
    role === 'admin'
      ? 'Administrator'
      : role === 'management'
        ? 'Management'
        : role === 'staff'
          ? 'Staff'
          : 'Student'
  return <Badge className={cn(tone, className)}>{label}</Badge>
}
