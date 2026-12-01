import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  BarChart3,
  Bell,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Inbox,
  LogOut,
  MessageSquare,
  Settings,
  UserRound,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useClickOutside } from '../../lib/hooks'
import { cn, initials, relativeTime } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { RoleBadge } from '../ui/Badge'

const notificationIcons = {
  inbox: Inbox,
  message: MessageSquare,
  status: CheckCircle2,
  action: AlertCircle,
  system: BarChart3,
}

export function SearchBox({ portal }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const isDark = portal === 'management'

  const handleSubmit = (event) => {
    event.preventDefault()
    const base = portal === 'management' ? '/admin/inbox' : '/app/submissions'
    navigate(query.trim() ? `${base}?q=${encodeURIComponent(query.trim())}` : base)
  }

  return (
    <form onSubmit={handleSubmit} className="relative hidden w-full max-w-[300px] md:block">
      <svg
        viewBox="0 0 24 24"
        className={cn(
          'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2',
          isDark ? 'text-white/40' : 'text-slate-400',
        )}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.2-3.2" />
      </svg>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={portal === 'management' ? 'Search submissions or refs…' : 'Search my submissions…'}
        className={cn(
          'h-9 w-full rounded-lg border pl-9 pr-3 text-[12.5px] outline-none transition',
          isDark
            ? 'border-white/10 bg-white/[0.06] text-white placeholder:text-white/35 focus:border-emerald-400/50 focus:bg-white/[0.09] focus:ring-4 focus:ring-emerald-400/10'
            : 'border-slate-200 bg-slate-50/80 text-ink-800 placeholder:text-slate-400 focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-500/10',
        )}
        aria-label="Search submissions"
      />
    </form>
  )
}

export function NotificationMenu({ portal }) {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  useClickOutside(ref, () => setOpen(false), open)

  const isDark = portal === 'management'
  const accentText = isDark ? 'text-emerald-700 hover:text-emerald-800' : 'text-brand-600 hover:text-brand-700'
  const detailBase = portal === 'management' ? '/admin/inbox' : '/app/submissions'
  const allPath = portal === 'management' ? '/admin/notifications' : '/app/notifications'

  const handleItem = (item) => {
    markNotificationRead(item.id)
    setOpen(false)
    if (item.submissionId) navigate(`${detailBase}/${item.submissionId}`)
    else navigate(allPath)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'relative flex h-9 w-9 items-center justify-center rounded-lg transition focus-ring',
          isDark
            ? 'text-white/60 hover:bg-white/10 hover:text-white'
            : 'text-ink-500 hover:bg-slate-100 hover:text-ink-800',
        )}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
      >
        <Bell size={18} strokeWidth={1.9} />
        {unreadCount > 0 ? (
          <span
            className={cn(
              'absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white ring-2',
              isDark ? 'bg-emerald-500 ring-[#0b1220]' : 'bg-brand-600 ring-white',
            )}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-[min(370px,calc(100vw-2rem))] animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-pop">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="text-[13px] font-bold text-ink-900">Notifications</p>
              <p className="text-[10.5px] text-ink-400">
                {unreadCount ? `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}` : 'You are all caught up'}
              </p>
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className={cn('inline-flex items-center gap-1 text-[10.5px] font-semibold', accentText)}
              >
                <CheckCheck size={12} />
                Mark all read
              </button>
            ) : null}
          </div>

          <div className="scrollbar-thin max-h-[330px] overflow-y-auto">
            {notifications.slice(0, 6).map((item) => {
              const Icon = notificationIcons[item.kind] || Bell
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItem(item)}
                  className={cn(
                    'flex w-full items-start gap-3 border-b border-slate-50 px-4 py-3 text-left transition last:border-0 hover:bg-slate-50',
                    !item.read && (isDark ? 'bg-emerald-50/40' : 'bg-brand-50/30'),
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                      item.kind === 'action'
                        ? 'bg-orange-50 text-orange-600'
                        : item.kind === 'message'
                          ? 'bg-violet-50 text-violet-600'
                          : 'bg-brand-50 text-brand-600',
                    )}
                  >
                    <Icon size={14} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[12px] font-semibold leading-snug text-ink-800">
                        {item.title}
                      </span>
                      {!item.read ? (
                        <span
                          className={cn(
                            'mt-1 h-1.5 w-1.5 shrink-0 rounded-full',
                            isDark ? 'bg-emerald-500' : 'bg-brand-500',
                          )}
                        />
                      ) : null}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-ink-400">
                      {item.message}
                    </span>
                    <span className="mt-1 block text-[10px] text-ink-400">{relativeTime(item.at)}</span>
                  </span>
                </button>
              )
            })}
            {!notifications.length ? (
              <div className="px-5 py-10 text-center">
                <Bell size={20} className="mx-auto text-slate-300" />
                <p className="mt-2 text-[12px] font-medium text-ink-500">No notifications yet</p>
              </div>
            ) : null}
          </div>

          <Link
            to={allPath}
            onClick={() => setOpen(false)}
            className={cn(
              'flex items-center justify-center gap-1 border-t border-slate-100 bg-slate-50/60 px-4 py-2.5 text-[11.5px] font-semibold transition hover:bg-slate-50',
              accentText,
            )}
          >
            View all notifications
            <ChevronRight size={13} />
          </Link>
        </div>
      ) : null}
    </div>
  )
}

