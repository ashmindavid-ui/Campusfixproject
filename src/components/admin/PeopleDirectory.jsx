import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  Building2,
  GraduationCap,
  KeyRound,
  Landmark,
  Mail,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  UserCog,
  UserRound,
  Users,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useToast } from '../../context/ToastContext'
import { ROLE_LABELS } from '../../lib/constants'
import { cn, formatDate } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Badge, RoleBadge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, PageHeader } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { Input, Select } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { StatCard } from '../ui/StatCard'

const roleIcons = {
  student: GraduationCap,
  staff: UserRound,
  admin: ShieldCheck,
  management: UserCog,
}

const roleTones = {
  student: 'brand',
  staff: 'emerald',
  admin: 'violet',
  management: 'amber',
}

const roleDescriptions = {
  student: 'Students can submit and track campus issues.',
  staff: 'Staff can report issues and share feedback.',
  admin: 'Administrators manage the workspace and accounts.',
  management: 'Management personnel review and resolve submissions.',
}

function StatusPill({ active }) {
  return (
    <Badge
      className={
        active
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
          : 'bg-slate-100 text-slate-500 ring-slate-200'
      }
      dot={active ? 'bg-emerald-500' : 'bg-slate-400'}
    >
      {active ? 'Active' : 'Deactivated'}
    </Badge>
  )
}

