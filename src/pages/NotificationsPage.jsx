import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  BarChart3,
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  Inbox,
  MessageSquare,
  Settings,
  Trash2,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { cn, formatDateTime, relativeTime } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Card, PageHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { SegmentedTabs } from '../components/ui/SegmentedTabs'

const kindMeta = {
  inbox: { icon: Inbox, tone: 'bg-brand-50 text-brand-600', label: 'Inbox' },
  message: { icon: MessageSquare, tone: 'bg-violet-50 text-violet-600', label: 'Message' },
  status: { icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600', label: 'Status' },
  action: { icon: AlertCircle, tone: 'bg-orange-50 text-orange-600', label: 'Action needed' },
  system: { icon: BarChart3, tone: 'bg-slate-100 text-slate-600', label: 'System' },
}

export function NotificationsPage({ portal = 'user' }) {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useApp()
  const navigate = useNavigate()
  const [tab, setTab] = useState('all')

  const filtered = useMemo(
    () => (tab === 'unread' ? notifications.filter((item) => !item.read) : notifications),
    [notifications, tab],
  )

  const openItem = (item) => {
    markNotificationRead(item.id)
    if (!item.submissionId) return
    navigate(
      portal === 'management'
        ? `/admin/inbox/${item.submissionId}`
        : `/app/submissions/${item.submissionId}`,
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={portal === 'management' ? 'Management workspace' : 'Your account'}
        title="Notifications"
        description={
          portal === 'management'
            ? 'New submissions, submitter replies and workflow updates across your campus.'
            : 'Status changes, management responses and anything that needs your attention.'
        }
        actions={
          <>
            <Link
              to={portal === 'management' ? '/admin/settings' : '/app/profile'}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[12px] font-semibold text-ink-600 transition hover:bg-slate-50"
            >
              <Settings size={14} />
              Preferences
            </Link>
            <Button
              size="sm"
              variant="secondary"
              icon={CheckCheck}
              onClick={markAllNotificationsRead}
              disabled={!unreadCount}
            >
              Mark all read
            </Button>
          </>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <SegmentedTabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'all', label: 'All', count: notifications.length },
              { value: 'unread', label: 'Unread', count: unreadCount },
            ]}
          />
          <p className="text-[10.5px] font-medium text-ink-400">
            {filtered.length} notification{filtered.length === 1 ? '' : 's'}
          </p>
        </div>

        {filtered.length ? (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => {
              const meta = kindMeta[item.kind] || kindMeta.status
              const Icon = meta.icon
              return (
                <div
                  key={item.id}
                  className={cn(
                    'group flex items-start gap-3 px-4 py-4 transition hover:bg-slate-50/60 sm:px-5',
                    !item.read && 'bg-brand-50/20',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                      meta.tone,
                    )}
                  >
                    <Icon size={16} />
                  </span>
                  <button
                    type="button"
                    onClick={() => openItem(item)}
                    className="min-w-0 flex-1 text-left focus-ring rounded-lg"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[12.5px] font-bold text-ink-900">{item.title}</p>
                      {!item.read ? (
                        <span className="rounded-full bg-brand-100 px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-brand-700">
                          New
                        </span>
                      ) : null}
                      <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-ink-400">
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-[11.5px] font-medium text-ink-600">{item.message}</p>
                    {item.detail ? (
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-ink-400">
                        {item.detail}
                      </p>
                    ) : null}
                    <p className="mt-1.5 text-[10px] text-ink-400" title={formatDateTime(item.at)}>
                      {relativeTime(item.at)} · {formatDateTime(item.at)}
                    </p>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    {!item.read ? (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(item.id)}
                        className="rounded-lg p-1.5 text-ink-400 transition hover:bg-brand-50 hover:text-brand-600 focus-ring"
                        aria-label="Mark as read"
                        title="Mark as read"
                      >
                        <CheckCheck size={15} />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => deleteNotification(item.id)}
                      className="rounded-lg p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600 focus-ring"
                      aria-label="Delete notification"
                      title="Delete notification"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <EmptyState
            icon={BellOff}
            title={tab === 'unread' ? 'No unread notifications' : 'Nothing here yet'}
            description={
              tab === 'unread'
                ? 'You have read every update. New activity will appear here.'
                : 'Status changes, responses and reminders will appear here as your submissions move forward.'
            }
            action={
              tab === 'unread' ? (
                <Button size="sm" variant="secondary" onClick={() => setTab('all')}>
                  View all notifications
                </Button>
              ) : (
                <Link to={portal === 'management' ? '/admin/inbox' : '/app/complaints/new'}>
                  <Button size="sm" icon={Bell}>
                    {portal === 'management' ? 'Open the inbox' : 'Report an issue'}
                  </Button>
                </Link>
              )
            }
          />
        )}
      </Card>
    </div>
  )
}
