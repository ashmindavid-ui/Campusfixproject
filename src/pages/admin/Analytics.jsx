import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Download,
  Inbox,
  MessageSquare,
  Star,
  Timer,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useToast } from '../../context/ToastContext'
import { MANAGEMENT_ROLES, OPEN_STATUSES, STATUS_META, SUBMISSION_TYPES } from '../../lib/constants'
import {
  cn,
  daysBetween,
  downloadCSV,
  formatDuration,
  formatShortDate,
} from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Card, PageHeader, SectionHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { SegmentedTabs } from '../../components/ui/SegmentedTabs'
import { StatCard } from '../../components/ui/StatCard'
import { ChartTooltip, DonutLegend } from '../../components/charts/ChartTooltip'
import { typeIcons } from '../../components/submissions/meta'

const DAY = 24 * 60 * 60 * 1000

const statusColors = {
  pending: '#f59e0b',
  under_review: '#0ea5e9',
  info_requested: '#f97316',
  accepted: '#6366f1',
  in_progress: '#1d64f0',
  resolved: '#10b981',
  closed: '#94a3b8',
  rejected: '#f43f5e',
}

const typeColors = {
  complaint: '#2563eb',
  feedback: '#7c3aed',
  suggestion: '#059669',
}

const typeSoft = {
  complaint: 'bg-blue-50 text-blue-600',
  feedback: 'bg-violet-50 text-violet-600',
  suggestion: 'bg-emerald-50 text-emerald-600',
}

const categoryPalette = ['#1d64f0', '#7c3aed', '#059669', '#f59e0b', '#0ea5e9', '#f43f5e', '#6366f1']

const periodOptions = [
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 'all', label: 'All time' },
]

function periodLabel(period) {
  return period === 'all' ? 'All time' : `Last ${period} days`
}