export function AccountMenu({ portal }) {
  const { currentUser, logout } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  useClickOutside(ref, () => setOpen(false), open)

  if (!currentUser) return null
  const isDark = portal === 'management'
  const roleText =
    portal === 'management' ? 'Management' : currentUser.role === 'staff' ? 'Staff' : 'Student'
  const profilePath = portal === 'management' ? '/admin/settings' : '/app/profile'
  const notificationsPath = portal === 'management' ? '/admin/notifications' : '/app/notifications'

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'flex items-center gap-2 rounded-lg p-0.5 pl-1 transition focus-ring',
          isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100',
        )}
        aria-label={`${initials(currentUser.name)} ${currentUser.name} ${roleText} — open account menu`}
        aria-expanded={open}
      >
        <Avatar name={currentUser.name} size="sm" />
        <span className="hidden pr-1 text-left lg:block">
          <span
            className={cn(
              'block max-w-[130px] truncate text-[11.5px] font-semibold leading-tight',
              isDark ? 'text-white/90' : 'text-ink-800',
            )}
          >
            {currentUser.name}
          </span>
          <span
            className={cn(
              'block text-[10px] leading-tight',
              isDark ? 'text-white/40' : 'text-ink-400',
            )}
          >
            {roleText}
          </span>
        </span>
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-64 animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-pop">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="truncate text-[13px] font-bold text-ink-900">{currentUser.name}</p>
            <p className="truncate text-[11px] text-ink-400">{currentUser.email}</p>
            <div className="mt-2">
              <RoleBadge role={currentUser.role} />
            </div>
          </div>
          <div className="p-1.5">
            <Link
              to={profilePath}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-medium text-ink-600 transition hover:bg-slate-50 hover:text-ink-900"
            >
              <UserRound size={14} />
              {portal === 'management' ? 'Workspace settings' : 'My profile'}
            </Link>
            <Link
              to={notificationsPath}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-medium text-ink-600 transition hover:bg-slate-50 hover:text-ink-900"
            >
              <Bell size={14} />
              Notifications
            </Link>
            <Link
              to={portal === 'management' ? '/admin/settings' : '/app/profile'}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-medium text-ink-600 transition hover:bg-slate-50 hover:text-ink-900"
            >
              <Settings size={14} />
              Preferences
            </Link>
          </div>
          <div className="border-t border-slate-100 p-1.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                logout()
                navigate('/')
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-medium text-rose-600 transition hover:bg-rose-50"
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
