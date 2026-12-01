import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react'
import { Logo } from '../ui/Logo'
import { cn } from '../../lib/utils'

const copy = {
  user: {
    chip: 'User portal',
    title: 'Your campus,\nactually heard.',
    description:
      'Report what is not working, share what is, and follow every step until the issue is resolved.',
    features: [
      'One place for complaints, feedback and ideas',
      'Clear reference IDs and live status tracking',
      'Direct conversation with the responsible team',
    ],
    quote:
      'The attendance issue was fixed in three days. I could see exactly who was working on it the whole time.',
    quoteBy: 'Aarav Sharma · Computer Science',
  },
  management: {
    chip: 'Management portal',
    title: 'Operations,\nin focus.',
    description:
      'A calmer way to triage campus issues, assign the right people and keep every submitter in the loop.',
    features: [
      'Prioritised inbox across all departments',
      'Accept, reject and request information in one place',
      'Resolution analytics your team can act on',
    ],
    quote:
      'We finally have a single queue instead of five inboxes. The status timeline keeps everyone accountable.',
    quoteBy: 'Vikram Rao · Facilities Manager',
  },
}

export function AuthShell({ portal = 'user', title, subtitle, children, footer, className }) {
  const content = copy[portal]
  const switchTo = portal === 'management' ? '/login' : '/management/login'
  const switchLabel = portal === 'management' ? 'User portal' : 'Management portal'

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[0.94fr_1.06fr]">
      <div className="relative hidden overflow-hidden bg-ink-950 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 grid-pattern opacity-[0.18]" />
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-violet-600/15 blur-3xl" />

        <div className="relative p-10 xl:p-12">
          <Logo variant="dark" />
          <div className="mt-14 max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-brand-200">
              <Sparkles size={12} />
              {content.chip}
            </span>
            <h1 className="mt-5 whitespace-pre-line text-[40px] font-extrabold leading-[1.08] tracking-[-0.045em] text-white xl:text-[46px]">
              {content.title}
            </h1>
            <p className="mt-4 text-[13.5px] leading-relaxed text-white/50">{content.description}</p>
            <ul className="mt-7 space-y-3">
              {content.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-[12px] text-white/65">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-brand-300" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative p-10 xl:p-12">
          <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-sm">
            <div className="flex gap-0.5 text-amber-300">
              {[1, 2, 3, 4, 5].map((star) => (
                <span key={star} aria-hidden="true">
                  ★
                </span>
              ))}
            </div>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-white/70">“{content.quote}”</p>
            <p className="mt-3 text-[10.5px] font-semibold text-white/35">{content.quoteBy}</p>
          </div>
          <div className="mt-5 flex items-center justify-between text-[10px] text-white/30">
            <span>© {new Date().getFullYear()} CampusFix</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Prototype · local demo data
            </span>
          </div>
        </div>
      </div>

      <div className={cn('flex min-h-screen flex-col bg-white', className)}>
        <div className="flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link
              to={switchTo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              <ShieldCheck size={13} className="text-brand-600" />
              {switchLabel}
              <ArrowUpRight size={11} className="text-ink-400" />
            </Link>
          </div>
        </div>

        <div className="flex flex-1 items-start justify-center px-5 pb-10 pt-4 sm:px-8 sm:pt-10 lg:px-12 lg:pt-6">
          <div className="w-full max-w-[420px]">
            <div className="mb-7">
              <h2 className="text-[27px] font-extrabold tracking-[-0.035em] text-ink-950">{title}</h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">{subtitle}</p>
            </div>
            {children}
            {footer ? <div className="mt-6">{footer}</div> : null}
          </div>
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-center text-[10px] text-ink-400 sm:px-8 lg:px-12">
          CampusFix demo · your data is stored only in this browser
        </div>
      </div>
    </div>
  )
}
