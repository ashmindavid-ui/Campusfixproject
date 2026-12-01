import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Bell, FileText, Plus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { OPEN_STATUSES, TYPE_IDENTITY, TYPE_PATHS } from '../../lib/constants'
import { cn, relativeTime, sortSubmissions } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Card, SectionHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { CountUp } from '../../components/motion/CountUp'
import { Reveal } from '../../components/motion/Reveal'
import { Tilt } from '../../components/motion/Tilt'
import { SubmissionListItem } from '../../components/submissions/SubmissionListItem'
import { typeIcons } from '../../components/submissions/meta'

export function UserDashboard() {
  const { currentUser, currentCollege, submissions, notifications, markNotificationRead } = useApp()
  const navigate = useNavigate()

  const mine = submissions.filter((item) => item.submittedById === currentUser?.id)
  const open = mine.filter((item) => OPEN_STATUSES.includes(item.status))
  const needsInput = mine.filter((item) => item.status === 'info_requested')
  const resolved = mine.filter((item) => ['resolved', 'closed'].includes(item.status))
  const recent = sortSubmissions(mine, 'newest').slice(0, 4)
  const updates = notifications.slice(0, 4)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = currentUser?.name.replace(/^Dr\.\s+/, '').split(' ')[0]
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const stats = [
    { label: 'Open', value: open.length, tone: 'text-ink-900' },
    {
      label: 'Awaiting you',
      value: needsInput.length,
      tone: needsInput.length ? 'text-orange-600' : 'text-ink-900',
    },
    { label: 'Resolved', value: resolved.length, tone: 'text-emerald-600' },
  ]

  const handleNotification = (item) => {
    markNotificationRead(item.id)
    if (item.submissionId) navigate(`/app/submissions/${item.submissionId}`)
    else navigate('/app/notifications')
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[30px] border border-white/80 bg-gradient-to-br from-white via-brand-50/50 to-sky-50/70 p-6 shadow-[0_28px_64px_-44px_rgba(29,100,240,0.6)] sm:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-brand-200/40 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-violet-200/30 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="eyebrow">{today}</p>
            <h1 className="mt-2 text-[27px] font-bold tracking-[-0.035em] text-ink-900 sm:text-[34px]">
              {greeting}, {firstName}.
            </h1>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-ink-500">
              {currentCollege
                ? `What would you like to raise with ${currentCollege.name} today?`
                : 'What would you like to raise with your campus today?'}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link to="/app/complaints/new">
                <Button icon={Plus} className="!rounded-full px-4">
                  Raise an issue
                </Button>
              </Link>
              <Link to="/app/submissions">
                <Button
                  variant="secondary"
                  icon={FileText}
                  className="!rounded-full border-white bg-white/80 px-4"
                >
                  My submissions
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid w-full shrink-0 grid-cols-3 gap-2.5 lg:w-[336px]">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/80 bg-white/75 px-2.5 py-3.5 text-center backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-white"
              >
                <p className={cn('text-[23px] font-bold leading-none tracking-[-0.03em]', stat.tone)}>
                  <CountUp value={stat.value} />
                </p>
                <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.09em] text-ink-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {needsInput.length ? (
        <Link
          to={`/app/submissions/${needsInput[0].id}`}
          className="flex items-center justify-between gap-3 rounded-2xl border border-orange-200/90 bg-orange-50/80 px-4 py-3 transition hover:border-orange-300 hover:bg-orange-50"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-orange-600 ring-1 ring-orange-200">
              <AlertCircle size={15} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-bold text-orange-800">
                {needsInput.length} submission{needsInput.length === 1 ? '' : 's'} need your response
              </p>
              <p className="truncate text-[10.5px] text-orange-700/70">{needsInput[0].title}</p>
            </div>
          </div>
          <span className="shrink-0 text-[10.5px] font-bold text-orange-700">Respond</span>
        </Link>
      ) : null}

      <section className="grid gap-4 md:grid-cols-3">
        {['complaint', 'feedback', 'suggestion'].map((type, index) => {
          const identity = TYPE_IDENTITY[type]
          const Icon = typeIcons[type]
          const openCount = open.filter((item) => item.type === type).length
          return (
            <Reveal key={type} delay={index * 70} y={18} rotate={4} className="h-full">
              <Tilt intensity={5} className="h-full rounded-3xl">
                <div className="card card-hover relative flex h-full flex-col overflow-hidden p-5">
                  <div
                    className={cn(
                      'pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full opacity-70 blur-2xl',
                      identity.accentSoft,
                    )}
                    aria-hidden="true"
                  />
                  <div className="relative flex items-start justify-between gap-3">
                    <span
                      className={cn(
                        'flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ring-inset',
                        identity.iconTone,
                      )}
                    >
                      <Icon size={19} strokeWidth={2} />
                    </span>
                    {openCount ? (
                      <span className="rounded-full bg-white/90 px-2 py-1 text-[9.5px] font-bold text-ink-500 ring-1 ring-slate-100">
                        {openCount} open
                      </span>
                    ) : null}
                  </div>
                  <p className="relative mt-3.5 text-[14.5px] font-bold text-ink-900">
                    {identity.plural}
                  </p>
                  <p className="relative mt-1 flex-1 text-[11.5px] leading-relaxed text-ink-400">
                    {identity.tagline}
                  </p>
                  <div className="relative mt-4 flex items-center justify-between gap-2 border-t border-slate-100/90 pt-3">
                    <Link
                      to={`/app/${TYPE_PATHS[type]}`}
                      className={cn(
                        'inline-flex items-center gap-1 text-[11px] font-bold hover:underline',
                        identity.accentText,
                      )}
                    >
                      View {identity.plural.toLowerCase()}
                      <ArrowRight size={12} />
                    </Link>
                    <Link
                      to={`/app/${TYPE_PATHS[type]}/new`}
                      className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-ink-400 transition hover:text-ink-700"
                    >
                      <Plus size={11} />
                      New
                    </Link>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          )
        })}
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100/90 px-5 py-4">
            <SectionHeader
              title="Recent submissions"
              description="Your latest activity and where it stands."
              action={
                <Link
                  to="/app/submissions"
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  View all
                  <ArrowRight size={12} />
                </Link>
              }
            />
          </div>
          {recent.length ? (
            <div className="divide-y divide-slate-100/90">
              {recent.map((submission) => (
                <SubmissionListItem
                  key={submission.id}
                  submission={submission}
                  to={`/app/submissions/${submission.id}`}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="Nothing submitted yet"
              description="Choose a complaint, feedback or suggestion above to start your first conversation with campus teams."
              action={
                <Link to="/app/complaints/new">
                  <Button size="sm" icon={Plus}>
                    Report an issue
                  </Button>
                </Link>
              }
            />
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-slate-100/90 px-5 py-4">
            <SectionHeader
              title="Updates"
              description="Replies and status changes."
              action={
                <Link
                  to="/app/notifications"
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  All
                  <ArrowRight size={12} />
                </Link>
              }
            />
          </div>
          {updates.length ? (
            <div className="divide-y divide-slate-50">
              {updates.map((item) => {
                const isAction = item.kind === 'action'
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNotification(item)}
                    className="flex w-full items-start gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50/80"
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                        isAction ? 'bg-orange-50 text-orange-600' : 'bg-brand-50 text-brand-600',
                      )}
                    >
                      {isAction ? <AlertCircle size={13} /> : <Bell size={13} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-[11.5px] font-semibold leading-snug text-ink-800">
                          {item.title}
                        </span>
                        {!item.read ? (
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                        ) : null}
                      </span>
                      <span className="mt-0.5 line-clamp-1 block text-[10.5px] text-ink-400">
                        {item.message}
                      </span>
                      <span className="mt-1 block text-[9.5px] text-ink-400">
                        {relativeTime(item.at)}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <EmptyState
              compact
              icon={Bell}
              title="No updates yet"
              description="We will let you know as soon as a team responds or your status changes."
            />
          )}
        </Card>
      </div>
    </div>
  )
}
