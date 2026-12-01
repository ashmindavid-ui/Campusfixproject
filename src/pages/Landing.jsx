import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  GraduationCap,
  Inbox,
  Lightbulb,
  Menu,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wrench,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'
import { DEMO_ACCOUNTS } from '../lib/constants'
import { cn } from '../lib/utils'
import { Logo } from '../components/ui/Logo'
import { Reveal } from '../components/motion/Reveal'
import { Tilt } from '../components/motion/Tilt'

const navLinks = [
  { label: 'Product', href: '#intents' },
  { label: 'Portals', href: '#portals' },
  { label: 'Workflow', href: '#workflow' },
  { label: 'Demo', href: '#accounts' },
]

const intents = [
  {
    icon: MessageSquare,
    kicker: 'Report · fix',
    title: 'Complaints',
    description:
      'Something is broken or unsafe. Capture the location, priority and authority so it gets fixed fast.',
    points: ['Affected location & priority', 'Photo and document attachments', 'Resolution tracking'],
    flow: 'Report → Triage → Resolve',
    accent: 'text-blue-600',
    iconBg: 'bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100',
    line: 'from-blue-500 via-blue-400 to-sky-300',
    glare: 'rgba(59, 130, 246, 0.12)',
  },
  {
    icon: Star,
    kicker: 'Share · improve',
    title: 'Feedback',
    description:
      'Tell the campus what worked and what did not. Rate the experience and get a considered response.',
    points: ['Service & department context', 'Experience rating', 'Management response'],
    flow: 'Share → Review → Acknowledge',
    accent: 'text-violet-600',
    iconBg: 'bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-100',
    line: 'from-violet-500 via-purple-400 to-fuchsia-300',
    glare: 'rgba(139, 92, 246, 0.12)',
  },
  {
    icon: Lightbulb,
    kicker: 'Propose · build',
    title: 'Suggestions',
    description:
      'Bring an idea that makes campus life better. Add the solution, benefits and who should own it.',
    points: ['Proposed solution', 'Expected benefits', 'Evaluation & implementation'],
    flow: 'Propose → Evaluate → Implement',
    accent: 'text-emerald-700',
    iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100',
    line: 'from-emerald-500 via-teal-400 to-cyan-300',
    glare: 'rgba(16, 185, 129, 0.12)',
  },
]

const portalCards = [
  {
    title: 'User portal',
    subtitle: 'For students & staff',
    description:
      'One place to report a problem, share feedback or propose an idea — and watch every update land in a single timeline.',
    icon: GraduationCap,
    features: ['Three purpose-built forms', 'Status, replies and history', 'Notifications for every change'],
    to: '/login',
    cta: 'Open user portal',
    tone: 'light',
    preview: [
      {
        ref: 'CF-2026-1042',
        title: 'Wi-Fi drops in Block C',
        status: 'In progress',
        tone: 'bg-brand-50 text-brand-700 ring-brand-200/70',
      },
      {
        ref: 'CF-2026-1037',
        title: 'Projector flickers in LH-2',
        status: 'Info requested',
        tone: 'bg-amber-50 text-amber-700 ring-amber-200/70',
      },
      {
        ref: 'CF-2026-1030',
        title: 'Bus route 4 running late',
        status: 'Accepted',
        tone: 'bg-blue-50 text-blue-700 ring-blue-200/70',
      },
    ],
  },
  {
    title: 'Management portal',
    subtitle: 'For administrators & personnel',
    description:
      'A single, prioritised inbox for the whole campus. Triage, assign, communicate and keep operations moving.',
    icon: ShieldCheck,
    features: ['Prioritised cross-type inbox', 'Accept, reject or request info', 'Analytics across departments'],
    to: '/management/login',
    cta: 'Open management portal',
    tone: 'dark',
    preview: [
      {
        ref: 'CF-2026-1027',
        title: 'Ragging concerns in hostel',
        status: 'Urgent',
        tone: 'bg-rose-500/15 text-rose-200 ring-rose-400/30',
      },
      {
        ref: 'CF-2026-1039',
        title: 'Broken streetlights, North Gate',
        status: 'High',
        tone: 'bg-amber-500/15 text-amber-200 ring-amber-400/30',
      },
      {
        ref: 'CF-2026-1042',
        title: 'Wi-Fi drops in Block C',
        status: 'In progress',
        tone: 'bg-brand-500/15 text-brand-200 ring-brand-400/30',
      },
    ],
  },
]

