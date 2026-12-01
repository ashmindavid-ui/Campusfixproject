import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  Inbox,
  Landmark,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { OPEN_STATUSES } from '../../lib/constants'
import { cn } from '../../lib/utils'
import { PageTransition } from '../motion/PageTransition'
import { Avatar } from '../ui/Avatar'
import { Logo } from '../ui/Logo'
import { AccountMenu, NotificationMenu, SearchBox } from './TopbarActions'

const workspaceNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/inbox', label: 'Submission inbox', icon: Inbox, showOpenCount: true },
]

const typeNav = [
  { to: '/admin/complaints', label: 'Complaints', icon: AlertCircle, type: 'complaint' },
  { to: '/admin/feedback', label: 'Feedback', icon: MessageSquare, type: 'feedback' },
  { to: '/admin/suggestions', label: 'Suggestions', icon: Lightbulb, type: 'suggestion' },
]

const insightsNav = [{ to: '/admin/analytics', label: 'Analytics', icon: BarChart3 }]

const administrationNav = [
  { to: '/admin/colleges', label: 'College management', icon: Landmark, adminOnly: true },
  { to: '/admin/users', label: 'Users', icon: Users, adminOnly: true },
  { to: '/admin/departments', label: 'Departments', icon: Building2, adminOnly: true },
  { to: '/admin/accounts', label: 'Management accounts', icon: UserCog, adminOnly: true },
  { to: '/admin/settings', label: 'Workspace settings', icon: Settings },
]

const pageTitles = {
  '/admin': 'Overview',
  '/admin/inbox': 'Submission inbox',
  '/admin/complaints': 'Complaints',
  '/admin/feedback': 'Feedback',
  '/admin/suggestions': 'Suggestions',
  '/admin/analytics': 'Analytics',
  '/admin/colleges': 'College management',
  '/admin/users': 'Users',
  '/admin/departments': 'Departments',
  '/admin/accounts': 'Management accounts',
  '/admin/settings': 'Workspace settings',
  '/admin/notifications': 'Notifications',
}

function CollegeSwitcher() {
  const { colleges, authorizedCollegeIds, activeCollegeId, setActiveCollege } = useApp()
  const options = colleges.filter(
    (college) => college.active && authorizedCollegeIds.includes(college.id),
  )
  if (!options.length) return null
  const canViewAll = options.length > 1
  if (options.length === 1 && !canViewAll) {
    return (
      <span className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-white/70 md:flex">
        <Building2 size={13} className="text-emerald-300" />
        <span className="max-w-[150px] truncate">{options[0].shortName}</span>
      </span>
    )
  }
  return (
    <label className="group hidden items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-white/70 transition hover:border-white/20 hover:bg-white/[0.09] md:flex">
      <Building2 size={13} className="shrink-0 text-emerald-300" />
      <span className="sr-only">Active college</span>
      <span className="relative flex items-center">
        <select
          value={activeCollegeId || options[0].id}
          onChange={(event) => setActiveCollege(event.target.value)}
          className="max-w-[160px] cursor-pointer appearance-none bg-transparent pr-5 text-[11px] font-semibold text-white/80 outline-none [&>option]:bg-white [&>option]:text-ink-900 focus-visible:underline focus-visible:decoration-emerald-400 focus-visible:underline-offset-2"
          aria-label="Active college"
        >
          {canViewAll ? <option value="all">All colleges</option> : null}
          {options.map((college) => (
            <option key={college.id} value={college.id}>
              {college.shortName}
            </option>
          ))}
        </select>
        <ChevronDown
          size={12}
          strokeWidth={2.4}
          className="pointer-events-none absolute right-0 text-white/40 transition group-hover:text-white/70"
        />
      </span>
    </label>
  )
}

function SidebarLink({ to, end, icon: Icon, label, onNavigate, badge }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-semibold transition duration-200',
          isActive
            ? 'bg-emerald-400/10 text-white ring-1 ring-inset ring-emerald-400/20'
            : 'text-white/55 hover:bg-white/[0.05] hover:text-white/90',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              'absolute left-0 h-4 w-0.5 rounded-r-full bg-emerald-400 transition-all duration-200',
              isActive ? 'opacity-100' : 'opacity-0',
            )}
            aria-hidden="true"
          />
          <Icon
            size={16}
            strokeWidth={isActive ? 2.2 : 1.8}
            className={isActive ? 'text-emerald-300' : 'text-white/35 group-hover:text-white/70'}
          />
          <span className="flex-1">{label}</span>
          {badge ? (
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[9px] font-bold leading-none tabular-nums text-white/60">
              {badge}
            </span>
          ) : null}
        </>
      )}
    </NavLink>
  )
}

function SidebarLabel({ children, className }) {
  return (
    <p
      className={cn(
        'px-2.5 pb-2 text-[9px] font-bold uppercase tracking-[0.16em] text-white/30',
        className,
      )}
    >
      {children}
    </p>
  )
}

