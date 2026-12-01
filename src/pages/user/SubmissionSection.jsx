import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, FileText, Plus, Search, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { OPEN_STATUSES, STATUS_OPTIONS, TYPE_IDENTITY, TYPE_PATHS } from '../../lib/constants'
import { cn, getStatusLabel, sortSubmissions } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input, Select } from '../../components/ui/Field'
import { SubmissionListItem } from '../../components/submissions/SubmissionListItem'
import { typeIcons } from '../../components/submissions/meta'

export function SubmissionSection({ type }) {
  const { currentUser, submissions, departments } = useApp()
  const identity = TYPE_IDENTITY[type]
  const Icon = typeIcons[type]
  const sectionPath = TYPE_PATHS[type]
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('newest')

  const mine = useMemo(
    () =>
      submissions.filter(
        (item) => item.submittedById === currentUser?.id && item.type === type,
      ),
    [submissions, currentUser, type],
  )

  const summary = useMemo(
    () => ({
      total: mine.length,
      open: mine.filter((item) => OPEN_STATUSES.includes(item.status)).length,
      action: mine.filter((item) => item.status === 'info_requested').length,
      resolved: mine.filter((item) => ['resolved', 'closed'].includes(item.status)).length,
    }),
    [mine],
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const result = mine.filter((item) => {
      const department = departments.find((dept) => dept.id === item.departmentId)
      const matchesStatus = status === 'all' || item.status === status
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.ref.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        department?.name.toLowerCase().includes(query)
      return matchesStatus && matchesSearch
    })
    return sortSubmissions(result, sort)
  }, [mine, departments, status, search, sort])

  const hasFilters = search || status !== 'all' || sort !== 'newest'
  const clearFilters = () => {
    setSearch('')
    setStatus('all')
    setSort('newest')
  }

  const statusOptions = [
    { value: 'all', label: 'All statuses' },
    ...STATUS_OPTIONS.map((option) => ({
      ...option,
      label: getStatusLabel(option.value, type),
    })),
  ]

  const completedLabel =
    type === 'feedback' ? 'Addressed' : type === 'suggestion' ? 'Implemented' : 'Resolved'

  return (
    <div className="space-y-6">
      <section
        className={cn(
          'relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-soft sm:p-7',
          identity.hero,
        )}
      >
        <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ring-1 ring-inset ring-white/15">
              <Icon size={12} strokeWidth={2.4} />
              {identity.plural}
            </span>
            <h1 className="mt-3 text-[26px] font-extrabold tracking-[-0.03em] sm:text-[30px]">
              {identity.plural}
            </h1>
            <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-white/75">
              {identity.longDescription}
            </p>
          </div>
          <Link to={`/app/${sectionPath}/new`} className="shrink-0">
            <Button variant="white" icon={Plus} className="w-full sm:w-auto">
              New {identity.label.toLowerCase()}
            </Button>
          </Link>
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['Total', summary.total],
            ['Open', summary.open],
            ['Needs you', summary.action],
            [completedLabel, summary.resolved],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl bg-white/10 px-3 py-2.5 ring-1 ring-inset ring-white/10"
            >
              <p className="text-[18px] font-bold leading-none">{value}</p>
              <p className="mt-1 text-[10px] font-medium text-white/65">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {summary.action ? (
        <Link
          to={`/app/submissions/${mine.find((item) => item.status === 'info_requested')?.id}`}
          className="flex items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50/80 px-4 py-3 transition hover:border-orange-300"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-orange-600 ring-1 ring-orange-200">
              <ArrowRight size={15} />
            </span>
            <div>
              <p className="text-[11.5px] font-bold text-orange-800">
                {summary.action} {identity.label.toLowerCase()}
                {summary.action === 1 ? '' : 's'} waiting on your response
              </p>
              <p className="text-[10.5px] text-orange-700/70">
                The team has asked for more information to continue.
              </p>
            </div>
          </div>
          <span className="text-[10.5px] font-bold text-orange-700">Respond</span>
        </Link>
      ) : null}

      <Card className="p-3.5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder={`Search your ${identity.plural.toLowerCase()}…`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label={`Search ${identity.plural.toLowerCase()}`}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <Select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              containerClassName="sm:w-48"
              aria-label="Filter by status"
              options={statusOptions}
            />
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              containerClassName="sm:w-40"
              aria-label="Sort submissions"
              options={[
                { value: 'newest', label: 'Newest first' },
                { value: 'oldest', label: 'Oldest first' },
                { value: 'priority', label: 'Priority' },
                { value: 'updated', label: 'Recently updated' },
              ]}
            />
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="col-span-2 inline-flex h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 text-[11.5px] font-semibold text-ink-500 transition hover:bg-slate-50 hover:text-ink-800 sm:col-span-1"
              >
                <X size={13} />
                Clear
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
          </p>
          <Link
            to="/app/submissions"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
          >
            All submissions
            <ArrowRight size={12} />
          </Link>
        </div>

        {filtered.length ? (
          <div className="divide-y divide-slate-100">
            {filtered.map((submission) => (
              <SubmissionListItem
                key={submission.id}
                submission={submission}
                to={`/app/submissions/${submission.id}`}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FileText}
            title={
              mine.length
                ? 'Nothing matches these filters'
                : `No ${identity.plural.toLowerCase()} yet`
            }
            description={
              mine.length
                ? 'Try a different status or search term.'
                : identity.tagline
            }
            action={
              mine.length ? (
                <Button size="sm" variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Link to={`/app/${sectionPath}/new`}>
                  <Button size="sm" icon={Plus} className={identity.button}>
                    Create your first {identity.label.toLowerCase()}
                  </Button>
                </Link>
              )
            }
          />
        )}
      </Card>
    </div>
  )
}
