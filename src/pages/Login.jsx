import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { AuthShell } from '../components/auth/AuthShell'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Field'
import { useApp } from '../context/AppContext'
import { DEMO_ACCOUNTS, MANAGEMENT_ROLES, USER_ROLES } from '../lib/constants'
import { cn } from '../lib/utils'

function DemoAccounts({ keys, onFill, activeEmail }) {
  return (
    <div className="space-y-2">
      {keys.map((key) => {
        const account = DEMO_ACCOUNTS[key]
        const active = activeEmail?.toLowerCase() === account.email.toLowerCase()
        return (
          <button
            key={key}
            type="button"
            onClick={() => onFill(key)}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl border bg-white p-3 text-left transition focus-ring',
              active
                ? 'border-brand-300 ring-2 ring-brand-500/10'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60',
            )}
          >
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold',
                key === 'admin' || key === 'management'
                  ? 'bg-brand-50 text-brand-700'
                  : 'bg-slate-100 text-ink-600',
              )}
            >
              {account.name
                .replace(/^Dr\.\s+/, '')
                .split(' ')
                .map((part) => part[0])
                .slice(0, 2)
                .join('')}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-[11.5px] font-bold text-ink-800">{account.name}</span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-ink-500">
                  {account.label}
                </span>
              </span>
              <span className="mt-0.5 block truncate font-mono text-[9.5px] text-ink-400">
                {account.email} · {account.password}
              </span>
            </span>
            {active ? (
              <CheckCircle2 size={15} className="shrink-0 text-brand-600" />
            ) : (
              <span className="shrink-0 text-[9.5px] font-semibold text-brand-600">Use</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

function LoginForm({ portal }) {
  const { login, currentUser, colleges } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const demoKeys = portal === 'management' ? ['admin', 'management'] : ['student', 'staff']
  const activeColleges = colleges.filter((college) => college.active)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [collegeId, setCollegeId] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [wrongPortal, setWrongPortal] = useState('')
  const [loading, setLoading] = useState(false)

  const fillAccount = (key) => {
    const account = DEMO_ACCOUNTS[key]
    setEmail(account.email)
    setPassword(account.password)
    setCollegeId(account.collegeId || '')
    setError('')
    setWrongPortal('')
  }

  useEffect(() => {
    const demo = searchParams.get('demo')
    if (demo && DEMO_ACCOUNTS[demo]) {
      const account = DEMO_ACCOUNTS[demo]
      const belongs = portal === 'management' ? MANAGEMENT_ROLES : USER_ROLES
      const isManagementAccount = ['admin', 'management'].includes(demo)
      if ((portal === 'management') === isManagementAccount) {
        setEmail(account.email)
        setPassword(account.password)
        setCollegeId(account.collegeId || '')
      } else if (belongs) {
        setError(`The ${account.label.toLowerCase()} account signs in through the ${
          isManagementAccount ? 'management' : 'user'
        } portal.`)
      }
    }
  }, [searchParams, portal])

  useEffect(() => {
    if (!currentUser) return
    // Only bounce a session that belongs to this portal. A student who is
    // already signed in must still be able to open the management sign-in
    // (and vice versa) instead of being redirected to their own portal.
    const portalRoles = portal === 'management' ? MANAGEMENT_ROLES : USER_ROLES
    if (!portalRoles.includes(currentUser.role)) return
    const target =
      location.state?.from?.pathname ||
      (MANAGEMENT_ROLES.includes(currentUser.role) ? '/admin' : '/app')
    navigate(target, { replace: true })
  }, [currentUser, navigate, location.state, portal])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setWrongPortal('')
    if (!collegeId) {
      setError('Select your college before signing in.')
      return
    }
    if (!email.trim() || !password) {
      setError('Enter both your email and password to continue.')
      return
    }
    setLoading(true)
    const result = await login(email, password, portal, collegeId)
    setLoading(false)
    if (!result.ok) {
      setError(result.error)
      setWrongPortal(result.wrongPortal || '')
      return
    }
    navigate(MANAGEMENT_ROLES.includes(result.user.role) ? '/admin' : '/app', { replace: true })
  }

  return (
    <AuthShell
      portal={portal}
      title={portal === 'management' ? 'Sign in to management' : 'Welcome back'}
      subtitle={
        portal === 'management'
          ? 'Access the campus operations inbox, analytics and team tools.'
          : 'Sign in to submit a report or follow the progress of your submissions.'
      }
      footer={
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold text-ink-700">Sample accounts</p>
              <p className="mt-0.5 text-[10px] text-ink-400">
                Choose an account to fill the form instantly.
              </p>
            </div>
            <span className="rounded-full bg-white px-2 py-1 text-[9px] font-bold text-ink-400 ring-1 ring-slate-200">
              Demo
            </span>
          </div>
          <div className="mt-3">
            <DemoAccounts keys={demoKeys} onFill={fillAccount} activeEmail={email} />
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Select
          label="College"
          placeholder="Select your college"
          value={collegeId}
          onChange={(event) => {
            setCollegeId(event.target.value)
            setError('')
            setWrongPortal('')
          }}
          options={activeColleges.map((college) => ({
            value: college.id,
            label: `${college.name} (${college.code})`,
          }))}
          hint={
            portal === 'management'
              ? 'Only colleges you are authorised to manage are available.'
              : 'Choose the college your account is registered with.'
          }
          required
        />
        <Input
          label="Email address"
          type="email"
          icon={Mail}
          placeholder={portal === 'management' ? 'name@campusfix.edu' : 'you@campus.edu'}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setError('')
          }}
          autoComplete="email"
          required
        />
        <div>
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              icon={Lock}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setError('')
              }}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-[34px] rounded-md p-1 text-slate-400 transition hover:text-slate-600 focus-ring"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-rose-700">
            {error}
            {wrongPortal ? (
              <Link
                to={wrongPortal === 'management' ? '/management/login' : '/login'}
                className="mt-1.5 flex items-center gap-1 font-bold text-rose-800 underline underline-offset-2"
              >
                Go to the {wrongPortal === 'management' ? 'management' : 'user'} sign-in
                <ArrowRight size={11} />
              </Link>
            ) : null}
          </div>
        ) : null}

        <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight}>
          Sign in to {portal === 'management' ? 'management' : 'your portal'}
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-[10px] text-ink-400">
          <ShieldCheck size={12} className="text-emerald-500" />
          Prototype authentication · no real credentials are sent anywhere
        </p>
      </form>
    </AuthShell>
  )
}

export function Login() {
  return <LoginForm portal="user" />
}

export function ManagementLogin() {
  return <LoginForm portal="management" />
}
