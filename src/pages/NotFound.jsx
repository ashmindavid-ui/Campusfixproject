import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Logo } from '../components/ui/Logo'
import { useApp } from '../context/AppContext'
import { MANAGEMENT_ROLES } from '../lib/constants'

export function NotFound() {
  const { currentUser } = useApp()
  const home = currentUser
    ? MANAGEMENT_ROLES.includes(currentUser.role)
      ? '/admin'
      : '/app'
    : '/'

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f6f8fb] px-6 text-center">
      <Logo />
      <span className="mt-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-white text-brand-600 shadow-card">
        <Compass size={28} strokeWidth={1.7} />
      </span>
      <p className="mt-6 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink-400">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink-950">
        This page is off campus.
      </h1>
      <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-ink-500">
        The page you are looking for does not exist, or the submission may have been removed.
      </p>
      <Link
        to={home}
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-[12.5px] font-semibold text-white transition hover:bg-brand-700"
      >
        <ArrowLeft size={14} />
        Back to {currentUser ? 'your workspace' : 'home'}
      </Link>
    </div>
  )
}
