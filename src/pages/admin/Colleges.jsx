import { useMemo, useState } from 'react'
import {
  Archive,
  Building2,
  GraduationCap,
  Landmark,
  Mail,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { OPEN_STATUSES } from '../../lib/constants'
import { cn } from '../../lib/utils'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, PageHeader, SectionHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input, Textarea } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { SegmentedTabs } from '../../components/ui/SegmentedTabs'
import { StatCard } from '../../components/ui/StatCard'
import { DepartmentFormModal } from './Departments'

export function CollegesPage() {
  const {
    colleges,
    allDepartments,
    users,
    db,
    authorizedCollegeIds,
    activeCollegeId,
    setActiveCollege,
    addCollege,
    updateCollege,
    toggleCollege,
    addDepartment,
    updateDepartment,
    toggleDepartment,
  } = useApp()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [collegeFormOpen, setCollegeFormOpen] = useState(false)
  const [editingCollege, setEditingCollege] = useState(null)
  const [confirmCollege, setConfirmCollege] = useState(null)
  const [selectedCollegeId, setSelectedCollegeId] = useState(null)
  const [deptFormOpen, setDeptFormOpen] = useState(false)
  const [editingDept, setEditingDept] = useState(null)
  const [confirmDept, setConfirmDept] = useState(null)

  const visibleColleges = useMemo(
    () =>
      colleges
        .filter((college) => authorizedCollegeIds.includes(college.id))
        .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name)),
    [colleges, authorizedCollegeIds],
  )

  const visibleCollegeIds = useMemo(
    () => new Set(visibleColleges.map((college) => college.id)),
    [visibleColleges],
  )

  const visibleDepartments = useMemo(
    () => allDepartments.filter((department) => visibleCollegeIds.has(department.collegeId)),
    [allDepartments, visibleCollegeIds],
  )

  const visibleSubmissions = useMemo(
    () => db.submissions.filter((submission) => visibleCollegeIds.has(submission.collegeId)),
    [db.submissions, visibleCollegeIds],
  )

  const activeColleges = visibleColleges.filter((college) => college.active).length
  const activeDepartments = visibleDepartments.filter((department) => department.active).length
  const openCases = visibleSubmissions.filter((submission) =>
    OPEN_STATUSES.includes(submission.status),
  ).length

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return visibleColleges.filter((college) => {
      const matchesFilter =
        filter === 'all' || (filter === 'active' ? college.active : !college.active)
      const matchesSearch =
        !query ||
        college.name.toLowerCase().includes(query) ||
        college.shortName.toLowerCase().includes(query) ||
        college.code.toLowerCase().includes(query) ||
        college.deanName.toLowerCase().includes(query) ||
        college.location.toLowerCase().includes(query) ||
        college.email.toLowerCase().includes(query) ||
        college.description.toLowerCase().includes(query)
      return matchesFilter && matchesSearch
    })
  }, [visibleColleges, filter, search])

  const selectedCollege = visibleColleges.find((college) => college.id === selectedCollegeId) || null
  const selectedDepartments = selectedCollege
    ? allDepartments
        .filter((department) => department.collegeId === selectedCollege.id)
        .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name))
    : []

  const openCreateCollege = () => {
    setEditingCollege(null)
    setCollegeFormOpen(true)
  }

  const openEditCollege = (college) => {
    setEditingCollege(college)
    setCollegeFormOpen(true)
  }

  const handleCollegeSave = (payload) => {
    const result = editingCollege
      ? updateCollege(editingCollege.id, payload)
      : addCollege(payload)
    if (result.ok && !editingCollege) setSelectedCollegeId(result.college.id)
    return result
  }

  const handleToggleCollege = () => {
    if (!confirmCollege) return
    toggleCollege(confirmCollege.id)
    setConfirmCollege(null)
  }

  const openCreateDept = () => {
    setEditingDept(null)
    setDeptFormOpen(true)
  }

  const openEditDept = (department) => {
    setEditingDept(department)
    setDeptFormOpen(true)
  }

  const handleDeptSave = (payload) =>
    editingDept ? updateDepartment(editingDept.id, payload) : addDepartment(payload)

  const handleToggleDept = () => {
    if (!confirmDept) return
    toggleDepartment(confirmDept.id)
    setConfirmDept(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="College management"
        description="Create and maintain the colleges that use CampusFix, then organise the departments that receive and resolve submissions within each college."
        actions={
          <Button icon={Plus} onClick={openCreateCollege}>
            Add college
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Colleges"
          value={visibleColleges.length}
          icon={Landmark}
          tone="brand"
          helper={`${activeColleges} active`}
        />
        <StatCard
          label="Departments"
          value={visibleDepartments.length}
          icon={Building2}
          tone="violet"
          helper={`${activeDepartments} active`}
        />
        <StatCard
          label="Submissions"
          value={visibleSubmissions.length}
          icon={GraduationCap}
          tone="emerald"
          helper="Across all colleges you manage"
        />
        <StatCard
          label="Open cases"
          value={openCases}
          icon={ShieldCheck}
          tone="amber"
          helper="Currently being handled"
        />
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SegmentedTabs
            value={filter}
            onChange={setFilter}
            tabs={[
              { value: 'all', label: 'All', count: visibleColleges.length },
              { value: 'active', label: 'Active', count: activeColleges },
              {
                value: 'inactive',
                label: 'Inactive',
                count: visibleColleges.length - activeColleges,
              },
            ]}
          />
          <div className="sm:ml-auto sm:w-[340px]">
            <Input
              icon={Search}
              placeholder="Search colleges, deans or locations…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search colleges"
            />
          </div>
        </div>
      </Card>

      {filtered.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((college) => {
            const collegeDepartments = allDepartments.filter(
              (department) => department.collegeId === college.id,
            )
            const collegeSubmissions = db.submissions.filter(
              (submission) => submission.collegeId === college.id,
            )
            const collegeOpen = collegeSubmissions.filter((submission) =>
              OPEN_STATUSES.includes(submission.status),
            ).length
            const managementCount = users.filter(
              (user) =>
                user.active &&
                user.collegeId === college.id &&
                ['admin', 'management'].includes(user.role),
            ).length
            const isCurrent = activeCollegeId === college.id
            return (
              <Card
                key={college.id}
                className={cn(
                  'flex flex-col p-5 transition',
                  college.active ? 'card-hover' : 'bg-slate-50/60',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
                        college.active
                          ? 'bg-brand-50 text-brand-600 ring-brand-100'
                          : 'bg-slate-100 text-slate-400 ring-slate-200',
                      )}
                    >
                      <Landmark size={19} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-[14px] font-bold leading-snug text-ink-900">
                          {college.name}
                        </h3>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-500">
                          {college.code}
                        </span>
                      </div>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-ink-400">
                        <span className="font-semibold text-ink-500">{college.shortName}</span>
                        {college.location ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={10} />
                            {college.location}
                          </span>
                        ) : null}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <Badge
                      className={
                        college.active
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                          : 'bg-slate-100 text-slate-500 ring-slate-200'
                      }
                      dot={college.active ? 'bg-emerald-500' : 'bg-slate-400'}
                    >
                      {college.active ? 'Active' : 'Inactive'}
                    </Badge>
                    {isCurrent ? (
                      <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                        Current workspace
                      </span>
                    ) : null}
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-[11.5px] leading-relaxed text-ink-500">
                  {college.description}
                </p>

                <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                  <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
                    <Avatar name={college.deanName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-bold text-ink-800">
                        {college.deanName || 'No dean assigned'}
                      </p>
                      <p className="text-[9.5px] text-ink-400">College dean</p>
                    </div>
                  </div>
                  <div className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
                    <Mail size={14} className="shrink-0 text-ink-300" />
                    <p className="truncate text-[10.5px] font-medium text-ink-500">{college.email}</p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2">
                  <CollegeStat value={collegeDepartments.length} label="Departments" />
                  <CollegeStat value={managementCount} label="Managers" />
                  <CollegeStat value={collegeSubmissions.length} label="Submissions" />
                  <CollegeStat value={collegeOpen} label="Open cases" />
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={Building2}
                    onClick={() => setSelectedCollegeId(college.id)}
                  >
                    Manage departments
                  </Button>
                  <div className="ml-auto flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditCollege(college)}
                      title="Edit college"
                      aria-label={`Edit ${college.name}`}
                      className="rounded-lg p-1.5 text-ink-400 transition hover:bg-brand-50 hover:text-brand-600 focus-ring"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCollege(college)}
                      title={college.active ? 'Deactivate college' : 'Activate college'}
                      aria-label={`${college.active ? 'Deactivate' : 'Activate'} ${college.name}`}
                      className={cn(
                        'rounded-lg p-1.5 transition focus-ring',
                        college.active
                          ? 'text-ink-400 hover:bg-rose-50 hover:text-rose-600'
                          : 'text-ink-400 hover:bg-emerald-50 hover:text-emerald-600',
                      )}
                    >
                      {college.active ? <Archive size={14} /> : <RotateCcw size={14} />}
                    </button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={Landmark}
            title="No colleges match this view"
            description="Try a different search or switch back to all colleges."
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setSearch('')
                  setFilter('all')
                }}
              >
                Clear filters
              </Button>
            }
          />
        </Card>
      )}

      {selectedCollege ? (
        <Card className="p-5">
          <SectionHeader
            title={`Departments in ${selectedCollege.shortName}`}
            description="Departments route submissions to the right team. Archived departments stay attached to historical cases."
            action={
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setActiveCollege(selectedCollege.id)}
                  disabled={activeCollegeId === selectedCollege.id}
                >
                  {activeCollegeId === selectedCollege.id ? 'Current workspace' : 'Switch workspace'}
                </Button>
                <Button size="sm" icon={Plus} onClick={openCreateDept}>
                  Add department
                </Button>
              </div>
            }
          />

          {selectedDepartments.length ? (
            <div className="mt-4 divide-y divide-slate-100">
              {selectedDepartments.map((department) => {
                const departmentSubmissions = db.submissions.filter(
                  (submission) => submission.departmentId === department.id,
                )
                const departmentOpen = departmentSubmissions.filter((submission) =>
                  OPEN_STATUSES.includes(submission.status),
                ).length
                return (
                  <div
                    key={department.id}
                    className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
                          department.active
                            ? 'bg-brand-50 text-brand-600 ring-brand-100'
                            : 'bg-slate-100 text-slate-400 ring-slate-200',
                        )}
                      >
                        <Building2 size={15} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-[12.5px] font-bold text-ink-900">{department.name}</p>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-500">
                            {department.code}
                          </span>
                          <Badge
                            className={
                              department.active
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                                : 'bg-slate-100 text-slate-500 ring-slate-200'
                            }
                            dot={department.active ? 'bg-emerald-500' : 'bg-slate-400'}
                          >
                            {department.active ? 'Active' : 'Archived'}
                          </Badge>
                        </div>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-ink-400">
                          <span className="inline-flex items-center gap-1">
                            <UserRound size={10} />
                            {department.headName || 'No head assigned'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Mail size={10} />
                            {department.email}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4 text-[10.5px] text-ink-400 sm:justify-end">
                      <span className="inline-flex items-center gap-1">
                        <Users size={11} />
                        {departmentSubmissions.length} submissions
                      </span>
                      <span className="hidden sm:inline">{departmentOpen} open</span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditDept(department)}
                        title="Edit department"
                        aria-label={`Edit ${department.name}`}
                        className="rounded-lg p-1.5 text-ink-400 transition hover:bg-brand-50 hover:text-brand-600 focus-ring"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDept(department)}
                        title={department.active ? 'Archive department' : 'Restore department'}
                        aria-label={`${department.active ? 'Archive' : 'Restore'} ${department.name}`}
                        className={cn(
                          'rounded-lg p-1.5 transition focus-ring',
                          department.active
                            ? 'text-ink-400 hover:bg-rose-50 hover:text-rose-600'
                            : 'text-ink-400 hover:bg-emerald-50 hover:text-emerald-600',
                        )}
                      >
                        {department.active ? <Archive size={14} /> : <RotateCcw size={14} />}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState
                icon={Building2}
                title="No departments yet"
                description="Add the first department so this college can receive and route submissions."
                action={
                  <Button size="sm" icon={Plus} onClick={openCreateDept}>
                    Add department
                  </Button>
                }
              />
            </div>
          )}
        </Card>
      ) : null}

      {collegeFormOpen ? (
        <CollegeFormModal
          key={editingCollege?.id || 'new-college'}
          open={collegeFormOpen}
          onClose={() => setCollegeFormOpen(false)}
          initial={editingCollege}
          onSubmit={handleCollegeSave}
        />
      ) : null}

      {deptFormOpen && selectedCollege ? (
        <DepartmentFormModal
          key={editingDept?.id || `new-department-${selectedCollege.id}`}
          open={deptFormOpen}
          onClose={() => setDeptFormOpen(false)}
          initial={editingDept}
          users={users}
          colleges={visibleColleges}
          defaultCollegeId={selectedCollege.id}
          lockCollege
          onSubmit={handleDeptSave}
        />
      ) : null}

      <Modal
        open={Boolean(confirmCollege)}
        onClose={() => setConfirmCollege(null)}
        title={confirmCollege?.active ? 'Deactivate college' : 'Activate college'}
        description={
          confirmCollege?.active
            ? 'People from this college will no longer be able to sign in. Existing submissions and history stay intact.'
            : 'The college will become available again for sign-in, accounts and new submissions.'
        }
        icon={confirmCollege?.active ? Archive : RotateCcw}
        iconTone={
          confirmCollege?.active ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
        }
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmCollege(null)}>
              Cancel
            </Button>
            <Button
              variant={confirmCollege?.active ? 'danger' : 'success'}
              icon={confirmCollege?.active ? Archive : RotateCcw}
              onClick={handleToggleCollege}
            >
              {confirmCollege?.active ? 'Deactivate college' : 'Activate college'}
            </Button>
          </>
        }
      >
        {confirmCollege ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-white px-2 py-1 font-mono text-[10px] font-bold text-ink-500 ring-1 ring-inset ring-slate-200">
                {confirmCollege.code}
              </span>
              <p className="text-[13px] font-bold text-ink-800">{confirmCollege.name}</p>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">
              {allDepartments.filter((department) => department.collegeId === confirmCollege.id).length}{' '}
              departments ·{' '}
              {db.submissions.filter((submission) => submission.collegeId === confirmCollege.id).length}{' '}
              submissions on record
            </p>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(confirmDept)}
        onClose={() => setConfirmDept(null)}
        title={confirmDept?.active ? 'Archive department' : 'Restore department'}
        description={
          confirmDept?.active
            ? 'Archived departments are removed from new submission routing. Existing cases and history stay intact.'
            : 'The department will become available again for routing new submissions and categories.'
        }
        icon={confirmDept?.active ? Archive : RotateCcw}
        iconTone={
          confirmDept?.active ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
        }
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDept(null)}>
              Cancel
            </Button>
            <Button
              variant={confirmDept?.active ? 'danger' : 'success'}
              icon={confirmDept?.active ? Archive : RotateCcw}
              onClick={handleToggleDept}
            >
              {confirmDept?.active ? 'Archive department' : 'Restore department'}
            </Button>
          </>
        }
      >
        {confirmDept ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-white px-2 py-1 font-mono text-[10px] font-bold text-ink-500 ring-1 ring-inset ring-slate-200">
                {confirmDept.code}
              </span>
              <p className="text-[13px] font-bold text-ink-800">{confirmDept.name}</p>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">
              {confirmDept.categories.length} categories · {confirmDept.headName || 'No head'} ·{' '}
              {db.submissions.filter((submission) => submission.departmentId === confirmDept.id).length}{' '}
              submissions on record
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

function CollegeStat({ value, label }) {
  return (
    <div className="rounded-lg border border-slate-100 bg-white px-2 py-2">
      <p className="text-[15px] font-bold leading-none text-ink-900">{value}</p>
      <p className="mt-1 text-[9.5px] font-medium text-ink-400">{label}</p>
    </div>
  )
}

function CollegeFormModal({ open, onClose, initial, onSubmit }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    shortName: initial?.shortName || '',
    code: initial?.code || '',
    deanName: initial?.deanName || '',
    email: initial?.email || '',
    location: initial?.location || '',
    description: initial?.description || '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    setFormError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (form.name.trim().length < 3) nextErrors.name = 'Enter the full college name.'
    if (form.shortName.trim().length < 2) nextErrors.shortName = 'Enter a short display name.'
    if (!/^[A-Za-z0-9]{2,8}$/.test(form.code.trim())) {
      nextErrors.code = 'Use 2–8 letters or numbers.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (form.deanName.trim().length < 2) nextErrors.deanName = 'Enter the dean’s name.'
    if (form.location.trim().length < 2) nextErrors.location = 'Add the campus location.'
    if (form.description.trim().length < 10) {
      nextErrors.description = 'Add a short description (at least 10 characters).'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const result = onSubmit({
      name: form.name.trim(),
      shortName: form.shortName.trim(),
      code: form.code.trim().toUpperCase(),
      deanName: form.deanName.trim(),
      email: form.email.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
    })
    if (!result?.ok) {
      setFormError(result?.error || 'Could not save this college.')
      return
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit college' : 'Add college'}
      description={
        initial
          ? 'Update the college name, leadership and contact details.'
          : 'Create a college, then add the departments that handle its submissions.'
      }
      icon={initial ? Pencil : Landmark}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="college-form" icon={initial ? Pencil : Plus}>
            {initial ? 'Save changes' : 'Create college'}
          </Button>
        </>
      }
    >
      <form id="college-form" onSubmit={handleSubmit} className="space-y-4">
        {formError ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] font-medium text-rose-700">
            {formError}
          </p>
        ) : null}

        <Input
          label="College name"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
          placeholder="e.g. Meridian College of Engineering & Technology"
          required
        />

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_130px]">
          <Input
            label="Short display name"
            value={form.shortName}
            onChange={update('shortName')}
            error={errors.shortName}
            placeholder="e.g. Engineering"
            hint="Used in compact navigation and filters."
            required
          />
          <Input
            label="Code"
            value={form.code}
            onChange={update('code')}
            error={errors.code}
            placeholder="MCET"
            hint="2–8 characters"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="College dean"
            value={form.deanName}
            onChange={update('deanName')}
            error={errors.deanName}
            placeholder="e.g. Dr. Aravind Krishnan"
            icon={UserRound}
            required
          />
          <Input
            label="Campus location"
            value={form.location}
            onChange={update('location')}
            error={errors.location}
            placeholder="e.g. North Campus"
            icon={MapPin}
            required
          />
        </div>

        <Input
          label="College email"
          type="email"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
          placeholder="college@campus.edu"
          icon={Mail}
          required
        />

        <Textarea
          label="Description"
          value={form.description}
          onChange={update('description')}
          error={errors.description}
          placeholder="What programmes and campus services does this college cover?"
          rows={3}
          required
        />
      </form>
    </Modal>
  )
}