export function Analytics() {
  const { submissions, departments, users, colleges, currentCollege } = useApp()
  const { toast } = useToast()
  const [period, setPeriod] = useState(30)
  const [now] = useState(() => new Date())

  const filtered = useMemo(() => {
    if (period === 'all') return submissions
    const cutoff = now.getTime() - period * DAY
    return submissions.filter((item) => new Date(item.createdAt).getTime() >= cutoff)
  }, [submissions, period, now])

  const completed = useMemo(
    () => filtered.filter((item) => ['resolved', 'closed'].includes(item.status)),
    [filtered],
  )
  const open = useMemo(
    () => filtered.filter((item) => OPEN_STATUSES.includes(item.status)),
    [filtered],
  )
  const rated = useMemo(() => filtered.filter((item) => item.rating), [filtered])
  const timed = useMemo(() => completed.filter((item) => item.resolvedAt), [completed])

  const resolutionRate = filtered.length ? Math.round((completed.length / filtered.length) * 100) : 0
  const avgResolution = timed.length
    ? timed.reduce((sum, item) => sum + daysBetween(item.createdAt, item.resolvedAt), 0) / timed.length
    : null
  const avgRating = rated.length
    ? rated.reduce((sum, item) => sum + item.rating.score, 0) / rated.length
    : null

  const typeCounts = useMemo(
    () =>
      SUBMISSION_TYPES.map((type) => {
        const count = filtered.filter((item) => item.type === type.value).length
        return {
          ...type,
          count,
          percent: filtered.length ? Math.round((count / filtered.length) * 100) : 0,
        }
      }),
    [filtered],
  )

  const trend = useMemo(() => {
    const buckets =
      period === 'all'
        ? Array.from({ length: 6 }, (_, index) => {
            const start = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
            const end = new Date(now.getFullYear(), now.getMonth() - (5 - index) + 1, 1)
            return {
              start,
              end,
              label: start.toLocaleDateString('en-US', { month: 'short' }),
            }
          })
        : Array.from({ length: 6 }, (_, index) => {
            const span = period / 6
            const start = new Date(now.getTime() - (6 - index) * span * DAY)
            const end = new Date(now.getTime() - (5 - index) * span * DAY)
            return { start, end, label: formatShortDate(start) }
          })

    return buckets.map((bucket) => ({
      label: bucket.label,
      created: submissions.filter((item) => {
        const date = new Date(item.createdAt)
        return date >= bucket.start && date < bucket.end
      }).length,
      resolved: submissions.filter((item) => {
        if (!item.resolvedAt) return false
        const date = new Date(item.resolvedAt)
        return date >= bucket.start && date < bucket.end
      }).length,
    }))
  }, [submissions, period, now])

  const statusData = useMemo(
    () =>
      Object.entries(STATUS_META)
        .map(([status, meta]) => ({
          name: meta.short,
          value: filtered.filter((item) => item.status === status).length,
          color: statusColors[status],
        }))
        .filter((item) => item.value > 0),
    [filtered],
  )

  const categoryData = useMemo(() => {
    const counts = new Map()
    filtered.forEach((item) => {
      counts.set(item.category, (counts.get(item.category) || 0) + 1)
    })
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([name, value], index) => ({
        name,
        value,
        color: categoryPalette[index % categoryPalette.length],
      }))
  }, [filtered])

  const departmentRows = useMemo(
    () =>
      departments
        .map((department) => {
          const items = filtered.filter((item) => item.departmentId === department.id)
          const done = items.filter((item) => ['resolved', 'closed'].includes(item.status))
          const measured = done.filter((item) => item.resolvedAt)
          const ratings = items.filter((item) => item.rating)
          return {
            department,
            total: items.length,
            open: items.filter((item) => OPEN_STATUSES.includes(item.status)).length,
            resolved: done.length,
            rate: items.length ? Math.round((done.length / items.length) * 100) : 0,
            avg: measured.length
              ? measured.reduce(
                  (sum, item) => sum + daysBetween(item.createdAt, item.resolvedAt),
                  0,
                ) / measured.length
              : null,
            rating: ratings.length
              ? ratings.reduce((sum, item) => sum + item.rating.score, 0) / ratings.length
              : null,
          }
        })
        .filter((row) => row.total > 0 || row.department.active)
        .sort((a, b) => b.total - a.total),
    [departments, filtered],
  )

  const exportReport = () => {
    const rows = departmentRows.map((row) => [
      colleges.find((college) => college.id === row.department.collegeId)?.shortName || '—',
      row.department.name,
      row.department.code,
      row.total,
      row.open,
      row.resolved,
      `${row.rate}%`,
      row.avg !== null ? formatDuration(row.avg) : '—',
      row.rating !== null ? row.rating.toFixed(1) : '—',
    ])
    downloadCSV(
      `campusfix-analytics-${String(period)}.csv`,
      [
        'College',
        'Department',
        'Code',
        'Submissions',
        'Open',
        'Resolved',
        'Resolution rate',
        'Avg. resolution',
        'Avg. rating',
      ],
      rows,
    )
    toast({
      title: 'Analytics exported',
      description: `${periodLabel(period)} · ${departmentRows.length} departments included.`,
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        description={
          currentCollege
            ? `Understand demand, resolution performance and satisfaction across ${currentCollege.name} departments.`
            : 'Understand demand, resolution performance and satisfaction across every college and department.'
        }
        actions={
          <>
            <SegmentedTabs value={period} onChange={setPeriod} tabs={periodOptions} />
            <Button variant="secondary" icon={Download} onClick={exportReport}>
              Export report
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Submissions"
          value={filtered.length}
          icon={Inbox}
          tone="brand"
          helper={`${open.length} still open in this period`}
        />
        <StatCard
          label="Resolution rate"
          value={`${resolutionRate}%`}
          icon={CheckCircle2}
          tone="emerald"
          helper={`${completed.length} of ${filtered.length} cases completed`}
        />
        <StatCard
          label="Avg. resolution"
          value={avgResolution !== null ? formatDuration(avgResolution) : '—'}
          icon={Timer}
          tone="violet"
          helper={`${timed.length} resolved cases measured`}
        />
        <StatCard
          label="Satisfaction"
          value={avgRating !== null ? avgRating.toFixed(1) : '—'}
          icon={Star}
          tone="amber"
          helper={`${rated.length} rating${rated.length === 1 ? '' : 's'} received`}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="p-5">
          <SectionHeader
            title="Submission flow"
            description="New submissions compared with cases resolved over the selected period."
          />
          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsCreated" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1d64f0" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#1d64f0" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="analyticsResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#cbd5e1', strokeDasharray: '3 3' }} />
                <Area
                  type="monotone"
                  dataKey="created"
                  name="Submitted"
                  stroke="#1d64f0"
                  strokeWidth={2}
                  fill="url(#analyticsCreated)"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#analyticsResolved)"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center gap-5 border-t border-slate-100 pt-3 text-[10.5px] font-medium text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-brand-600" />
              Submitted
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Resolved
            </span>
            <span className="ml-auto text-ink-400">{periodLabel(period)}</span>
          </div>
        </Card>

        <Card className="p-5">
          <SectionHeader title="Status mix" description="Where submissions currently sit." />
          {statusData.length ? (
            <>
              <div className="relative mx-auto mt-3 h-[180px] w-full max-w-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={54}
                      outerRadius={78}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {statusData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[22px] font-bold leading-none tracking-tight text-ink-900">
                    {filtered.length}
                  </span>
                  <span className="mt-1 text-[9px] font-medium text-ink-400">in period</span>
                </div>
              </div>
              <DonutLegend data={statusData} className="mt-2" />
            </>
          ) : (
            <EmptyState
              icon={BarChart3}
              compact
              title="No submissions in this period"
              description="Choose a wider date range to see the status mix."
            />
          )}
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Card className="p-5">
          <SectionHeader
            title="Top categories"
            description="The issue categories generating the most submissions."
          />
          {categoryData.length ? (
            <div className="mt-4 h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                  barCategoryGap={10}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={148}
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="value" name="Submissions" radius={[0, 6, 6, 0]} barSize={14}>
                    {categoryData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon={BarChart3}
              compact
              title="No category data"
              description="Categories will appear once submissions are received in this period."
            />
          )}
        </Card>

        <Card className="p-5">
          <SectionHeader
            title="Submission types"
            description="How people are using CampusFix in this period."
          />
          <div className="mt-5 space-y-5">
            {typeCounts.map((type) => {
              const Icon = typeIcons[type.value]
              return (
                <div key={type.value}>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                        typeSoft[type.value],
                      )}
                    >
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-[12px] font-bold text-ink-800">{type.label}</p>
                        <p className="text-[11px] font-semibold text-ink-500">
                          {type.count}
                          <span className="ml-1 text-[10px] font-medium text-ink-400">
                            ({type.percent}%)
                          </span>
                        </p>
                      </div>
                      <p className="mt-0.5 text-[10px] text-ink-400">{type.description}</p>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${type.percent}%`, backgroundColor: typeColors[type.value] }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-6 rounded-xl border border-brand-200/60 bg-brand-50/60 p-4">
            <div className="flex items-center gap-2 text-brand-700">
              <MessageSquare size={14} />
              <p className="text-[11px] font-bold">Resolution insight</p>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-brand-800/75">
              {resolutionRate >= 70
                ? `The campus team is closing ${resolutionRate}% of submissions received in this period — above the 70% healthy benchmark.`
                : resolutionRate >= 40
                  ? `${resolutionRate}% of submissions from this period are complete. The remaining ${open.length} open cases need attention.`
                  : `Only ${resolutionRate}% of submissions from this period are complete. Prioritise the ${open.length} open cases to improve turnaround.`}
            </p>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <SectionHeader
            title="Department performance"
            description={`Resolution workload for ${periodLabel(period).toLowerCase()}, ordered by submission volume.`}
            action={
              <Link
                to="/admin/inbox"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
              >
                Open inbox
                <ArrowRight size={12} />
              </Link>
            }
          />
        </div>

        {departmentRows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead className="bg-slate-50/70 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-400">
                <tr>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-4 py-3 text-right">Submissions</th>
                  <th className="px-4 py-3 text-right">Open</th>
                  <th className="px-4 py-3 text-right">Resolved</th>
                  <th className="px-4 py-3">Resolution rate</th>
                  <th className="px-4 py-3 text-right">Avg. time</th>
                  <th className="px-4 py-3 text-right">Rating</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {departmentRows.map((row) => (
                  <tr key={row.department.id} className="transition hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-bold text-ink-500">
                          {row.department.code}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-bold text-ink-800">
                            {row.department.name}
                          </p>
                          <p className="text-[10px] text-ink-400">
                            {
                              users.filter(
                                (user) =>
                                  MANAGEMENT_ROLES.includes(user.role) &&
                                  user.department === row.department.name,
                              ).length
                            }{' '}
                            linked people
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right text-[12px] font-bold text-ink-800">
                      {row.total}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[12px] text-ink-500">{row.open}</td>
                    <td className="px-4 py-3.5 text-right text-[12px] text-ink-500">
                      {row.resolved}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-brand-500"
                            style={{ width: `${row.rate}%` }}
                          />
                        </div>
                        <span className="w-8 text-[10.5px] font-semibold text-ink-500">
                          {row.rate}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right text-[11px] text-ink-500">
                      {row.avg !== null ? formatDuration(row.avg) : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[11px] text-ink-500">
                      {row.rating !== null ? `${row.rating.toFixed(1)} / 5` : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/admin/inbox?department=${row.department.id}`}
                        className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-brand-600 hover:text-brand-700"
                      >
                        View
                        <ArrowRight size={11} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={BarChart3}
            title="No department data in this period"
            description="Choose a wider date range to compare departments."
          />
        )}
      </Card>
    </div>
  )
}
