import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FileText, Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { STATUS_OPTIONS, SUBMISSION_TYPES } from '../../lib/constants'
import { sortSubmissions, getStatusLabel } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Card, PageHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input, Select } from '../../components/ui/Field'
import { SegmentedTabs } from '../../components/ui/SegmentedTabs'
import { SubmissionListItem } from '../../components/submissions/SubmissionListItem'

export function MySubmissions() {
  const { currentUser, submissions, departments } = useApp()
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('newest')

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
  }, [searchParams])

  const mine = useMemo(
    () => submissions.filter((item) => item.submittedById === currentUser?.id),
    [submissions, currentUser],
  )

  const counts = useMemo(
    () => ({
      all: mine.length,
      complaint: mine.filter((item) => item.type === 'complaint').length,
      feedback: mine.filter((item) => item.type === 'feedback').length,
      suggestion: mine.filter((item) => item.type === 'suggestion').length,
    }),
    [mine],
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const result = mine.filter((item) => {
      const department = departments.find((dept) => dept.id === item.departmentId)
      const matchesType = type === 'all' || item.type === type
      const matchesStatus = status === 'all' || item.status === status
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.ref.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        department?.name.toLowerCase().includes(query)
      return matchesType && matchesStatus && matchesSearch
    })
    return sortSubmissions(result, sort)
  }, [mine, departments, type, status, search, sort])

  const hasFilters = search || type !== 'all' || status !== 'all' || sort !== 'newest'

  const clearFilters = () => {
    setSearch('')
    setType('all')
    setStatus('all')
    setSort('newest')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Your workspace"
        title="My submissions"
        description="Every complaint, feedback note and suggestion you have shared — with its full status history."
        actions={
          <Link to="/app/complaints/new">
            <Button icon={Plus}>Report an issue</Button>
          </Link>
        }
      />

      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search by title, reference, category or department…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search submissions"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <Select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              containerClassName="sm:w-44"
              aria-label="Filter by status"
              options={[
                { value: 'all', label: 'All statuses' },
                ...STATUS_OPTIONS.map((option) => ({
                  ...option,
                  label: type === 'all' ? option.label : getStatusLabel(option.value, type),
                })),
              ]}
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
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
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
          <div className="flex items-center gap-2 text-[10.5px] font-medium text-ink-400">
            <SlidersHorizontal size={12} />
            {filtered.length} of {mine.length} submission{mine.length === 1 ? '' : 's'}
          </div>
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
            title={mine.length ? 'No submissions match these filters' : 'No submissions yet'}
            description={
              mine.length
                ? 'Try a different type, status or search term to find what you are looking for.'
                : 'Start by reporting an issue or sharing an idea. You can track every update from here.'
            }
            action={
              mine.length ? (
                <Button size="sm" variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Link to="/app/complaints/new">
                  <Button size="sm" icon={Plus}>
                    Report an issue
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
