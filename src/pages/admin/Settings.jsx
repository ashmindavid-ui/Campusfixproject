import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  KeyRound,
  Mail,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { ROLE_LABELS } from '../../lib/constants'
import { formatDate } from '../../lib/utils'
import { Avatar } from '../../components/ui/Avatar'
import { RoleBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, PageHeader } from '../../components/ui/Card'
import { Input, Select, Toggle } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'

export function SettingsPage() {
  const {
    currentUser,
    db,
    saveProfile,
    changePassword,
    updateSettings,
    resetDemoData,
  } = useApp()
  const isAdmin = currentUser?.role === 'admin'

  const [workspace, setWorkspace] = useState({ ...db.settings })
  const [workspaceErrors, setWorkspaceErrors] = useState({})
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
  const [resetOpen, setResetOpen] = useState(false)

  useEffect(() => {
    setWorkspace({ ...db.settings })
  }, [db.settings])

  useEffect(() => {
    setProfile({
      name: currentUser?.name || '',
      phone: currentUser?.phone || '',
      title: currentUser?.title || '',
    })
    setPreferences(
      currentUser?.preferences || { emailUpdates: true, inApp: true, digest: 'weekly' },
    )
  }, [currentUser])

  if (!currentUser) return null

  const handleWorkspaceSave = (event) => {
    event.preventDefault()
    const errors = {}
    if (workspace.campusName.trim().length < 2) errors.campusName = 'Enter the campus name.'
    if (!workspace.academicYear.trim()) errors.academicYear = 'Enter the academic year.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workspace.supportEmail.trim())) {
      errors.supportEmail = 'Enter a valid support email.'
    }
    const days = Number(workspace.autoCloseDays)
    if (!Number.isFinite(days) || days < 1 || days > 30) {
      errors.autoCloseDays = 'Enter a number between 1 and 30.'
    }
    setWorkspaceErrors(errors)
    if (Object.keys(errors).length) return
    updateSettings({
      campusName: workspace.campusName.trim(),
      academicYear: workspace.academicYear.trim(),
      supportEmail: workspace.supportEmail.trim(),
      autoCloseDays: days,
    })
  }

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

  const handlePreferences = async (event) => {
    event.preventDefault()
    await saveProfile({ preferences })
  }

  const handlePassword = (event) => {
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
    const result = changePassword(password.current, password.next)
    if (!result.ok) {
      setPasswordError(result.error)
      return
    }
    setPassword({ current: '', next: '', confirm: '' })
  }

  const handleReset = () => {
    resetDemoData()
    setResetOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Manage your account, notification preferences and — for administrators — the campus workspace configuration."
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
              <div className="mt-4 space-y-2.5 text-left">
                <InfoLine icon={Mail} label={currentUser.email} />
                <InfoLine icon={Building2} label={currentUser.department} />
                <InfoLine icon={UserRound} label={currentUser.identifier} />
                <InfoLine icon={CalendarDays} label={`Joined ${formatDate(currentUser.joinedAt)}`} />
              </div>
            </div>
          </Card>

          <div className="rounded-2xl border border-brand-200/60 bg-brand-50/60 p-4">
            <div className="flex items-center gap-2 text-brand-700">
              <ShieldCheck size={15} />
              <p className="text-[11px] font-bold">
                {isAdmin ? 'Administrator access' : 'Management access'}
              </p>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-brand-800/70">
              {isAdmin
                ? 'You can manage people, departments, management accounts and the campus workspace.'
                : 'You can review and resolve submissions. Workspace and account settings are managed by administrators.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-[10.5px] leading-relaxed text-ink-400">
            <span className="flex items-center gap-1.5 font-semibold text-ink-600">
              <CheckCircle2 size={12} className="text-emerald-500" />
              Demo workspace
            </span>
            <p className="mt-1">
              Everything is stored in this browser only. No real emails, APIs or databases are used.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {isAdmin ? (
            <Card className="p-5 sm:p-6">
              <SectionIcon
                icon={Settings2}
                tone="bg-brand-50 text-brand-600"
                title="Workspace settings"
                description="These values appear across both portals and in exported reports."
              />
              <form onSubmit={handleWorkspaceSave} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Campus name"
                    value={workspace.campusName}
                    onChange={(event) => {
                      setWorkspace((prev) => ({ ...prev, campusName: event.target.value }))
                      setWorkspaceErrors((prev) => ({ ...prev, campusName: undefined }))
                    }}
                    error={workspaceErrors.campusName}
                    icon={Building2}
                    required
                  />
                  <Input
                    label="Academic year"
                    value={workspace.academicYear}
                    onChange={(event) => {
                      setWorkspace((prev) => ({ ...prev, academicYear: event.target.value }))
                      setWorkspaceErrors((prev) => ({ ...prev, academicYear: undefined }))
                    }}
                    error={workspaceErrors.academicYear}
                    icon={CalendarDays}
                    placeholder="2026–27"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Support email"
                    type="email"
                    value={workspace.supportEmail}
                    onChange={(event) => {
                      setWorkspace((prev) => ({ ...prev, supportEmail: event.target.value }))
                      setWorkspaceErrors((prev) => ({ ...prev, supportEmail: undefined }))
                    }}
                    error={workspaceErrors.supportEmail}
                    icon={Mail}
                    required
                  />
                  <Input
                    label="Auto-close resolved cases"
                    type="number"
                    min={1}
                    max={30}
                    value={workspace.autoCloseDays}
                    onChange={(event) => {
                      setWorkspace((prev) => ({ ...prev, autoCloseDays: event.target.value }))
                      setWorkspaceErrors((prev) => ({ ...prev, autoCloseDays: undefined }))
                    }}
                    error={workspaceErrors.autoCloseDays}
                    hint="Days after resolution before a case closes automatically."
                    required
                  />
                </div>
                <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => {
                      setWorkspace({ ...db.settings })
                      setWorkspaceErrors({})
                    }}
                  >
                    Reset changes
                  </Button>
                  <Button type="submit" icon={Save}>
                    Save workspace
                  </Button>
                </div>
              </form>
            </Card>
          ) : (
            <Card className="p-5 sm:p-6">
              <SectionIcon
                icon={Building2}
                tone="bg-slate-100 text-slate-500"
                title="Workspace overview"
                description="Campus-wide configuration is managed by administrators."
              />
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <ReadOnly label="Campus name" value={db.settings.campusName} />
                <ReadOnly label="Academic year" value={db.settings.academicYear} />
                <ReadOnly label="Support email" value={db.settings.supportEmail} />
                <ReadOnly
                  label="Auto-close resolved cases"
                  value={`${db.settings.autoCloseDays} days`}
                />
              </div>
            </Card>
          )}

          <Card className="p-5 sm:p-6">
            <SectionIcon
              icon={UserRound}
              tone="bg-brand-50 text-brand-600"
              title="Personal information"
              description="Your name and role are shown to the campus team on non-anonymous submissions."
            />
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
                  hint="Contact an administrator to change your email."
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
                  error={profileErrors.phone}
                  placeholder="+91 98765 43210"
                />
                <Input
                  label="Role / designation"
                  value={profile.title}
                  onChange={(event) =>
                    setProfile((prev) => ({ ...prev, title: event.target.value }))
                  }
                  placeholder="e.g. Facilities Manager"
                />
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
                  Save profile
                </Button>
              </div>
            </form>
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5 sm:p-6">
              <SectionIcon
                icon={Bell}
                tone="bg-violet-50 text-violet-600"
                title="Notification preferences"
                description="Choose how you hear about submission activity."
              />
              <form onSubmit={handlePreferences} className="mt-5 space-y-4">
                <Toggle
                  label="In-app notifications"
                  description="Show status changes and messages in your notification centre."
                  checked={preferences.inApp}
                  onChange={(value) => setPreferences((prev) => ({ ...prev, inApp: value }))}
                />
                <div className="border-t border-slate-100 pt-4">
                  <Toggle
                    label="Email updates"
                    description="Receive a copy of important updates at your campus email."
                    checked={preferences.emailUpdates}
                    onChange={(value) =>
                      setPreferences((prev) => ({ ...prev, emailUpdates: value }))
                    }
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

            <Card className="p-5 sm:p-6">
              <SectionIcon
                icon={KeyRound}
                tone="bg-amber-50 text-amber-600"
                title="Password & security"
                description="Choose a strong password you do not use elsewhere."
              />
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
                  <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] font-medium text-rose-700">
                    {passwordError}
                  </p>
                ) : null}
                <Button type="submit" variant="secondary" className="w-full" icon={KeyRound}>
                  Update password
                </Button>
              </form>
            </Card>
          </div>

          {isAdmin ? (
            <Card className="border-rose-200/80 p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                    <AlertTriangle size={16} />
                  </span>
                  <div>
                    <h2 className="text-[14px] font-bold text-ink-900">Reset demo workspace</h2>
                    <p className="mt-0.5 max-w-xl text-[11.5px] leading-relaxed text-ink-400">
                      Restore the original sample accounts, departments, submissions and activity.
                      Every change made in this browser will be permanently removed.
                    </p>
                  </div>
                </div>
                <Button variant="dangerSoft" icon={RotateCcw} onClick={() => setResetOpen(true)}>
                  Reset demo data
                </Button>
              </div>
            </Card>
          ) : null}

          <p className="text-center text-[10.5px] text-ink-400">
            Signed in as {ROLE_LABELS[currentUser.role]} · {currentUser.email}
          </p>
        </div>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset the demo workspace?"
        description="This restores the original sample data. It cannot be undone."
        icon={AlertTriangle}
        iconTone="bg-rose-50 text-rose-600"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" icon={RotateCcw} onClick={handleReset}>
              Yes, reset everything
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-[12px] leading-relaxed text-ink-600">
          <p>Resetting will replace all locally stored data with the original demo dataset:</p>
          <ul className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            {[
              'All submissions and their conversations',
              'Every account, password change and department update',
              'Notifications, ratings and workspace settings',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                {item}
              </li>
            ))}
          </ul>
          <p className="font-medium text-ink-700">
            You will stay signed in if your sample account still exists.
          </p>
        </div>
      </Modal>
    </div>
  )
}

function SectionIcon({ icon: Icon, tone, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        <Icon size={16} />
      </span>
      <div>
        <h2 className="text-[14px] font-bold text-ink-900">{title}</h2>
        <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-400">{description}</p>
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

function ReadOnly({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3">
      <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-ink-400">{label}</p>
      <p className="mt-1 truncate text-[12px] font-semibold text-ink-800">{value}</p>
    </div>
  )
}
