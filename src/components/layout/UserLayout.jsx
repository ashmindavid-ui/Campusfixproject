import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  FileText,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  UserRound,
  X,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/utils'
import { PageTransition } from '../motion/PageTransition'
import { Avatar } from '../ui/Avatar'
import { Logo } from '../ui/Logo'
import { AccountMenu, NotificationMenu, SearchBox } from './TopbarActions'

const workspaceNav = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/submissions', label: 'My submissions', icon: FileText },
]

const submitNav = [
  { to: '/app/complaints', label: 'Complaints', icon: AlertCircle },
  { to: '/app/feedback', label: 'Feedback', icon: MessageSquare },
  { to: '/app/suggestions', label: 'Suggestions', icon: Lightbulb },
]

const accountItems = [
  { to: '/app/notifications', label: 'Notifications', icon: Bell, showCount: true },
  { to: '/app/profile', label: 'Profile', icon: UserRound },
]

function SidebarSection({ label, items, onNavigate, unreadCount = 0, className }) {
  return (
    <div className={className}>
      <p className="px-3 pb-2 text-[9.5px] font-bold uppercase tracking-[0.15em] text-ink-400/80">
        {label}
      </p>
      <div className="space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-semibold transition duration-200',
                isActive
                  ? 'bg-gradient-to-r from-brand-50 via-brand-50/70 to-sky-50/50 text-brand-700 ring-1 ring-inset ring-brand-100/80'
                  : 'text-ink-500 hover:bg-slate-50/80 hover:text-ink-900',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    'absolute left-0 h-4 w-0.5 rounded-r-full bg-brand-500 transition-all duration-200',
                    isActive ? 'opacity-100' : 'opacity-0',
                  )}
                  aria-hidden="true"
                />
                <item.icon
                  size={16}
                  strokeWidth={isActive ? 2.2 : 1.9}
                  className={isActive ? 'text-brand-600' : 'text-ink-400 group-hover:text-ink-600'}
                />
                <span className="flex-1">{item.label}</span>
                {item.showCount && unreadCount ? (
                  <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">
                    {unreadCount}
                  </span>
                ) : null}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  )
}

function SidebarContent({ onNavigate }) {
  const { currentUser, unreadCount, logout, db, currentCollege } = useApp()
  const navigate = useNavigate()
  const roleLabel = currentUser?.role === 'staff' ? 'Staff' : 'Student'
  const campusName = db.settings?.campusName || 'Meridian University'
  const campusInitials = campusName
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="flex h-full flex-col border-r border-white/70 bg-white/85 backdrop-blur-xl">
      <div className="px-5 pb-4 pt-6">
        <Logo />
      </div>

      <div className="mx-4 mb-4 rounded-2xl border border-brand-100/70 bg-gradient-to-br from-brand-50/90 via-white to-violet-50/60 p-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-sky-500 text-[10px] font-bold text-white shadow-[0_6px_16px_-8px_rgba(29,100,240,0.8)]">
            {campusInitials || 'MU'}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11.5px] font-bold text-ink-800">{campusName}</p>
            <p className="text-[10px] font-medium text-ink-400">
              {roleLabel} · {currentCollege?.shortName || 'Campus'}
            </p>
          </div>
        </div>
      </div>

      <Link
        to="/app/complaints/new"
        onClick={onNavigate}
        className="group mx-4 mb-5 flex items-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-brand-600 to-sky-500 px-3 py-2.5 text-white shadow-[0_12px_26px_-16px_rgba(29,100,240,0.9)] transition hover:shadow-[0_16px_32px_-16px_rgba(29,100,240,0.95)]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20">
          <Plus size={15} strokeWidth={2.4} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11.5px] font-bold leading-tight">Raise something</span>
          <span className="block text-[9.5px] text-white/75">Complaint · feedback · idea</span>
        </span>
        <ArrowUpRight
          size={14}
          className="opacity-70 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </Link>

      <nav className="flex-1 overflow-y-auto px-3" aria-label="User portal navigation">
        <SidebarSection label="Workspace" items={workspaceNav} onNavigate={onNavigate} />
        <SidebarSection label="Submit" items={submitNav} onNavigate={onNavigate} className="pt-5" />
        <SidebarSection
          label="Account"
          items={accountItems}
          onNavigate={onNavigate}
          unreadCount={unreadCount}
          className="pt-5"
        />
      </nav>

      <div className="p-3">
        <div className="flex items-center gap-2 rounded-2xl border border-white/80 bg-white/90 p-2 shadow-[0_6px_18px_-16px_rgba(15,23,42,0.4)]">
          <Avatar name={currentUser?.name} size="sm" ring />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] font-bold text-ink-800">{currentUser?.name}</p>
            <p className="truncate text-[10px] text-ink-400">{currentUser?.identifier}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onNavigate?.()
              logout()
              navigate('/')
            }}
            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600 focus-ring"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}

export function UserLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <div className="portal-user user-canvas min-h-screen text-ink-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative h-full w-[280px] animate-slide-up shadow-pop">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-2 text-ink-400 hover:bg-slate-100 hover:text-ink-700 focus-ring"
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-col lg:pl-[260px]">
        <header className="sticky top-0 z-20 border-b border-white/70 bg-white/70 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-ink-500 transition hover:bg-slate-100 focus-ring lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>
            <div className="lg:hidden">
              <Logo compact />
            </div>
            <SearchBox portal="user" />
            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <NotificationMenu portal="user" />
              <div className="mx-1 hidden h-5 w-px bg-slate-200/80 sm:block" />
              <AccountMenu portal="user" />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <PageTransition variant="user">
            <Outlet />
          </PageTransition>
        </main>

        <footer className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 py-5 text-[10.5px] text-ink-400 sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} CampusFix · Meridian University</span>
          <span className="hidden items-center gap-1 sm:flex">
            <Lightbulb size={11} />
            A calmer way to fix campus
          </span>
        </footer>
      </div>
    </div>
  )
}