const steps = [
  {
    icon: MessageSquare,
    title: 'Submit',
    description: 'Choose a type, describe the issue and route it to the right department.',
  },
  {
    icon: Inbox,
    title: 'Review',
    description: 'Management receives it instantly, assesses priority and asks for details if needed.',
  },
  {
    icon: Wrench,
    title: 'Resolve',
    description: 'The issue is assigned, worked on and updated with clear progress notes.',
  },
  {
    icon: CheckCircle2,
    title: 'Close the loop',
    description: 'The submitter confirms the fix, rates the resolution and the case is closed.',
  },
]

const accountOrder = ['student', 'staff', 'admin', 'management']

const accountTones = {
  student: 'border-slate-200 bg-white',
  staff: 'border-slate-200 bg-white',
  admin: 'border-brand-200 bg-brand-50/40',
  management: 'border-violet-200 bg-violet-50/30',
}

export function Landing() {
  const { db, users } = useApp()
  const { toast } = useToast()
  const [mobileNav, setMobileNav] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const stageRef = useRef(null)
  const stageInnerRef = useRef(null)

  useEffect(() => {
    let frame = 0

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const y = window.scrollY
        setScrolled(y > 16)
        const scrollable = document.documentElement.scrollHeight - window.innerHeight
        setProgress(scrollable > 0 ? Math.min(100, (y / scrollable) * 100) : 0)
      })
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const handleStageMove = (event) => {
    const node = stageRef.current
    const inner = stageInnerRef.current
    if (!node || !inner) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rect = node.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    const rotateX = (0.5 - py) * 9
    const rotateY = (px - 0.5) * 13

    inner.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
    node.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    node.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
  }

  const handleStageLeave = () => {
    if (stageInnerRef.current) {
      stageInnerRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)'
    }
  }

  const copyCredentials = async (account) => {
    const text = `${account.email} / ${account.password}`
    try {
      await navigator.clipboard.writeText(text)
      toast({ title: 'Credentials copied', description: text })
    } catch {
      toast({
        title: 'Copy unavailable',
        description: `Email: ${account.email} · Password: ${account.password}`,
        tone: 'info',
      })
    }
  }

  const stats = [
    { icon: Building2, value: db.departments.length, label: 'management departments' },
    { icon: Users, value: users.length, label: 'seeded campus accounts' },
    { icon: ClipboardCheck, value: db.submissions.length, label: 'submissions in the demo' },
    { icon: Star, value: '4.7/5', label: 'average resolution rating' },
  ]

  return (
    <div className="min-h-screen bg-white">
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
          scrolled
            ? 'border-b border-slate-200/70 bg-white/85 shadow-[0_8px_30px_-20px_rgba(15,23,42,0.35)] backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="absolute inset-x-0 top-0 h-[2px] bg-transparent">
          <div
            className="h-full bg-gradient-to-r from-brand-400 via-sky-300 to-emerald-300 transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
          <Logo variant={scrolled ? 'light' : 'dark'} />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Landing navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-full px-3.5 py-2 text-[12.5px] font-semibold transition',
                  scrolled
                    ? 'text-ink-500 hover:bg-slate-100 hover:text-ink-900'
                    : 'text-white/65 hover:bg-white/10 hover:text-white',
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="ml-auto hidden items-center gap-2 sm:flex">
            <Link
              to="/login"
              className={cn(
                'rounded-full px-3.5 py-2 text-[12.5px] font-semibold transition',
                scrolled
                  ? 'text-ink-600 hover:bg-slate-100 hover:text-ink-900'
                  : 'text-white/70 hover:bg-white/10 hover:text-white',
              )}
            >
              User sign in
            </Link>
            <Link
              to="/management/login"
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[12.5px] font-semibold transition',
                scrolled
                  ? 'bg-ink-900 text-white hover:bg-ink-800'
                  : 'bg-white text-ink-900 hover:bg-brand-50',
              )}
            >
              Management
              <ArrowUpRight size={13} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileNav((value) => !value)}
            className={cn(
              'ml-auto rounded-full p-2 transition focus-ring sm:hidden',
              scrolled ? 'text-ink-600 hover:bg-slate-100' : 'text-white/80 hover:bg-white/10',
            )}
            aria-label="Toggle menu"
            aria-expanded={mobileNav}
          >
            {mobileNav ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileNav ? (
          <div
            className={cn(
              'border-t px-4 py-3 backdrop-blur-xl sm:hidden',
              scrolled ? 'border-slate-100 bg-white' : 'border-white/10 bg-ink-950/95',
            )}
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileNav(false)}
                className={cn(
                  'block rounded-lg px-3 py-2 text-sm font-semibold transition',
                  scrolled
                    ? 'text-ink-600 hover:bg-slate-50'
                    : 'text-white/70 hover:bg-white/5 hover:text-white',
                )}
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={() => setMobileNav(false)}
                className={cn(
                  'flex h-10 items-center justify-center rounded-xl border text-[12px] font-semibold transition',
                  scrolled
                    ? 'border-slate-200 text-ink-700 hover:bg-slate-50'
                    : 'border-white/15 text-white/80 hover:bg-white/5',
                )}
              >
                User sign in
              </Link>
              <Link
                to="/management/login"
                onClick={() => setMobileNav(false)}
                className={cn(
                  'flex h-10 items-center justify-center rounded-xl text-[12px] font-semibold transition',
                  scrolled ? 'bg-ink-900 text-white hover:bg-ink-800' : 'bg-white text-ink-900 hover:bg-brand-50',
                )}
              >
                Management
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      <main>
      <section className="relative overflow-hidden bg-ink-950 pb-28 pt-32 text-white sm:pb-32 sm:pt-36 lg:pb-36 lg:pt-40">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-40 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-brand-600/30 blur-[130px]" />
          <div className="absolute right-[-12%] top-1/4 h-[440px] w-[440px] rounded-full bg-violet-500/20 blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-8%] h-[400px] w-[400px] rounded-full bg-emerald-400/10 blur-[120px]" />
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.8) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              maskImage: 'radial-gradient(ellipse at top, black, transparent 72%)',
              WebkitMaskImage: 'radial-gradient(ellipse at top, black, transparent 72%)',
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.08),transparent_55%)]" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 sm:px-6 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:px-8">
          <div>
            <Reveal y={18} rotate={4}>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold text-brand-100 backdrop-blur">
                <Sparkles size={12} />
                Smart campus operations, simplified
              </span>
            </Reveal>

            <Reveal delay={80} y={26} rotate={8}>
              <h1 className="mt-6 max-w-xl text-balance text-[42px] font-extrabold leading-[1.02] tracking-[-0.05em] text-white sm:text-[56px] lg:text-[64px]">
                Campus issues,
                <br />
                <span className="bg-gradient-to-r from-brand-300 via-sky-200 to-emerald-200 bg-clip-text text-transparent">
                  finally handled
                </span>
                <br />
                end to end.
              </h1>
            </Reveal>

            <Reveal delay={160} y={24} rotate={6}>
              <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/70">
                CampusFix brings students, staff and management into one shared workflow — from the
                first report to the final resolution, with every update in plain sight.
              </p>
            </Reveal>

            <Reveal delay={240} y={22} rotate={5}>
              <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  to="/login"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-500 px-6 text-sm font-semibold text-white shadow-[0_18px_44px_-14px_rgba(51,130,251,0.85)] transition hover:-translate-y-0.5 hover:bg-brand-400"
                >
                  Report an issue
                  <ArrowRight size={16} />
                </Link>
                <Link
                  to="/management/login"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Management console
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={320} y={18} rotate={4}>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-[11.5px] font-medium text-white/65">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  No forms lost in email
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  One shared source of truth
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  {db.submissions.length} live demo submissions
                </span>
              </div>
            </Reveal>
          </div>

          <div
            ref={stageRef}
            onPointerMove={handleStageMove}
            onPointerLeave={handleStageLeave}
            className="relative mx-auto w-full max-w-[540px] [perspective:1600px] lg:mx-0"
          >
            <div
              className="pointer-events-none absolute -inset-10 rounded-[3rem] opacity-80 blur-3xl"
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(440px circle at var(--mx, 50%) var(--my, 40%), rgba(89,163,255,0.35), rgba(139,92,246,0.16) 45%, transparent 72%)',
              }}
            />
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[580px] w-[580px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]"
              aria-hidden="true"
            />

            <div
              ref={stageInnerRef}
              className="relative transition-transform duration-500 ease-out [transform-style:preserve-3d]"
            >
              <div className="relative overflow-hidden rounded-[24px] border border-white/15 bg-white shadow-[0_50px_140px_-36px_rgba(0,0,0,0.8)] [transform:translateZ(20px)]">
                <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/90 px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                  <span className="ml-2 flex-1 truncate rounded-md bg-white px-2.5 py-1 font-mono text-[9px] text-ink-500 ring-1 ring-slate-200">
                    campusfix.edu/app/submissions/CF-2026-1042
                  </span>
                  <span className="hidden rounded-md bg-brand-50 px-2 py-1 text-[8.5px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70 sm:inline">
                    Live
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                        <Lightbulb size={16} />
                      </span>
                      <div>
                        <p className="font-mono text-[9px] font-semibold uppercase tracking-wide text-ink-500">
                          CF-2026-1042
                        </p>
                        <p className="text-[11.5px] font-bold text-ink-800">Facilities & Maintenance</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[9px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
                      In progress
                    </span>
                  </div>

                  <p className="mt-4 text-[17px] font-bold leading-snug tracking-[-0.02em] text-ink-900">
                    Wi-Fi drops repeatedly in Block C computer lab
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-ink-500">
                    Reported by Ananya Iyer · 2 days ago · High priority
                  </p>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[9.5px] font-semibold">
                      <span className="text-ink-500">Resolution progress</span>
                      <span className="text-brand-700">65%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full w-[65%] rounded-full bg-gradient-to-r from-brand-600 to-sky-400" />
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                    <div className="flex items-center justify-between">
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-500">
                        Activity
                      </p>
                      <span className="text-[9px] font-semibold text-emerald-700">On track</span>
                    </div>
                    <div className="mt-3 space-y-3">
                      {[
                        ['Submission received', 'Routed to IT & Network', true],
                        ['Accepted by IT team', 'Assigned to Sanjay Kulkarni', true],
                        ['Replacement access point ordered', 'Temporary wired fallback active', false],
                      ].map(([title, meta, done]) => (
                        <div key={title} className="flex items-start gap-2.5">
                          <span
                            className={cn(
                              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ring-1 ring-inset',
                              done
                                ? 'bg-brand-600 text-white ring-brand-600'
                                : 'bg-white text-slate-400 ring-slate-200',
                            )}
                          >
                            {done ? <Check size={10} strokeWidth={3} /> : <Clock size={10} />}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[10.5px] font-semibold leading-tight text-ink-700">{title}</p>
                            <p className="text-[9.5px] text-ink-500">{meta}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-100 p-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-[9px] font-bold text-violet-700">
                      SK
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold text-ink-700">Sanjay Kulkarni</p>
                      <p className="text-[9px] text-ink-500">IT Services Manager · assigned</p>
                    </div>
                    <MessageSquare size={13} className="text-ink-300" />
                  </div>
                </div>
              </div>

              <div className="absolute -right-4 top-14 hidden [transform:translateZ(95px)] sm:block">
                <div className="animate-float rounded-2xl border border-white/20 bg-white/95 p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)] backdrop-blur">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                      <Bell size={14} />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold text-ink-800">2 new updates</p>
                      <p className="text-[9px] text-ink-500">Just now</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -left-5 bottom-16 hidden [transform:translateZ(75px)] sm:block">
                <div className="animate-float-slow rounded-2xl border border-white/20 bg-white/95 p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)] backdrop-blur">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                      <CheckCircle2 size={14} />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold text-ink-800">Resolution confirmed</p>
                      <p className="text-[9px] text-ink-500">Rated 5.0 by the submitter</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -left-6 top-8 hidden [transform:translateZ(130px)] lg:block">
                <div className="animate-float-slow rounded-full border border-white/15 bg-ink-900/70 px-3 py-1.5 text-[10px] font-semibold text-white/80 shadow-lg backdrop-blur">
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live demo data
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal className="-mt-12 sm:-mt-14" y={20} rotate={5}>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-[0_30px_70px_-40px_rgba(15,23,42,0.35)] sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center gap-3 bg-white px-5 py-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <stat.icon size={18} />
                  </span>
                  <div>
                    <p className="text-[20px] font-extrabold leading-none tracking-tight text-ink-950">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[10.5px] font-medium text-ink-500">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section id="intents" className="scroll-mt-24 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-ink-500">Built around intent</p>
            <h2 className="mt-3 text-balance text-[30px] font-extrabold tracking-[-0.035em] text-ink-950 sm:text-[42px]">
              Not one generic form. Three clear paths.
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-ink-500">
              Complaints, feedback and suggestions each get their own fields, vocabulary and lifecycle
              — so nothing important gets flattened into a single inbox.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {intents.map((intent, index) => (
              <Reveal key={intent.title} delay={index * 90} className="h-full">
                <Tilt className="h-full rounded-3xl" glareColor={intent.glare}>
                  <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition-shadow duration-300 hover:shadow-pop">
                    <div className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r', intent.line)} />
                    <div className="flex items-center justify-between">
                      <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl', intent.iconBg)}>
                        <intent.icon size={22} />
                      </span>
                      <span className="font-mono text-[10px] font-bold text-slate-500" aria-hidden="true">
                        0{index + 1}
                      </span>
                    </div>
                    <p className={cn('mt-5 text-[11px] font-bold uppercase tracking-[0.14em]', intent.accent)}>
                      {intent.kicker}
                    </p>
                    <h3 className="mt-2 text-[20px] font-bold tracking-[-0.02em] text-ink-950">
                      {intent.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-ink-500">{intent.description}</p>
                    <ul className="mt-5 space-y-2.5">
                      {intent.points.map((point) => (
                        <li key={point} className="flex items-start gap-2 text-[12.5px] text-ink-600">
                          <CheckCircle2 size={14} className={cn('mt-0.5 shrink-0', intent.accent)} />
                          {point}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-6">
                      <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
                        <ArrowRight size={13} className="text-ink-500" />
                        <p className="text-[11px] font-semibold text-ink-500">{intent.flow}</p>
                      </div>
                    </div>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="portals" className="scroll-mt-24 border-y border-slate-200/70 bg-slate-50/70 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-ink-500">Two portals, one workflow</p>
            <h2 className="mt-3 text-balance text-[30px] font-extrabold tracking-[-0.035em] text-ink-950 sm:text-[42px]">
              Built for both sides of the conversation.
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-ink-500">
              The experience changes for each role, but the data never splits. Every action in
              management is reflected instantly in the user portal.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {portalCards.map((portal, index) => (
              <Reveal key={portal.title} delay={index * 100} className="h-full">
                <Tilt
                  className="h-full rounded-[28px]"
                  glareColor={
                    portal.tone === 'dark' ? 'rgba(255,255,255,0.18)' : 'rgba(29,100,240,0.10)'
                  }
                >
                  <div
                    className={cn(
                      'relative flex h-full flex-col overflow-hidden rounded-[28px] border p-6 sm:p-8',
                      portal.tone === 'dark'
                        ? 'border-ink-800 bg-ink-950 text-white shadow-pop'
                        : 'border-slate-200 bg-white text-ink-900 shadow-card',
                    )}
                  >
                    <div
                      className={cn(
                        'pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full blur-3xl',
                        portal.tone === 'dark' ? 'bg-brand-500/20' : 'bg-brand-100/70',
                      )}
                      aria-hidden="true"
                    />
                    {portal.tone === 'dark' ? (
                      <div className="pointer-events-none absolute inset-0 dot-pattern opacity-10" aria-hidden="true" />
                    ) : null}

                    <div className="relative flex items-start justify-between gap-4">
                      <span
                        className={cn(
                          'flex h-12 w-12 items-center justify-center rounded-2xl',
                          portal.tone === 'dark'
                            ? 'bg-white/10 text-brand-200 ring-1 ring-inset ring-white/15'
                            : 'bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100',
                        )}
                      >
                        <portal.icon size={22} />
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[10px] font-bold',
                          portal.tone === 'dark' ? 'bg-white/10 text-white/60' : 'bg-slate-100 text-ink-600',
                        )}
                      >
                        {portal.subtitle}
                      </span>
                    </div>

                    <h3 className="relative mt-5 text-[24px] font-bold tracking-[-0.025em]">{portal.title}</h3>
                    <p
                      className={cn(
                        'relative mt-2 max-w-md text-[13px] leading-relaxed',
                        portal.tone === 'dark' ? 'text-white/70' : 'text-ink-500',
                      )}
                    >
                      {portal.description}
                    </p>

                    <div
                      className={cn(
                        'relative mt-6 space-y-2 rounded-2xl border p-3',
                        portal.tone === 'dark'
                          ? 'border-white/10 bg-white/[0.04]'
                          : 'border-slate-100 bg-slate-50/70',
                      )}
                    >
                      {portal.preview.map((row) => (
                        <div
                          key={row.ref}
                          className={cn(
                            'flex items-center gap-3 rounded-xl border px-3 py-2.5',
                            portal.tone === 'dark'
                              ? 'border-white/10 bg-ink-900/60'
                              : 'border-slate-100 bg-white',
                          )}
                        >
                          <span
                            className={cn(
                              'font-mono text-[9px] font-semibold',
                              portal.tone === 'dark' ? 'text-white/60' : 'text-ink-500',
                            )}
                          >
                            {row.ref}
                          </span>
                          <p
                            className={cn(
                              'min-w-0 flex-1 truncate text-[11.5px] font-semibold',
                              portal.tone === 'dark' ? 'text-white/75' : 'text-ink-700',
                            )}
                          >
                            {row.title}
                          </p>
                          <span
                            className={cn(
                              'shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ring-1 ring-inset',
                              row.tone,
                            )}
                          >
                            {row.status}
                          </span>
                        </div>
                      ))}
                    </div>

                    <ul className="relative mt-6 grid gap-2.5 sm:grid-cols-2">
                      {portal.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-[12px] leading-relaxed">
                          <CheckCircle2
                            size={14}
                            className={cn(
                              'mt-0.5 shrink-0',
                              portal.tone === 'dark' ? 'text-brand-300' : 'text-brand-600',
                            )}
                          />
                          <span className={portal.tone === 'dark' ? 'text-white/65' : 'text-ink-600'}>
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="relative mt-auto pt-7">
                      <Link
                        to={portal.to}
                        className={cn(
                          'inline-flex h-10 items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold transition hover:-translate-y-0.5',
                          portal.tone === 'dark'
                            ? 'bg-white text-ink-900 hover:bg-brand-50'
                            : 'bg-brand-600 text-white hover:bg-brand-700',
                        )}
                      >
                        {portal.cta}
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="workflow" className="scroll-mt-24 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-ink-500">The complete loop</p>
            <h2 className="mt-3 text-balance text-[30px] font-extrabold tracking-[-0.035em] text-ink-950 sm:text-[42px]">
              From report to resolution, without the chase.
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-ink-500">
              A transparent workflow that keeps everyone accountable and the submitter informed.
            </p>
          </Reveal>

          <Reveal delay={100} className="mt-12">
            <div className="grid gap-px overflow-hidden rounded-[28px] border border-slate-200 bg-slate-100 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <div key={step.title} className="group relative bg-white p-6 sm:p-7">
                  <span
                    className="pointer-events-none absolute right-4 top-3 font-display text-[46px] font-black leading-none text-slate-100 transition-colors duration-300 group-hover:text-brand-50"
                    aria-hidden="true"
                  >
                    0{index + 1}
                  </span>
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100 transition-transform duration-300 group-hover:-translate-y-1">
                    <step.icon size={19} />
                  </span>
                  <h3 className="relative mt-5 text-[15px] font-bold text-ink-900">{step.title}</h3>
                  <p className="relative mt-1.5 text-[12px] leading-relaxed text-ink-500">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={160} className="mt-8">
            <div className="relative flex flex-col items-start justify-between gap-4 overflow-hidden rounded-[24px] bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 px-6 py-6 text-white sm:flex-row sm:items-center sm:px-8">
              <div className="pointer-events-none absolute inset-0 dot-pattern opacity-10" aria-hidden="true" />
              <div className="relative flex items-start gap-3">
                <ShieldCheck size={20} className="mt-0.5 shrink-0 text-brand-200" />
                <div>
                  <p className="text-[13px] font-bold">
                    Every submission has a reference, owner and timeline.
                  </p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-brand-50">
                    Nothing gets lost in an inbox. Both portals read and write the same prototype data.
                  </p>
                </div>
              </div>
              <Link
                to="/login"
                className="relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-[12px] font-semibold text-brand-700 transition hover:-translate-y-0.5 hover:bg-brand-50"
              >
                Try the workflow
                <ArrowRight size={13} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="accounts" className="scroll-mt-24 border-t border-slate-200/70 bg-slate-50/70 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow text-ink-500">Ready to explore</p>
              <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.035em] text-ink-950 sm:text-[38px]">
                Pick a demo account.
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-500">
                Each account has realistic data and a different level of access. Sign in to see both
                sides of the same workflow.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10.5px] font-semibold text-ink-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Demo only · data stays in your browser
            </span>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {accountOrder.map((key, index) => {
              const account = DEMO_ACCOUNTS[key]
              const isManagement = key === 'admin' || key === 'management'
              return (
                <Reveal key={key} delay={index * 70} className="h-full">
                  <Tilt
                    className={cn('h-full rounded-2xl', accountTones[key])}
                    glareColor="rgba(255,255,255,0.32)"
                  >
                    <div className={cn('flex h-full flex-col rounded-2xl border p-4 shadow-card transition-shadow hover:shadow-soft', accountTones[key])}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">
                          {account.label}
                        </span>
                        <span
                          className={cn(
                            'flex h-7 w-7 items-center justify-center rounded-lg',
                            isManagement ? 'bg-white text-brand-600' : 'bg-slate-50 text-ink-500',
                          )}
                        >
                          {isManagement ? <ShieldCheck size={14} /> : <GraduationCap size={14} />}
                        </span>
                      </div>
                      <p className="mt-3 text-[13px] font-bold text-ink-900">{account.name}</p>
                      <p className="text-[10.5px] text-ink-500">{account.detail}</p>
                      <div className="mt-3 space-y-1 rounded-lg border border-slate-200/70 bg-white/80 p-2.5">
                        <p className="truncate font-mono text-[9.5px] text-ink-500">{account.email}</p>
                        <p className="font-mono text-[9.5px] text-ink-500">{account.password}</p>
                      </div>
                      <div className="mt-auto flex items-center gap-1.5 pt-3">
                        <Link
                          to={`${isManagement ? '/management/login' : '/login'}?demo=${key}`}
                          className="flex h-8 flex-1 items-center justify-center rounded-lg bg-ink-900 text-[10.5px] font-semibold text-white transition hover:bg-ink-800"
                        >
                          Sign in
                        </Link>
                        <button
                          type="button"
                          onClick={() => copyCredentials(account)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-ink-500 transition hover:text-ink-700 focus-ring"
                          aria-label={`Copy ${account.label} credentials`}
                          title="Copy credentials"
                        >
                          <Copy size={12} />
                        </button>
                      </div>
                    </div>
                  </Tilt>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal y={30} rotate={8}>
            <div className="relative overflow-hidden rounded-[32px] bg-ink-950 px-6 py-14 text-center text-white sm:px-12 sm:py-16">
              <div
                className="pointer-events-none absolute -top-24 left-1/2 h-[360px] w-[620px] -translate-x-1/2 rounded-full bg-brand-500/25 blur-[110px]"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute bottom-[-30%] right-[-10%] h-[300px] w-[300px] rounded-full bg-violet-500/15 blur-[100px]"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                aria-hidden="true"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)',
                  backgroundSize: '44px 44px',
                  maskImage: 'radial-gradient(ellipse at center, black, transparent 70%)',
                  WebkitMaskImage: 'radial-gradient(ellipse at center, black, transparent 70%)',
                }}
              />
              <div className="relative">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">
                  Start in under a minute
                </p>
                <h2 className="mx-auto mt-4 max-w-2xl text-balance text-[32px] font-extrabold tracking-[-0.04em] sm:text-[44px]">
                  Ready to close the loop on campus?
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-[14px] leading-relaxed text-white/70">
                  Sign in with a demo account, submit a case and watch it move through the same
                  workflow management uses every day.
                </p>
                <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
                  <Link
                    to="/login"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-ink-900 transition hover:-translate-y-0.5 hover:bg-brand-50"
                  >
                    Report an issue
                    <ArrowRight size={16} />
                  </Link>
                  <Link
                    to="/management/login"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/10"
                  >
                    Management console
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
                <p className="mt-5 text-[11px] text-white/60">
                  Prototype only · no real credentials are sent anywhere
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      </main>

      <footer className="border-t border-slate-200/70 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <Logo />
            <p className="mt-2 text-[11px] text-ink-500">
              A smart campus issue reporting & communication prototype.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[11.5px] font-medium text-ink-500">
            <a href="#intents" className="transition hover:text-ink-900">
              Product
            </a>
            <a href="#portals" className="transition hover:text-ink-900">
              Portals
            </a>
            <a href="#workflow" className="transition hover:text-ink-900">
              Workflow
            </a>
            <Link to="/login" className="transition hover:text-ink-900">
              User sign in
            </Link>
            <Link to="/management/login" className="transition hover:text-ink-900">
              Management sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
