import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, Inbox as InboxIcon, Search, SlidersHorizontal, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  SUBMISSION_TYPES,
  TYPE_IDENTITY,
  TYPE_PATHS,
} from '../../lib/constants'
import { downloadCSV, formatDate, getStatusLabel, sortSubmissions } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Card, PageHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input, Select } from '../../components/ui/Field'
import { SegmentedTabs } from '../../components/ui/SegmentedTabs'
import { SubmissionListItem } from '../../components/submissions/SubmissionListItem'
import { useToast } from '../../context/ToastContext'

export function Inbox({ lockedType }) {
  const { submissions, departments, users, colleges, currentCollege } = useApp()
  const { toast } = useToast()
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [type, setType] = useState(lockedType || 'all')
  const [status, setStatus] = useState('all')
  const [department, setDepartment] = useState(searchParams.get('department') || 'all')
  const [priority, setPriority] = useState(searchParams.get('priority') || 'all')
  const [sort, setSort] = useState('newest')
  const activeType = lockedType || type
  const identity = lockedType ? TYPE_IDENTITY[lockedType] : null

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
    setDepartment(searchParams.get('department') || 'all')
    setPriority(searchParams.get('priority') || 'all')
  }, [searchParams])

  const counts = useMemo(
    () => ({
      all: submissions.length,
      complaint: submissions.filter((item) => item.type === 'complaint').length,
      feedback: submissions.filter((item) => item.type === 'feedback').length,
      suggestion: submissions.filter((item) => item.type === 'suggestion').length,
    }),
    [submissions],
  )

  const scopeTotal = lockedType ? counts[lockedType] || 0 : submissions.length

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const result = submissions.filter((item) => {
      const submitter = users.find((user) => user.id === item.submittedById)
      const dept = departments.find((entry) => entry.id === item.departmentId)
      const matchesType = activeType === 'all' || item.type === activeType
      const matchesStatus = status === 'all' || item.status === status
      const matchesDepartment = department === 'all' || item.departmentId === department
      const matchesPriority = priority === 'all' || item.priority === priority
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.ref.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        dept?.name.toLowerCase().includes(query) ||
        submitter?.name.toLowerCase().includes(query)
      return (
        matchesType &&
        matchesStatus &&
        matchesDepartment &&
        matchesPriority &&
        matchesSearch
      )
    })
    return sortSubmissions(result, sort)
  }, [submissions, users, departments, activeType, status, department, priority, search, sort])

  const hasFilters =
    search ||
    (!lockedType && type !== 'all') ||
    status !== 'all' ||
    department !== 'all' ||
    priority !== 'all' ||
    sort !== 'newest'

  const clearFilters = () => {
    setSearch('')
    setType(lockedType || 'all')
    setStatus('all')
    setDepartment('all')
    setPriority('all')
    setSort('newest')
  }

  const exportInbox = () => {
    const rows = filtered.map((item) => {
      const submitter = users.find((user) => user.id === item.submittedById)
      const dept = departments.find((entry) => entry.id === item.departmentId)
      return [
        item.ref,
        colleges.find((college) => college.id === item.collegeId)?.shortName || '',
        item.type,
        item.title,
        dept?.name || '',
        item.category,
        item.priority,
        item.status,
        item.anonymous ? 'Anonymous' : submitter?.name || '',
        formatDate(item.createdAt),
        item.assignedTo?.name || 'Unassigned',
      ]
    })
    downloadCSV(
      `campusfix-${lockedType ? TYPE_PATHS[lockedType] : 'inbox'}-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Reference',
        'College',
        'Type',
        'Title',
        'Department',
        'Category',
        'Priority',
        'Status',
        'Submitted by',
        'Submitted on',
        'Assigned to',
      ],
      rows,
    )
    toast({
      title: 'Export ready',
      description: `${filtered.length} submission${filtered.length === 1 ? '' : 's'} exported to CSV.`,
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          currentCollege
            ? `Management workspace · ${currentCollege.shortName}`
            : 'Management workspace'
        }
        title={identity ? identity.plural : 'Submission inbox'}
        description={
          identity
            ? identity.longDescription
            : currentCollege
              ? `Review, prioritise and act on every complaint, feedback note and suggestion routed to ${currentCollege.name} teams.`
              : 'Review, prioritise and act on every complaint, feedback note and suggestion across all colleges.'
        }
        actions={
          <Button variant="secondary" icon={Download} onClick={exportInbox} disabled={!filtered.length}>
            Export view
          </Button>
        }
      />

      <Card className="p-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="flex-1">
              <Input
                icon={Search}
                placeholder="Search by reference, title, submitter, category or department…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search submissions"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex">
              <Select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                containerClassName="lg:w-[150px]"
                aria-label="Filter by status"
                options={[
                  { value: 'all', label: 'All statuses' },
                  ...STATUS_OPTIONS.map((option) => ({
                    ...option,
                    label: lockedType ? getStatusLabel(option.value, lockedType) : option.label,
                  })),
                ]}
              />
              <Select
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
                containerClassName="lg:w-[145px]"
                aria-label="Filter by priority"
                options={[{ value: 'all', label: 'All priorities' }, ...PRIORITY_OPTIONS]}
              />
              <Select
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
                containerClassName="col-span-2 sm:col-span-1 lg:w-[180px]"
                aria-label="Filter by department"
                options={[
                  { value: 'all', label: 'All departments' },
                  ...departments.map((dept) => ({ value: dept.id, label: dept.name })),
                ]}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[10.5px] text-ink-400">
              <SlidersHorizontal size={12} />
              Showing {filtered.length} of {scopeTotal} submissions
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                containerClassName="w-[160px]"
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
                  className="inline-flex h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-[11px] font-semibold text-ink-500 transition hover:bg-slate-50 hover:text-ink-800"
                >
                  <X size={12} />
                  Clear
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          {lockedType ? (
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
              {identity.plural} queue
            </p>
          ) : (
            <SegmentedTabs
              value={type}
              onChange={setType}
              tabs={[
                { value: 'all', label: 'All', count: counts.all },
                ...SUBMISSION_TYPES.map((item) => ({
                  value: item.value,
                  label: item.label,
                  count: counts[item.value],
                })),
              ]}
            />
          )}
          <p className="text-[10.5px] font-medium text-ink-400">
            {filtered.length} result{filtered.length === 1 ? '' : 's'}
          </p>
        </div>

        {filtered.length ? (
          <div className="divide-y divide-slate-100">
            {filtered.map((submission) => (
              <SubmissionListItem
                key={submission.id}
                submission={submission}
                to={`/admin/inbox/${submission.id}`}
                showSubmitter
                showAssignee
                variant="ops"
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={InboxIcon}
            title={
              identity && !hasFilters
                ? `No ${identity.plural.toLowerCase()} yet`
                : 'No submissions match these filters'
            }
            description={
              identity && !hasFilters
                ? 'New entries routed to your teams will appear here.'
                : 'Try clearing a filter or searching with a different reference, name or keyword.'
            }
            action={
              hasFilters ? (
                <Button size="sm" variant="secondary" onClick={clearFilters}>
                  Clear all filters
                </Button>
              ) : null
            }
          />
        )}
      </Card>
    </div>
  )
}