function SidebarContent({ onNavigate }) {
  const { currentUser, submissions, unreadCount, logout, db, currentCollege } = useApp()
  const navigate = useNavigate()
  const isAdmin = currentUser?.role === 'admin'
  const open = submissions.filter((item) => OPEN_STATUSES.includes(item.status))
  const openCount = open.length
  const urgentCount = open.filter((item) => ['urgent', 'high'].includes(item.priority)).length
  const typeOpenCounts = typeNav.reduce((acc, item) => {
    acc[item.type] = submissions.filter(
      (submission) =>
        submission.type === item.type && OPEN_STATUSES.includes(submission.status),
    ).length
    return acc
  }, {})

  return (
    <div className="flex h-full flex-col border-r border-white/[0.06] bg-[#0a1120]">
      <div className="px-5 pb-4 pt-6">
        <Logo variant="dark" />
      </div>

      <div className="mx-4 mb-3 rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-300/90">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Live queue
          </span>
          <ShieldCheck size={13} className="text-white/25" />
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <div>
            <p className="text-[18px] font-bold leading-none tabular-nums text-white">{openCount}</p>
            <p className="mt-1 text-[9px] font-medium text-white/40">Open cases</p>
          </div>
          <div>
            <p className="text-[18px] font-bold leading-none tabular-nums text-amber-300">
              {urgentCount}
            </p>
            <p className="mt-1 text-[9px] font-medium text-white/40">Urgent / high</p>
          </div>
        </div>
      </div>

      <div className="mx-4 mb-4 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
        <p className="truncate text-[11px] font-semibold text-white/85">
          {currentCollege?.shortName || 'All colleges'}
        </p>
        <p className="truncate text-[9.5px] text-white/35">
          {db.settings?.campusName || 'Meridian University'} · {db.settings?.academicYear || '2026–27'}
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3" aria-label="Management portal navigation">
        <SidebarLabel>Workspace</SidebarLabel>
        <div className="space-y-0.5">
          {workspaceNav.map((item) => (
            <SidebarLink
              key={item.to}
              to={item.to}
              end={item.end}
              icon={item.icon}
              label={item.label}
              onNavigate={onNavigate}
              badge={item.showOpenCount && openCount ? openCount : null}
            />
          ))}
        </div>

        <SidebarLabel className="pt-6">Submission types</SidebarLabel>
        <div className="space-y-0.5">
          {typeNav.map((item) => (
            <SidebarLink
              key={item.to}
              to={item.to}
              icon={item.icon}
              label={item.label}
              onNavigate={onNavigate}
              badge={typeOpenCounts[item.type] || null}
            />
          ))}
        </div>

        <SidebarLabel className="pt-6">Insights</SidebarLabel>
        <div className="space-y-0.5">
          {insightsNav.map((item) => (
            <SidebarLink
              key={item.to}
              to={item.to}
              icon={item.icon}
              label={item.label}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        <SidebarLabel className="pt-6">Administration</SidebarLabel>
        <div className="space-y-0.5">
          {administrationNav
            .filter((item) => !item.adminOnly || isAdmin)
            .map((item) => (
              <SidebarLink
                key={item.to}
                to={item.to}
                icon={item.icon}
                label={item.label}
                onNavigate={onNavigate}
              />
            ))}
        </div>

        <SidebarLabel className="pt-6">Personal</SidebarLabel>
        <SidebarLink
          to="/admin/notifications"
          icon={Bell}
          label="Notifications"
          onNavigate={onNavigate}
          badge={unreadCount || null}
        />
      </nav>

      <div className="p-3">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-2">
          <Avatar name={currentUser?.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] font-bold text-white/90">{currentUser?.name}</p>
            <p className="truncate text-[10px] text-white/40">
              {currentUser?.role === 'admin' ? 'Administrator' : 'Management personnel'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onNavigate?.()
              logout()
              navigate('/')
            }}
            className="rounded-lg p-1.5 text-white/40 transition hover:bg-white/10 hover:text-rose-300 focus-ring"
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

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const currentTitle = location.pathname.startsWith('/admin/inbox/')
    ? 'Submission detail'
    : pageTitles[location.pathname] || 'Management console'

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <div className="portal-ops ops-canvas min-h-screen text-ink-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] bg-[#0a1120] lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink-950/60 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative h-full w-[280px] animate-slide-up shadow-pop">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-2 text-white/50 hover:bg-white/10 hover:text-white focus-ring"
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#0b1220]">
          <div className="mx-auto flex h-16 w-full max-w-[1560px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white focus-ring lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>
            <div className="hidden min-w-0 sm:block">
              <p className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-emerald-300/80">
                <ShieldCheck size={11} />
                Management console
              </p>
              <p className="truncate text-[13px] font-bold text-white">{currentTitle}</p>
            </div>
            <div className="sm:hidden">
              <Logo compact variant="dark" />
            </div>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
              <CollegeSwitcher />
              <SearchBox portal="management" />
              <NotificationMenu portal="management" />
              <div className="mx-0.5 hidden h-5 w-px bg-white/10 sm:block" />
              <AccountMenu portal="management" />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1560px] flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <PageTransition variant="ops">
            <Outlet />
          </PageTransition>
        </main>

        <footer className="mx-auto flex w-full max-w-[1560px] items-center justify-between px-4 py-5 text-[10.5px] text-ink-400 sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} CampusFix · Management console</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Prototype data · stored locally
          </span>
        </footer>
      </div>
    </div>
  )
}
