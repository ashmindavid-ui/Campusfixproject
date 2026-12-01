import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Archive,
  ArrowRight,
  Building2,
  Layers,
  Mail,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Tag,
  UserRound,
  X,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { OPEN_STATUSES } from '../../lib/constants'
import { cn } from '../../lib/utils'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, PageHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input, Select, Textarea } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { SegmentedTabs } from '../../components/ui/SegmentedTabs'
import { StatCard } from '../../components/ui/StatCard'

export function DepartmentsPage() {
  const {
    departments,
    submissions,
    users,
    colleges,
    activeCollegeId,
    addDepartment,
    updateDepartment,
    toggleDepartment,
  } = useApp()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDept, setConfirmDept] = useState(null)

  const activeCount = departments.filter((department) => department.active).length
  const archivedCount = departments.length - activeCount
  const categoryCount = new Set(departments.flatMap((department) => department.categories)).size
  const openCases = submissions.filter((item) => OPEN_STATUSES.includes(item.status)).length

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return departments
      .filter((department) => {
        const matchesFilter =
          filter === 'all' ||
          (filter === 'active' ? department.active : !department.active)
        const matchesSearch =
          !query ||
          department.name.toLowerCase().includes(query) ||
          department.code.toLowerCase().includes(query) ||
          department.headName.toLowerCase().includes(query) ||
          department.email.toLowerCase().includes(query) ||
          department.description.toLowerCase().includes(query) ||
          department.categories.some((category) => category.toLowerCase().includes(query))
        return matchesFilter && matchesSearch
      })
      .sort(
        (a, b) =>
          Number(b.active) - Number(a.active) || a.name.localeCompare(b.name),
      )
  }, [departments, filter, search])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (department) => {
    setEditing(department)
    setFormOpen(true)
  }

  const handleSave = (payload) =>
    editing ? updateDepartment(editing.id, payload) : addDepartment(payload)

  const handleToggle = () => {
    if (!confirmDept) return
    toggleDepartment(confirmDept.id)
    setConfirmDept(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Departments"
        description="Define who handles each part of campus life, keep routing details current and manage the categories people can choose."
        actions={
          <Button icon={Plus} onClick={openCreate}>
            Add department
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active departments"
          value={activeCount}
          icon={Building2}
          tone="brand"
          helper={`${departments.length} departments in total`}
        />
        <StatCard
          label="Archived"
          value={archivedCount}
          icon={Archive}
          tone="slate"
          helper="Hidden from new submission routing"
        />
        <StatCard
          label="Issue categories"
          value={categoryCount}
          icon={Layers}
          tone="violet"
          helper="Available across all departments"
        />
        <StatCard
          label="Open cases"
          value={openCases}
          icon={Tag}
          tone="amber"
          helper="Currently being handled campus-wide"
        />
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SegmentedTabs
            value={filter}
            onChange={setFilter}
            tabs={[
              { value: 'all', label: 'All', count: departments.length },
              { value: 'active', label: 'Active', count: activeCount },
              { value: 'archived', label: 'Archived', count: archivedCount },
            ]}
          />
          <div className="sm:ml-auto sm:w-[340px]">
            <Input
              icon={Search}
              placeholder="Search departments, heads or categories…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search departments"
            />
          </div>
        </div>
      </Card>

      {filtered.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((department) => {
            const deptSubmissions = submissions.filter(
              (item) => item.departmentId === department.id,
            )
            const deptOpen = deptSubmissions.filter((item) =>
              OPEN_STATUSES.includes(item.status),
            ).length
            return (
              <Card
                key={department.id}
                className={cn(
                  'flex flex-col p-5 transition',
                  department.active ? 'card-hover' : 'bg-slate-50/60',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
                        department.active
                          ? 'bg-brand-50 text-brand-600 ring-brand-100'
                          : 'bg-slate-100 text-slate-400 ring-slate-200',
                      )}
                    >
                      <Building2 size={18} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-[13.5px] font-bold text-ink-900">
                          {department.name}
                        </h3>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-500">
                          {department.code}
                        </span>
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-[10px] text-ink-400">
                        <Mail size={10} className="shrink-0" />
                        <span className="truncate">{department.email}</span>
                      </p>
                    </div>
                  </div>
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

                <p className="mt-3 line-clamp-2 text-[11.5px] leading-relaxed text-ink-500">
                  {department.description}
                </p>

                <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
                  <Avatar name={department.headName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-bold text-ink-800">
                      {department.headName || 'No head assigned'}
                    </p>
                    <p className="text-[9.5px] text-ink-400">Department head</p>
                  </div>
                  <UserRound size={13} className="shrink-0 text-ink-300" />
                </div>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {department.categories.slice(0, 3).map((category) => (
                    <span
                      key={category}
                      className="rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-medium text-ink-500"
                    >
                      {category}
                    </span>
                  ))}
                  {department.categories.length > 3 ? (
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9.5px] font-semibold text-brand-600">
                      +{department.categories.length - 3} more
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-slate-100 bg-white px-2.5 py-2">
                    <p className="text-[15px] font-bold leading-none text-ink-900">
                      {deptSubmissions.length}
                    </p>
                    <p className="mt-1 text-[9.5px] font-medium text-ink-400">Submissions</p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-white px-2.5 py-2">
                    <p className="text-[15px] font-bold leading-none text-ink-900">{deptOpen}</p>
                    <p className="mt-1 text-[9.5px] font-medium text-ink-400">Open cases</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <Link
                    to={`/admin/inbox?department=${department.id}`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 transition hover:text-brand-700"
                  >
                    View cases
                    <ArrowRight size={11} />
                  </Link>
                  <div className="ml-auto flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(department)}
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
              </Card>
            )
          })}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={Building2}
            title="No departments match this view"
            description="Try a different search or switch back to all departments."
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

      {formOpen ? (
        <DepartmentFormModal
          key={editing?.id || 'new-department'}
          open={formOpen}
          onClose={() => setFormOpen(false)}
          initial={editing}
          users={users}
          colleges={colleges}
          defaultCollegeId={
            editing?.collegeId ||
            (activeCollegeId !== 'all' ? activeCollegeId : colleges.find((item) => item.active)?.id)
          }
          onSubmit={handleSave}
        />
      ) : null}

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
              onClick={handleToggle}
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
              {submissions.filter((item) => item.departmentId === confirmDept.id).length}{' '}
              submissions on record
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

export function DepartmentFormModal({
  open,
  onClose,
  initial,
  users,
  colleges = [],
  defaultCollegeId = '',
  lockCollege = false,
  onSubmit,
}) {
  const [form, setForm] = useState({
    collegeId: initial?.collegeId || defaultCollegeId || colleges[0]?.id || '',
    name: initial?.name || '',
    code: initial?.code || '',
    headName: initial?.headName || '',
    headUserId: initial?.headUserId || 'none',
    email: initial?.email || '',
    description: initial?.description || '',
  })
  const managementUsers = users.filter(
    (user) =>
      user.role === 'management' &&
      user.active &&
      (!form.collegeId || user.collegeId === form.collegeId),
  )
  const [categories, setCategories] = useState(initial?.categories || [])
  const [draft, setDraft] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    setFormError('')
  }

  const handleCollegeChange = (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, collegeId: value, headUserId: 'none' }))
    setErrors((prev) => ({ ...prev, collegeId: undefined }))
    setFormError('')
  }

  const handleHeadChange = (event) => {
    const value = event.target.value
    const linked = managementUsers.find((user) => user.id === value)
    setForm((prev) => ({
      ...prev,
      headUserId: value,
      headName: linked ? linked.name : prev.headName,
    }))
    setErrors((prev) => ({ ...prev, headName: undefined }))
  }

  const addCategory = () => {
    const value = draft.trim().replace(/,$/, '')
    if (!value) return
    if (categories.some((category) => category.toLowerCase() === value.toLowerCase())) {
      setErrors((prev) => ({ ...prev, categories: 'That category is already added.' }))
      return
    }
    setCategories((prev) => [...prev, value])
    setDraft('')
    setErrors((prev) => ({ ...prev, categories: undefined }))
  }

  const removeCategory = (category) => {
    setCategories((prev) => prev.filter((item) => item !== category))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.collegeId) nextErrors.collegeId = 'Choose the college this department belongs to.'
    if (form.name.trim().length < 2) nextErrors.name = 'Enter a department name.'
    if (!/^[A-Za-z0-9]{2,6}$/.test(form.code.trim())) {
      nextErrors.code = 'Use 2–6 letters or numbers.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (form.headName.trim().length < 2) nextErrors.headName = 'Enter the department head’s name.'
    if (form.description.trim().length < 10) {
      nextErrors.description = 'Add a short description (at least 10 characters).'
    }
    if (!categories.length) nextErrors.categories = 'Add at least one issue category.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const payload = {
      collegeId: form.collegeId,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      headName: form.headName.trim(),
      headUserId: form.headUserId === 'none' ? null : form.headUserId,
      email: form.email.trim(),
      description: form.description.trim(),
      categories,
    }
    const result = onSubmit(payload)
    if (!result?.ok) {
      setFormError(result?.error || 'Could not save this department.')
      return
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit department' : 'Add department'}
      description={
        initial
          ? 'Update leadership, contact details, routing and the categories students can choose.'
          : 'Create a department and define the categories it handles.'
      }
      icon={initial ? Pencil : Building2}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="department-form" icon={initial ? Pencil : Plus}>
            {initial ? 'Save changes' : 'Create department'}
          </Button>
        </>
      }
    >
      <form id="department-form" onSubmit={handleSubmit} className="space-y-4">
        {formError ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] font-medium text-rose-700">
            {formError}
          </p>
        ) : null}

        {lockCollege ? null : (
          <Select
            label="College"
            value={form.collegeId}
            onChange={handleCollegeChange}
            error={errors.collegeId}
            options={colleges.map((college) => ({
              value: college.id,
              label: `${college.name} (${college.code})`,
            }))}
            placeholder="Select a college"
            hint="Departments belong to a single college and route only within it."
            required
          />
        )}

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_120px]">
          <Input
            label="Department name"
            value={form.name}
            onChange={update('name')}
            error={errors.name}
            placeholder="e.g. Facilities & Maintenance"
            required
          />
          <Input
            label="Code"
            value={form.code}
            onChange={update('code')}
            error={errors.code}
            placeholder="FAC"
            hint="2–6 characters"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Department head"
            value={form.headName}
            onChange={update('headName')}
            error={errors.headName}
            placeholder="e.g. Vikram Rao"
            icon={UserRound}
            required
          />
          <Select
            label="Linked management account"
            value={form.headUserId}
            onChange={handleHeadChange}
            hint="Optional. Selecting an account fills the head name."
            options={[
              { value: 'none', label: 'No linked account' },
              ...managementUsers.map((user) => ({
                value: user.id,
                label: `${user.name} · ${user.department}`,
              })),
            ]}
          />
        </div>

        <Input
          label="Department email"
          type="email"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
          placeholder="department@campus.edu"
          icon={Mail}
          required
        />

        <Textarea
          label="Description"
          value={form.description}
          onChange={update('description')}
          error={errors.description}
          placeholder="What does this department look after?"
          rows={3}
          required
        />

        <div>
          <label className="label">Issue categories</label>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {categories.length ? (
              categories.map((category) => (
                <span
                  key={category}
                  className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-1 pl-2.5 pr-1.5 text-[10.5px] font-semibold text-brand-700 ring-1 ring-inset ring-brand-200/70"
                >
                  {category}
                  <button
                    type="button"
                    onClick={() => removeCategory(category)}
                    className="rounded-full p-0.5 transition hover:bg-brand-200/70 focus-ring"
                    aria-label={`Remove ${category}`}
                  >
                    <X size={10} />
                  </button>
                </span>
              ))
            ) : (
              <span className="text-[11px] text-ink-400">No categories added yet.</span>
            )}
          </div>
          <div className="flex gap-2">
            <Input
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value)
                setErrors((prev) => ({ ...prev, categories: undefined }))
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  addCategory()
                }
              }}
              placeholder="Type a category and press Enter"
              containerClassName="flex-1"
              aria-label="New category"
            />
            <Button
              variant="secondary"
              className="h-[42px] px-4"
              onClick={addCategory}
              disabled={!draft.trim()}
            >
              Add
            </Button>
          </div>
          {errors.categories ? (
            <p className="mt-1.5 text-[12px] font-medium text-rose-600">{errors.categories}</p>
          ) : (
            <p className="mt-1.5 text-[12px] leading-relaxed text-ink-400">
              These appear in the submission form when someone selects this department.
            </p>
          )}
        </div>
      </form>
    </Modal>
  )
}
