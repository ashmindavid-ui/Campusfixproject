import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  Inbox,
  ShieldCheck,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { OPEN_STATUSES, TYPE_IDENTITY, TYPE_PATHS } from '../../lib/constants'
import { cn, relativeTime, sortSubmissions } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Card, SectionHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge'
import { CountUp } from '../../components/motion/CountUp'
import { Tilt } from '../../components/motion/Tilt'
import { timelineIcons, timelineTones, typeIcons } from '../../components/submissions/meta'

export function AdminDashboard() {
  const { currentUser, currentCollege, submissions } = useApp()
  const now = new Date()

  const open = submissions.filter((item) => OPEN_STATUSES.includes(item.status))
  const pending = submissions.filter((item) => item.status === 'pending')
  const awaitingReply = submissions.filter((item) => item.status === 'info_requested')
  const resolved = submissions.filter((item) => ['resolved', 'closed'].includes(item.status))

  const attention = useMemo(
    () =>
      sortSubmissions(
        open.filter(
          (item) =>
            ['urgent', 'high'].includes(item.priority) || item.status === 'info_requested',
        ),
        'priority',
      ).slice(0, 6),
    [open],
  )

  const activity = useMemo(() => {
    const events = submissions.flatMap((submission) =>
      submission.timeline
        .filter((event) => !event.internal)
        .map((event) => ({ ...event, submission })),
    )
    return events.sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 6)
  }, [submissions])

  const greeting =
    now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = currentUser?.name.replace(/^Dr\.\s+/, '').split(' ')[0]
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const metrics = [
    { label: 'Open cases', value: open.length, icon: Inbox, tone: 'text-emerald-300' },
    { label: 'Awaiting review', value: pending.length, icon: Clock, tone: 'text-amber-300' },
    { label: 'Waiting on submitter', value: awaitingReply.length, icon: HelpCircle, tone: 'text-orange-300' },
    { label: 'Resolved', value: resolved.length, icon: CheckCircle2, tone: 'text-emerald-300' },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="eyebrow">Operations overview · {dateLabel}</p>
          <h1 className="page-title mt-1.5">
            {greeting}, {firstName}.
          </h1>
          <p className="page-subtitle">
            {currentCollege
              ? `Your work queue for ${currentCollege.name}. Clear what needs a decision first.`
              : 'Your work queue across every college. Clear what needs a decision first.'}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[10.5px] font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Queue live
          </span>
          <Link to="/admin/inbox">
            <Button icon={Inbox} variant="dark" size="sm" className="rounded-lg">
              Open inbox
            </Button>
          </Link>
        </div>
      </div>

      <section className="relative overflow-hidden rounded-xl border border-white/[0.06] bg-[#0b1220] p-4 text-white shadow-[0_20px_44px_-32px_rgba(8,15,31,0.9)] sm:p-5">
        <div
          className="grid-pattern pointer-events-none absolute inset-0 opacity-40"
          aria-hidden="true"
        />
        <div className="relative flex items-center justify-between gap-3 pb-1">
          <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">
            <ShieldCheck size={11} className="text-emerald-300" />
            Command snapshot
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
            Live · stored locally
          </span>
        </div>
        <div className="relative mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.04] px-3.5 py-3"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06]">
                <metric.icon size={15} className={metric.tone} />
              </span>
              <div className="min-w-0">
                <p className="text-[24px] font-bold leading-none tabular-nums tracking-[-0.02em]">
                  <CountUp value={metric.value} />
                </p>
                <p className="mt-1 truncate text-[9px] font-semibold uppercase tracking-[0.08em] text-white/40">
                  {metric.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {['complaint', 'feedback', 'suggestion'].map((type) => {
          const identity = TYPE_IDENTITY[type]
          const Icon = typeIcons[type]
          const typeItems = submissions.filter((item) => item.type === type)
          const typeOpen = typeItems.filter((item) => OPEN_STATUSES.includes(item.status)).length
          const typePending = typeItems.filter((item) => item.status === 'pending').length
          const share = typeItems.length ? Math.round((typeOpen / typeItems.length) * 100) : 0
          return (
            <Tilt key={type} intensity={3} glare={false} className="h-full rounded-xl">
              <Link
                to={`/admin/${TYPE_PATHS[type]}`}
                className="card card-hover flex h-full flex-col p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-inset',
                      identity.iconTone,
                    )}
                  >
                    <Icon size={16} strokeWidth={2} />
                  </span>
                  <span className="font-mono text-[9.5px] font-semibold uppercase tracking-wide text-ink-400">
                    {typeOpen}/{typeItems.length} open
                  </span>
                </div>
                <p className="mt-3 text-[13px] font-bold text-ink-900">{identity.plural}</p>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={cn('h-full rounded-full transition-[width] duration-500', identity.dot)}
                    style={{ width: `${share}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-ink-400">
                  <span className="font-medium">{typePending} new</span>
                  <span className="tabular">{share}% open</span>
                </div>
                <span
                  className={cn(
                    'mt-3 inline-flex items-center gap-1 border-t border-slate-100 pt-2.5 text-[10.5px] font-bold',
                    identity.accentText,
                  )}
                >
                  Open queue
                  <ArrowRight size={11} />
                </span>
              </Link>
            </Tilt>
          )
        })}
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3.5">
            <SectionHeader
              title="Needs attention"
              description="High-priority and blocked cases, ordered by priority."
              action={
                <Link
                  to="/admin/inbox"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  View inbox
                  <ArrowRight size={12} />
                </Link>
              }
            />
          </div>
          {attention.length ? (
            <div className="divide-y divide-slate-100">
              {attention.map((submission) => {
                const Icon = typeIcons[submission.type]
                return (
                  <Link
                    key={submission.id}
                    to={`/admin/inbox/${submission.id}`}
                    className="group flex items-start gap-3 px-4 py-3.5 transition hover:bg-slate-50/80"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-100">
                      <Icon size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-wide text-ink-400">
                          {submission.ref}
                        </span>
                        <PriorityBadge priority={submission.priority} />
                        <StatusBadge status={submission.status} type={submission.type} />
                      </div>
                      <p className="mt-1 truncate text-[12px] font-semibold text-ink-800 transition group-hover:text-emerald-700">
                        {submission.title}
                      </p>
                      <p className="mt-0.5 text-[10px] text-ink-400">
                        {relativeTime(submission.createdAt)}
                      </p>
                    </div>
                    <ArrowRight
                      size={14}
                      className="mt-2 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
                    />
                  </Link>
                )
              })}
            </div>
          ) : (
            <EmptyState
              icon={CheckCircle2}
              compact
              title="Nothing urgent right now"
              description="High and urgent open cases will appear here as they arrive."
            />
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3.5">
            <SectionHeader
              title="Recent activity"
              description="The latest actions across campus."
              action={
                <Link
                  to="/admin/analytics"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  Analytics
                  <ArrowRight size={12} />
                </Link>
              }
            />
          </div>
          <div className="divide-y divide-slate-50">
            {activity.map((event) => {
              const Icon = timelineIcons[event.type] || timelineIcons.created
              return (
                <Link
                  key={event.id}
                  to={`/admin/inbox/${event.submission.id}`}
                  className="flex items-start gap-3 px-4 py-3 transition hover:bg-slate-50/80"
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
                      timelineTones[event.type] || timelineTones.created,
                    )}
                  >
                    <Icon size={12} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold leading-snug text-ink-800">
                      {event.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[10px] text-ink-400">
                      {event.submission.ref} · {event.submission.title}
                    </p>
                    <p className="mt-0.5 text-[9.5px] text-ink-400">
                      {event.actorName} · {relativeTime(event.at)}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
