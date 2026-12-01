import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  KeyRound,
  Landmark,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { OPEN_STATUSES, ROLE_LABELS } from '../../lib/constants'
import { formatDate } from '../../lib/utils'
import { Avatar } from '../../components/ui/Avatar'
import { RoleBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, PageHeader } from '../../components/ui/Card'
import { Input, Select, Toggle } from '../../components/ui/Field'

export function Profile() {
  const { currentUser, currentCollege, submissions, saveProfile, changePassword } = useApp()
  const mine = useMemo(
    () => submissions.filter((item) => item.submittedById === currentUser?.id),
    [submissions, currentUser],
  )

  const [profile, setProfile] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    title: currentUser?.title || '',
  })
  const [profileErrors, setProfileErrors] = useState({})
  const [preferences, setPreferences] = useState(
    currentUser?.preferences || { emailUpdates: true, inApp: true, digest: 'weekly' },
  )
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' })
  const [passwordError, setPasswordError] = useState('')

  const openCount = mine.filter((item) => OPEN_STATUSES.includes(item.status)).length
  const resolvedCount = mine.filter((item) => ['resolved', 'closed'].includes(item.status)).length
  const initials = currentUser?.name
    .replace(/^Dr\.\s+/, '')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')

  const handleProfileSave = async (event) => {
    event.preventDefault()
    const errors = {}
    if (profile.name.trim().length < 2) errors.name = 'Enter your full name.'
    if (profile.phone && profile.phone.replace(/\D/g, '').length < 8) {
      errors.phone = 'Enter a valid phone number.'
    }
    setProfileErrors(errors)
    if (Object.keys(errors).length) return
    await saveProfile({
      name: profile.name.trim(),
      phone: profile.phone.trim(),
      title: profile.title.trim(),
    })
  }

  const handlePassword = async (event) => {
    event.preventDefault()
    setPasswordError('')
    if (password.next.length < 8) {
      setPasswordError('Your new password must be at least 8 characters.')
      return
    }
    if (password.next !== password.confirm) {
      setPasswordError('The new passwords do not match.')
      return
    }
    const result = await changePassword(password.current, password.next)
    if (!result.ok) {
      setPasswordError(result.error)
      return
    }
    setPassword({ current: '', next: '', confirm: '' })
  }

  const handlePreferences = async (event) => {
    event.preventDefault()
    await saveProfile({ preferences })
  }

  if (!currentUser) return null

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Your account"
        title="My profile"
        description="Manage your personal details, sign-in security and the updates you receive."
      />

      <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="h-20 bg-gradient-to-br from-brand-600 via-brand-700 to-ink-900" />
            <div className="-mt-8 px-5 pb-5 text-center">
              <div className="flex justify-center">
                <Avatar name={currentUser.name} size="xl" ring className="shadow-soft" />
              </div>
              <h2 className="mt-3 text-[16px] font-bold text-ink-900">{currentUser.name}</h2>
              <p className="mt-0.5 text-[11px] text-ink-400">{currentUser.title}</p>
              <div className="mt-2 flex justify-center">
                <RoleBadge role={currentUser.role} />
              </div>
              <div className="mt-4 grid grid-cols-2 divide-x divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/50 py-3">
                <div>
                  <p className="text-[17px] font-bold text-ink-900">{openCount}</p>
                  <p className="text-[9.5px] font-medium text-ink-400">Open</p>
                </div>
                <div>
                  <p className="text-[17px] font-bold text-ink-900">{resolvedCount}</p>
                  <p className="text-[9.5px] font-medium text-ink-400">Resolved</p>
                </div>
              </div>
              <div className="mt-4 space-y-2.5 text-left">
                <InfoLine icon={Mail} label={currentUser.email} />
                <InfoLine
                  icon={Landmark}
                  label={currentCollege?.name || 'College not assigned'}
                />
                <InfoLine icon={Building2} label={currentUser.department} />
                <InfoLine icon={BadgeCheck} label={currentUser.identifier} />
                <InfoLine icon={CalendarDays} label={`Joined ${formatDate(currentUser.joinedAt)}`} />
              </div>
            </div>
          </Card>

          <div className="rounded-2xl border border-brand-200/60 bg-brand-50/60 p-4">
            <div className="flex items-center gap-2 text-brand-700">
              <ShieldCheck size={15} />
              <p className="text-[11px] font-bold">Prototype account</p>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-brand-800/70">
              This is a demo account. Profile and password changes are saved only in this browser.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <UserRound size={16} />
              </span>
              <div>
                <h2 className="text-[14px] font-bold text-ink-900">Personal information</h2>
                <p className="mt-0.5 text-[11.5px] text-ink-400">
                  Your name is visible to management on submissions that are not anonymous.
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full name"
                  value={profile.name}
                  onChange={(event) => {
                    setProfile((prev) => ({ ...prev, name: event.target.value }))
                    setProfileErrors((prev) => ({ ...prev, name: undefined }))
                  }}
                  error={profileErrors.name}
                  required
                />
                <Input
                  label="Campus email"
                  value={currentUser.email}
                  disabled
                  icon={Mail}
                  hint="Contact the administrator to change your email."
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Phone number"
                  value={profile.phone}
                  onChange={(event) => {
                    setProfile((prev) => ({ ...prev, phone: event.target.value }))
                    setProfileErrors((prev) => ({ ...prev, phone: undefined }))
                  }}
                  icon={Phone}
                  error={profileErrors.phone}
                  placeholder="+91 98765 43210"
                />
                <Input
                  label="Role / designation"
                  value={profile.title}
                  onChange={(event) => setProfile((prev) => ({ ...prev, title: event.target.value }))}
                  placeholder="e.g. B.Tech CSE · 3rd year"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="College"
                  value={currentCollege?.name || 'Not assigned'}
                  disabled
                  icon={Landmark}
                />
                <Input label="Department" value={currentUser.department} disabled icon={Building2} />
                <Input label="Campus ID" value={currentUser.identifier} disabled icon={BadgeCheck} />
              </div>
              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() =>
                    setProfile({
                      name: currentUser.name,
                      phone: currentUser.phone || '',
                      title: currentUser.title || '',
                    })
                  }
                >
                  Reset changes
                </Button>
                <Button type="submit" icon={Save}>
                  Save changes
                </Button>
              </div>
            </form>
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <KeyRound size={16} />
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-ink-900">Password & security</h2>
                  <p className="mt-0.5 text-[11.5px] text-ink-400">
                    Choose a strong password you do not use elsewhere.
                  </p>
                </div>
              </div>
              <form onSubmit={handlePassword} className="mt-5 space-y-3.5">
                <Input
                  label="Current password"
                  type="password"
                  value={password.current}
                  onChange={(event) => {
                    setPassword((prev) => ({ ...prev, current: event.target.value }))
                    setPasswordError('')
                  }}
                  autoComplete="current-password"
                  required
                />
                <Input
                  label="New password"
                  type="password"
                  value={password.next}
                  onChange={(event) => {
                    setPassword((prev) => ({ ...prev, next: event.target.value }))
                    setPasswordError('')
                  }}
                  hint="At least 8 characters."
                  autoComplete="new-password"
                  required
                />
                <Input
                  label="Confirm new password"
                  type="password"
                  value={password.confirm}
                  onChange={(event) => {
                    setPassword((prev) => ({ ...prev, confirm: event.target.value }))
                    setPasswordError('')
                  }}
                  autoComplete="new-password"
                  required
                />
                {passwordError ? (
                  <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
                    {passwordError}
                  </p>
                ) : null}
                <Button type="submit" variant="secondary" className="w-full" icon={KeyRound}>
                  Update password
                </Button>
              </form>
            </Card>

            <Card className="p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Bell size={16} />
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-ink-900">Notification preferences</h2>
                  <p className="mt-0.5 text-[11.5px] text-ink-400">
                    Choose how the campus team keeps you informed.
                  </p>
                </div>
              </div>
              <form onSubmit={handlePreferences} className="mt-5 space-y-4">
                <Toggle
                  label="In-app notifications"
                  description="Status changes and messages appear in your notification centre."
                  checked={preferences.inApp}
                  onChange={(value) => setPreferences((prev) => ({ ...prev, inApp: value }))}
                />
                <div className="border-t border-slate-100 pt-4">
                  <Toggle
                    label="Email updates"
                    description="Receive a copy of important updates at your campus email."
                    checked={preferences.emailUpdates}
                    onChange={(value) => setPreferences((prev) => ({ ...prev, emailUpdates: value }))}
                  />
                </div>
                <div className="border-t border-slate-100 pt-4">
                  <Select
                    label="Summary frequency"
                    value={preferences.digest}
                    onChange={(event) =>
                      setPreferences((prev) => ({ ...prev, digest: event.target.value }))
                    }
                    options={[
                      { value: 'daily', label: 'Daily summary' },
                      { value: 'weekly', label: 'Weekly summary' },
                      { value: 'never', label: 'No summary' },
                    ]}
                  />
                </div>
                <Button type="submit" variant="secondary" className="w-full" icon={Save}>
                  Save preferences
                </Button>
              </form>
            </Card>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[10.5px] text-ink-400">
            <CheckCircle2 size={13} className="shrink-0 text-emerald-500" />
            Signed in as {ROLE_LABELS[currentUser.role]} · {currentUser.email}
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoLine({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-2 text-[10.5px] text-ink-500">
      <Icon size={12} className="shrink-0 text-ink-400" />
      <span className="truncate">{label}</span>
    </div>
  )
}