export function PeopleDirectory({
  eyebrow = 'Administration',
  title,
  description,
  roles,
  addLabel = 'Add person',
  departmentMode = 'text',
  allowResetPassword = false,
  searchPlaceholder = 'Search by name, email, ID or department…',
}) {
  const {
    users,
    colleges,
    allDepartments,
    activeCollegeId,
    currentUser,
    addUser,
    updateUser,
    toggleUser,
    resetUserPassword,
  } = useApp()
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmUser, setConfirmUser] = useState(null)
  const [resetUser, setResetUser] = useState(null)

  const scoped = useMemo(() => users.filter((user) => roles.includes(user.role)), [users, roles])

  const collegeFor = (user) => colleges.find((college) => college.id === user.collegeId) || null
  const departmentNamesFor = (user) => {
    const ids =
      user.role === 'management'
        ? Array.isArray(user.departmentIds) && user.departmentIds.length
          ? user.departmentIds
          : user.departmentId
            ? [user.departmentId]
            : []
        : user.departmentId
          ? [user.departmentId]
          : []
    const names = ids
      .map((id) => allDepartments.find((department) => department.id === id)?.name)
      .filter(Boolean)
    return names.length ? names : user.department ? [user.department] : []
  }

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return scoped
      .filter((user) => {
        const matchesRole = role === 'all' || user.role === role
        const matchesStatus =
          status === 'all' || (status === 'active' ? user.active : !user.active)
        const college = collegeFor(user)
        const matchesSearch =
          !query ||
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query) ||
          user.identifier.toLowerCase().includes(query) ||
          user.department.toLowerCase().includes(query) ||
          (user.title || '').toLowerCase().includes(query) ||
          (college?.name || '').toLowerCase().includes(query) ||
          (college?.shortName || '').toLowerCase().includes(query) ||
          (college?.code || '').toLowerCase().includes(query) ||
          departmentNamesFor(user).some((name) => name.toLowerCase().includes(query))
        return matchesRole && matchesStatus && matchesSearch
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [scoped, role, status, search, colleges, allDepartments])

  const activeCount = scoped.filter((user) => user.active).length
  const inactiveCount = scoped.length - activeCount
  const hasFilters = search || role !== 'all' || status !== 'all'

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (user) => {
    setEditing(user)
    setFormOpen(true)
  }

  const clearFilters = () => {
    setSearch('')
    setRole('all')
    setStatus('all')
  }

  const handleToggle = () => {
    if (!confirmUser) return
    const result = toggleUser(confirmUser.id)
    if (!result.ok) {
      toast({ title: 'Could not update account', description: result.error, tone: 'error' })
      return
    }
    setConfirmUser(null)
  }

  const handleSave = (payload) => {
    if (editing) return updateUser(editing.id, payload)
    return addUser(payload)
  }

  const statCards = [
    ...roles.map((item) => ({
      label: ROLE_LABELS[item],
      value: scoped.filter((user) => user.role === item).length,
      icon: roleIcons[item] || Users,
      tone: roleTones[item] || 'brand',
      helper: roleDescriptions[item],
    })),
    {
      label: 'Active accounts',
      value: activeCount,
      icon: ShieldCheck,
      tone: 'emerald',
      helper: `${scoped.length} accounts in this directory`,
    },
    {
      label: 'Deactivated',
      value: inactiveCount,
      icon: Power,
      tone: 'slate',
      helper: 'Cannot sign in until reactivated',
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <Button icon={Plus} onClick={openCreate}>
            {addLabel}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search accounts"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Select
              value={role}
              onChange={(event) => setRole(event.target.value)}
              containerClassName="sm:w-[170px]"
              aria-label="Filter by role"
              options={[
                { value: 'all', label: 'All roles' },
                ...roles.map((item) => ({ value: item, label: ROLE_LABELS[item] })),
              ]}
            />
            <Select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              containerClassName="sm:w-[160px]"
              aria-label="Filter by account status"
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Deactivated' },
              ]}
            />
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="col-span-2 inline-flex h-[42px] items-center justify-center rounded-xl border border-slate-200 px-3 text-[11.5px] font-semibold text-ink-500 transition hover:bg-slate-50 hover:text-ink-800 sm:col-span-1"
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 sm:px-5">
          <p className="text-[12px] font-semibold text-ink-700">
            {filtered.length} {filtered.length === 1 ? 'account' : 'accounts'}
          </p>
          <p className="text-[10.5px] text-ink-400">Stored locally in this browser</p>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50/70 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-400">
                <tr>
                  <th className="px-4 py-3 sm:px-5">Person</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">College</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Campus ID</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((user) => {
                  const college = collegeFor(user)
                  const departmentNames = departmentNamesFor(user)
                  return (
                  <tr key={user.id} className="group transition hover:bg-slate-50/60">
                    <td className="px-4 py-3 sm:px-5">
                      <div className="flex items-center gap-3">
                        <Avatar name={user.name} size="sm" />
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink-800">
                            {user.name}
                            {user.id === currentUser?.id ? (
                              <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[9px] font-bold text-brand-700">
                                You
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-ink-400">
                            <Mail size={10} className="shrink-0" />
                            <span className="max-w-[220px] truncate">{user.email}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-4 py-3">
                      <p className="flex items-center gap-1.5 text-[11.5px] text-ink-600">
                        <Landmark size={12} className="shrink-0 text-ink-400" />
                        <span className="max-w-[150px] truncate">
                          {college?.shortName || '—'}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[10px] text-ink-400">{college?.code || 'No college'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="flex items-center gap-1.5 text-[11.5px] text-ink-600">
                        <Building2 size={12} className="shrink-0 text-ink-400" />
                        <span className="max-w-[180px] truncate">
                          {departmentNames[0] || 'Not assigned'}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[10px] text-ink-400">
                        {departmentNames.length > 1
                          ? `+${departmentNames.length - 1} more departments`
                          : user.title}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-50 px-2 py-1 font-mono text-[10px] font-semibold text-ink-500 ring-1 ring-inset ring-slate-200/70">
                        <BadgeCheck size={10} />
                        {user.identifier}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-ink-500">{formatDate(user.joinedAt)}</td>
                    <td className="px-4 py-3">
                      <StatusPill active={user.active} />
                    </td>
                    <td className="px-4 py-3 sm:px-5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(user)}
                          title="Edit account"
                          aria-label={`Edit ${user.name}`}
                          className="rounded-lg p-1.5 text-ink-400 transition hover:bg-brand-50 hover:text-brand-600 focus-ring"
                        >
                          <Pencil size={14} />
                        </button>
                        {allowResetPassword ? (
                          <button
                            type="button"
                            onClick={() => setResetUser(user)}
                            title="Reset password"
                            aria-label={`Reset password for ${user.name}`}
                            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-amber-50 hover:text-amber-600 focus-ring"
                          >
                            <KeyRound size={14} />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setConfirmUser(user)}
                          title={user.active ? 'Deactivate account' : 'Reactivate account'}
                          aria-label={`${user.active ? 'Deactivate' : 'Reactivate'} ${user.name}`}
                          disabled={user.id === currentUser?.id}
                          className={cn(
                            'rounded-lg p-1.5 transition focus-ring disabled:cursor-not-allowed disabled:opacity-30',
                            user.active
                              ? 'text-ink-400 hover:bg-rose-50 hover:text-rose-600'
                              : 'text-ink-400 hover:bg-emerald-50 hover:text-emerald-600',
                          )}
                        >
                          {user.active ? <Power size={14} /> : <RotateCcw size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No accounts match these filters"
            description="Try a different role or status, or clear the search to see the full directory."
            action={
              hasFilters ? (
                <Button size="sm" variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button size="sm" icon={Plus} onClick={openCreate}>
                  {addLabel}
                </Button>
              )
            }
          />
        )}
      </Card>

      {formOpen ? (
        <PersonFormModal
          key={editing?.id || 'new-person'}
          open={formOpen}
          onClose={() => setFormOpen(false)}
          initial={editing}
          roles={roles}
          colleges={colleges}
          departments={allDepartments}
          defaultCollegeId={
            activeCollegeId !== 'all'
              ? activeCollegeId
              : colleges.find((college) => college.active)?.id
          }
          departmentMode={departmentMode}
          addLabel={addLabel}
          onSubmit={handleSave}
        />
      ) : null}

      <Modal
        open={Boolean(confirmUser)}
        onClose={() => setConfirmUser(null)}
        title={confirmUser?.active ? 'Deactivate account' : 'Reactivate account'}
        description={
          confirmUser?.active
            ? 'The person will be signed out and cannot sign in until you reactivate the account. Their submissions and history are kept.'
            : 'The person will be able to sign in again with their existing password.'
        }
        icon={confirmUser?.active ? Power : RotateCcw}
        iconTone={
          confirmUser?.active ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
        }
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmUser(null)}>
              Cancel
            </Button>
            <Button
              variant={confirmUser?.active ? 'danger' : 'success'}
              icon={confirmUser?.active ? Power : RotateCcw}
              onClick={handleToggle}
            >
              {confirmUser?.active ? 'Deactivate account' : 'Reactivate account'}
            </Button>
          </>
        }
      >
        {confirmUser ? (
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
            <Avatar name={confirmUser.name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-ink-800">{confirmUser.name}</p>
              <p className="truncate text-[11px] text-ink-400">{confirmUser.email}</p>
              <div className="mt-1">
                <RoleBadge role={confirmUser.role} />
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {resetUser ? (
        <ResetPasswordModal
          key={resetUser.id}
          user={resetUser}
          onClose={() => setResetUser(null)}
          onReset={resetUserPassword}
        />
      ) : null}
    </div>
  )
}

function PersonFormModal({
  open,
  onClose,
  initial,
  roles,
  colleges,
  departments,
  defaultCollegeId,
  addLabel,
  onSubmit,
}) {
  const initialDepartmentIds =
    Array.isArray(initial?.departmentIds) && initial.departmentIds.length
      ? initial.departmentIds
      : initial?.departmentId
        ? [initial.departmentId]
        : []
  const [form, setForm] = useState({
    name: initial?.name || '',
    email: initial?.email || '',
    role: initial?.role || roles[0],
    collegeId: initial?.collegeId || defaultCollegeId || colleges[0]?.id || '',
    departmentId: initial?.departmentId || initialDepartmentIds[0] || '',
    departmentIds: initialDepartmentIds,
    department: initial?.department || '',
    identifier: initial?.identifier === '—' ? '' : initial?.identifier || '',
    phone: initial?.phone || '',
    title: initial?.title || '',
    password: '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    setFormError('')
  }

  const collegeDepartments = departments.filter(
    (department) => department.collegeId === form.collegeId,
  )

  const departmentOptions = collegeDepartments.map((department) => ({
    value: department.id,
    label: `${department.name}${department.active ? '' : ' (archived)'}`,
  }))
  if (form.departmentId && !departmentOptions.some((option) => option.value === form.departmentId)) {
    const existing = departments.find((department) => department.id === form.departmentId)
    if (existing) {
      departmentOptions.unshift({
        value: existing.id,
        label: `${existing.name}${existing.active ? '' : ' (archived)'}`,
      })
    }
  }

  const handleCollegeChange = (event) => {
    const value = event.target.value
    setForm((prev) => ({
      ...prev,
      collegeId: value,
      departmentId: '',
      departmentIds: [],
      department: '',
    }))
    setErrors((prev) => ({
      ...prev,
      collegeId: undefined,
      departmentId: undefined,
      departmentIds: undefined,
    }))
    setFormError('')
  }

  const handleRoleChange = (event) => {
    const value = event.target.value
    setForm((prev) => ({
      ...prev,
      role: value,
      ...(value === 'admin' ? { departmentId: '', departmentIds: [] } : {}),
    }))
    setErrors((prev) => ({
      ...prev,
      role: undefined,
      departmentId: undefined,
      departmentIds: undefined,
    }))
    setFormError('')
  }

  const toggleDepartmentAssignment = (departmentId) => {
    setForm((prev) => {
      const exists = prev.departmentIds.includes(departmentId)
      const departmentIds = exists
        ? prev.departmentIds.filter((id) => id !== departmentId)
        : [...prev.departmentIds, departmentId]
      return { ...prev, departmentIds, departmentId: departmentIds[0] || '' }
    })
    setErrors((prev) => ({ ...prev, departmentIds: undefined }))
    setFormError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (form.name.trim().length < 2) nextErrors.name = 'Enter the person’s full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (!form.role) nextErrors.role = 'Choose a role.'
    if (!form.collegeId) nextErrors.collegeId = 'Choose the person’s college.'
    if (form.role === 'management' && !form.departmentIds.length) {
      nextErrors.departmentIds = 'Assign at least one department.'
    }
    if (!['management', 'admin'].includes(form.role) && !form.departmentId) {
      nextErrors.departmentId = 'Choose a department.'
    }
    if (!form.identifier.trim()) nextErrors.identifier = 'Enter a campus or employee ID.'
    if (!initial && form.password && form.password.length < 8) {
      nextErrors.password = 'Use at least 8 characters, or leave blank.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const selectedDepartment = departments.find(
      (department) => department.id === form.departmentId,
    )
    const departmentIds =
      form.role === 'management'
        ? form.departmentIds
        : form.departmentId
          ? [form.departmentId]
          : []
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      collegeId: form.collegeId,
      departmentId: form.role === 'admin' ? null : form.departmentId || departmentIds[0] || null,
      departmentIds: form.role === 'admin' ? [] : departmentIds,
      department:
        form.role === 'admin'
          ? initial?.department || ''
          : selectedDepartment?.name || form.department || '',
      identifier: form.identifier.trim(),
      phone: form.phone.trim(),
      title:
        form.title.trim() ||
        (form.role === 'student' ? 'Student' : form.role === 'staff' ? 'Staff member' : ROLE_LABELS[form.role]),
      ...(initial ? {} : { password: form.password || undefined }),
    }
    const result = onSubmit(payload)
    if (!result?.ok) {
      setFormError(result?.error || 'Could not save this account.')
      return
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit account' : addLabel}
      description={
        initial
          ? 'Update the person’s details, role or department. Changes apply immediately.'
          : 'Create a new account. The person can sign in as soon as you save.'
      }
      icon={initial ? Pencil : Plus}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="person-form" icon={initial ? Save : Plus}>
            {initial ? 'Save changes' : 'Create account'}
          </Button>
        </>
      }
    >
      <form id="person-form" onSubmit={handleSubmit} className="space-y-4">
        {formError ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] font-medium text-rose-700">
            {formError}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full name"
            value={form.name}
            onChange={update('name')}
            error={errors.name}
            placeholder="e.g. Aarav Sharma"
            required
          />
          <Input
            label="Campus email"
            type="email"
            value={form.email}
            onChange={update('email')}
            error={errors.email}
            placeholder="name@campus.edu"
            icon={Mail}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="College"
            value={form.collegeId}
            onChange={handleCollegeChange}
            error={errors.collegeId}
            placeholder="Select a college"
            options={colleges.map((college) => ({
              value: college.id,
              label: `${college.name} (${college.code})`,
            }))}
            required
          />
          <Select
            label="Role"
            value={form.role}
            onChange={handleRoleChange}
            error={errors.role}
            options={roles.map((item) => ({ value: item, label: ROLE_LABELS[item] }))}
            required
          />
        </div>

        {form.role === 'management' ? (
          <div>
            <label className="label">
              Assigned departments<span className="ml-0.5 text-rose-500">*</span>
            </label>
            {collegeDepartments.length ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {collegeDepartments.map((department) => {
                  const checked = form.departmentIds.includes(department.id)
                  return (
                    <label
                      key={department.id}
                      className={cn(
                        'flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition',
                        checked
                          ? 'border-brand-300 bg-brand-50/50'
                          : 'border-slate-200 hover:border-slate-300',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDepartmentAssignment(department.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-brand-600 accent-brand-600 focus:ring-brand-500"
                      />
                      <span className="min-w-0">
                        <span className="block text-[11.5px] font-semibold text-ink-800">
                          {department.name}
                        </span>
                        <span className="mt-0.5 block text-[9.5px] text-ink-400">
                          {department.active ? department.code : 'Archived'}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            ) : (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-700">
                No departments in this college yet. Add one from College management first.
              </p>
            )}
            {errors.departmentIds ? (
              <p className="mt-1.5 text-[12px] font-medium text-rose-600">{errors.departmentIds}</p>
            ) : (
              <p className="mt-1.5 text-[12px] leading-relaxed text-ink-400">
                This account only sees submissions routed to the selected departments.
              </p>
            )}
          </div>
        ) : form.role === 'admin' ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-[11px] leading-relaxed text-ink-500">
            Administrators can manage every college and department they are authorised for.
            Department assignment is not required.
          </div>
        ) : (
          <Select
            label="Department"
            value={form.departmentId}
            onChange={update('departmentId')}
            error={errors.departmentId}
            placeholder="Select a department"
            options={departmentOptions}
            hint="Departments are filtered by the selected college."
            required
          />
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Campus / employee ID"
            value={form.identifier}
            onChange={update('identifier')}
            error={errors.identifier}
            placeholder="e.g. CS22B1042 or FAC-EC-014"
            icon={BadgeCheck}
            required
          />
          <Input
            label="Phone number"
            value={form.phone}
            onChange={update('phone')}
            placeholder="+91 98765 43210"
            hint="Optional, used for internal contact only."
          />
        </div>

        <Input
          label="Role / designation"
          value={form.title}
          onChange={update('title')}
          placeholder="e.g. B.Tech CSE · 3rd year or Associate Professor"
          hint="Shown on submissions and in the directory."
        />

        {!initial ? (
          <Input
            label="Temporary password"
            type="password"
            value={form.password}
            onChange={update('password')}
            error={errors.password}
            placeholder="Leave blank to use welcome123"
            hint="At least 8 characters. Share this with the person securely."
            autoComplete="new-password"
          />
        ) : null}

        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-[11px] leading-relaxed text-ink-500">
          {initial
            ? 'Use the key button in the directory to reset this person’s password separately.'
            : 'Accounts created here are saved to this browser’s demo workspace. No real email is sent.'}
        </div>
      </form>
    </Modal>
  )
}

function ResetPasswordModal({ user, onClose, onReset }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Use at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('The passwords do not match.')
      return
    }
    const result = onReset(user.id, password)
    if (!result.ok) {
      setError(result.error)
      return
    }
    onClose()
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Reset password"
      description={`Set a new password for ${user.name}. They will use it the next time they sign in.`}
      icon={KeyRound}
      iconTone="bg-amber-50 text-amber-600"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="reset-password-form" icon={KeyRound}>
            Reset password
          </Button>
        </>
      }
    >
      <form id="reset-password-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
          <Avatar name={user.name} size="md" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-ink-800">{user.name}</p>
            <p className="truncate text-[11px] text-ink-400">{user.email}</p>
          </div>
        </div>
        <Input
          label="New password"
          type="password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            setError('')
          }}
          hint="At least 8 characters."
          autoComplete="new-password"
          required
        />
        <Input
          label="Confirm new password"
          type="password"
          value={confirm}
          onChange={(event) => {
            setConfirm(event.target.value)
            setError('')
          }}
          autoComplete="new-password"
          required
        />
        {error ? (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] font-medium text-rose-700">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  )
}
