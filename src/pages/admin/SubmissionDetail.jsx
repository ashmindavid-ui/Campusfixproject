import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  HelpCircle,
  Landmark,
  Lightbulb,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Paperclip,
  Phone,
  Play,
  Save,
  ShieldCheck,
  UserCheck,
  UserRound,
  XCircle,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useToast } from '../../context/ToastContext'
import { TYPE_PATHS } from '../../lib/constants'
import {
  cn,
  formatDate,
  formatDateTime,
  formatDuration,
  formatFileSize,
  getStatus,
  getStatusLabel,
  relativeTime,
} from '../../lib/utils'
import { Avatar } from '../../components/ui/Avatar'
import { PriorityBadge, StatusBadge, TypeBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { Select, Textarea } from '../../components/ui/Field'
import { MessageThread } from '../../components/submissions/MessageThread'
import { StatusStepper } from '../../components/submissions/StatusStepper'
import { Timeline } from '../../components/submissions/Timeline'

export function AdminSubmissionDetail() {
  const { id } = useParams()
  const {
    submissions,
    departments,
    users,
    colleges,
    currentCollege,
    acceptSubmission,
    rejectSubmission,
    requestInfo,
    assignSubmission,
    startProgress,
    resolveSubmission,
    closeSubmission,
  } = useApp()
  const { toast } = useToast()

  const submission = submissions.find((item) => item.id === id)
  const [modal, setModal] = useState(null)
  const [errors, setErrors] = useState({})

  const [acceptDept, setAcceptDept] = useState('')
  const [acceptAssignee, setAcceptAssignee] = useState('')
  const [acceptNote, setAcceptNote] = useState('')
  const [rejectReason, setRejectReason] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [resolveNote, setResolveNote] = useState('')
  const [assignDept, setAssignDept] = useState('')
  const [assignee, setAssignee] = useState('')

  const department = departments.find((dept) => dept.id === submission?.departmentId)
  const college =
    colleges.find((entry) => entry.id === submission?.collegeId) ||
    (currentCollege?.id === submission?.collegeId ? currentCollege : null)
  const submitter = users.find((user) => user.id === submission?.submittedById)
  const statusMeta = submission ? getStatus(submission.status) : null
  const statusLabel = submission ? getStatusLabel(submission.status, submission.type) : ''
  const statusDescription =
    submission?.status === 'rejected' && submission.type !== 'complaint'
      ? submission.type === 'feedback'
        ? 'No further action is planned. The submitter has been given a note.'
        : 'This idea will not be taken forward right now. The submitter has been given the reason.'
      : submission?.status === 'resolved' && submission.type === 'feedback'
        ? 'The team has marked this feedback as addressed.'
        : submission?.status === 'resolved' && submission.type === 'suggestion'
          ? 'The team has marked this suggestion as implemented.'
          : statusMeta?.description
  const sectionPath = submission ? TYPE_PATHS[submission.type] || 'inbox' : 'inbox'
  const actionLabels =
    {
      complaint: {
        accept: 'Accept',
        reject: 'Reject',
        info: 'Request info',
        progress: 'Start progress',
        resolve: 'Mark resolved',
      },
      feedback: {
        accept: 'Acknowledge',
        reject: 'Mark as noted',
        info: 'Request detail',
        progress: 'Start follow-up',
        resolve: 'Mark addressed',
      },
      suggestion: {
        accept: 'Approve',
        reject: 'Do not proceed',
        info: 'Request detail',
        progress: 'Start implementation',
        resolve: 'Mark implemented',
      },
    }[submission?.type] || {
      accept: 'Accept',
      reject: 'Reject',
      info: 'Request info',
      progress: 'Start progress',
      resolve: 'Mark resolved',
    }
  const isComplaintType = submission?.type === 'complaint'
  const isFeedbackType = submission?.type === 'feedback'
  const rejectCopy =
    {
      complaint: {
        title: 'Reject this submission',
        description:
          'The submitter will receive your reason and the case will close. Be specific and respectful.',
        warning:
          'Reject only when the request falls outside campus policy or cannot be actioned. If you need more detail, use “Request info” instead.',
        label: 'Reason for rejection',
        placeholder:
          'Explain why this submission cannot be accepted and what the submitter can do next.',
      },
      feedback: {
        title: 'Mark this feedback as noted',
        description:
          'The submitter will receive your note and the feedback will close. This records that no further action is planned.',
        warning:
          'Use this when the feedback needs no further action. If you need more detail, use “Request detail” instead.',
        label: 'Note to the submitter',
        placeholder: 'Acknowledge the feedback and explain what happens next, if anything.',
      },
      suggestion: {
        title: 'Do not proceed with this suggestion',
        description:
          'The submitter will receive your reason and the suggestion will close. Be clear and constructive.',
        warning:
          'Use this when the idea cannot be taken forward right now. If you need more detail, use “Request detail” instead.',
        label: 'Reason for not proceeding',
        placeholder:
          'Explain why this suggestion will not be taken forward and whether it could be revisited.',
      },
    }[submission?.type] || {
      title: 'Reject this submission',
      description:
        'The submitter will receive your reason and the case will close. Be specific and respectful.',
      warning:
        'Reject only when the request falls outside campus policy or cannot be actioned. If you need more detail, use “Request info” instead.',
      label: 'Reason for rejection',
      placeholder:
        'Explain why this submission cannot be accepted and what the submitter can do next.',
    }
  const canDecide = submission && ['pending', 'under_review', 'info_requested'].includes(submission.status)
  const canProgress = submission?.status === 'accepted'
  const canResolve = submission?.status === 'in_progress'
  const canClose = submission?.status === 'resolved'
  const isClosed = submission && ['closed', 'rejected'].includes(submission.status)

  useEffect(() => {
    if (!submission) return
    setAssignDept(submission.departmentId)
    const dept = departments.find((entry) => entry.id === submission.departmentId)
    setAssignee(submission.assignedTo?.name || dept?.headName || '')
  }, [submission?.id, submission?.departmentId, submission?.assignedTo?.name, departments])

  const getAssignees = (departmentId) => {
    const dept = departments.find((entry) => entry.id === departmentId)
    if (!dept) return []
    const managers = users
      .filter(
        (user) =>
          user.active &&
          user.role === 'management' &&
          (Array.isArray(user.departmentIds) && user.departmentIds.length
            ? user.departmentIds.includes(dept.id)
            : user.departmentId === dept.id || user.department === dept.name),
      )
      .map((user) => user.name)
    return [...new Set([dept.headName, ...managers].filter(Boolean))]
  }

  const assigneeOptions = useMemo(
    () => getAssignees(assignDept).map((name) => ({ value: name, label: name })),
    [assignDept, departments, users],
  )

  const acceptAssigneeOptions = useMemo(
    () => getAssignees(acceptDept).map((name) => ({ value: name, label: name })),
    [acceptDept, departments, users],
  )

  if (!submission) {
    return (
      <Card>
        <EmptyState
          icon={FileText}
          title="Submission not found"
          description="This submission may have been removed, or the reference is incorrect."
          action={
            <Link to="/admin/inbox">
              <Button variant="secondary" icon={ArrowLeft}>
                Back to inbox
              </Button>
            </Link>
          }
        />
      </Card>
    )
  }

  const openAccept = () => {
    const dept = departments.find((entry) => entry.id === submission.departmentId)
    setAcceptDept(submission.departmentId)
    setAcceptAssignee(submission.assignedTo?.name || dept?.headName || '')
    setAcceptNote('')
    setErrors({})
    setModal('accept')
  }

  const openReject = () => {
    setRejectReason('')
    setErrors({})
    setModal('reject')
  }

  const openInfo = () => {
    setInfoMessage(submission.infoRequest || '')
    setErrors({})
    setModal('info')
  }

  const openResolve = () => {
    setResolveNote(submission.resolutionNote || '')
    setErrors({})
    setModal('resolve')
  }

  const handleAccept = async () => {
    if (!acceptDept) {
      setErrors({ accept: 'Choose a department.' })
      return
    }
    if (!acceptAssignee) {
      setErrors({ accept: 'Choose an assignee.' })
      return
    }
    await acceptSubmission(submission.id, {
      departmentId: acceptDept,
      assignee: acceptAssignee,
      note: acceptNote.trim(),
    })
    setModal(null)
  }

  const handleReject = async () => {
    if (rejectReason.trim().length < 10) {
      setErrors({ reject: 'Add a clear reason of at least 10 characters.' })
      return
    }
    await rejectSubmission(submission.id, rejectReason.trim())
    setModal(null)
  }

  const handleInfo = async () => {
    if (infoMessage.trim().length < 10) {
      setErrors({ info: 'Write a specific request of at least 10 characters.' })
      return
    }
    await requestInfo(submission.id, infoMessage.trim())
    setModal(null)
  }

  const handleResolve = async () => {
    if (resolveNote.trim().length < 10) {
      setErrors({ resolve: 'Describe the resolution in at least 10 characters.' })
      return
    }
    await resolveSubmission(submission.id, resolveNote.trim())
    setModal(null)
  }

  const handleAssign = async () => {
    if (!assignDept || !assignee) {
      setErrors({ assign: 'Choose a department and assignee.' })
      return
    }
    await assignSubmission(submission.id, { departmentId: assignDept, assignee })
    setErrors({})
  }

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(submission.ref)
      toast({ title: 'Reference copied', description: submission.ref })
    } catch {
      toast({ title: 'Reference', description: submission.ref, tone: 'info' })
    }
  }

  const assignDirty =
    assignDept !== submission.departmentId ||
    assignee !== (submission.assignedTo?.name || department?.headName || '')

  const resolutionDays =
    submission.resolvedAt
      ? Math.max(
          0,
          (new Date(submission.resolvedAt) - new Date(submission.createdAt)) / (1000 * 60 * 60 * 24),
        )
      : null

  return (
    <div className="space-y-5">
      <Link
        to={`/admin/${sectionPath}`}
        className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-500 transition hover:text-ink-900"
      >
        <ArrowLeft size={13} />
        Back to {sectionPath}
      </Link>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyRef}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wide text-ink-500 transition hover:bg-slate-200 hover:text-ink-800 focus-ring"
              title="Copy reference"
            >
              {submission.ref}
              <Copy size={10} />
            </button>
            <TypeBadge type={submission.type} />
            <PriorityBadge priority={submission.priority} />
            <StatusBadge status={submission.status} type={submission.type} />
          </div>
          <h1 className="mt-3 text-balance text-[24px] font-extrabold leading-tight tracking-[-0.03em] text-ink-950 sm:text-[28px]">
            {submission.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-400">
            <span className="inline-flex items-center gap-1.5">
              {submission.anonymous ? (
                <ShieldCheck size={12} />
              ) : (
                <Avatar name={submitter?.name} size="xs" />
              )}
              {submission.anonymous ? 'Anonymous submitter' : submitter?.name}
            </span>
            <span>·</span>
            <span>{formatDateTime(submission.createdAt)}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Landmark size={11} />
              {college?.shortName || 'College'}
            </span>
            <span>·</span>
            <span>{department?.name}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-[10px] font-medium text-ink-400 sm:block">
            Last updated {relativeTime(submission.updatedAt)}
          </span>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Card className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
                    statusMeta.badge,
                  )}
                >
                  <span className={cn('h-2.5 w-2.5 rounded-full', statusMeta.dot)} />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[12.5px] font-bold text-ink-900">{statusLabel}</p>
                    {isClosed ? (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-ink-400">
                        No action required
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 max-w-xl text-[11px] leading-relaxed text-ink-400">
                    {statusDescription}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {canDecide ? (
                  <>
                    <Button size="sm" icon={CheckCircle2} onClick={openAccept}>
                      {actionLabels.accept}
                    </Button>
                    <Button size="sm" variant="secondary" icon={HelpCircle} onClick={openInfo}>
                      {actionLabels.info}
                    </Button>
                    <Button size="sm" variant="dangerSoft" icon={XCircle} onClick={openReject}>
                      {actionLabels.reject}
                    </Button>
                  </>
                ) : null}
                {canProgress ? (
                  <>
                    <Button size="sm" icon={Play} onClick={async () => { await startProgress(submission.id) }}>
                      {actionLabels.progress}
                    </Button>
                    <Button size="sm" variant="secondary" icon={HelpCircle} onClick={openInfo}>
                      {actionLabels.info}
                    </Button>
                  </>
                ) : null}
                {canResolve ? (
                  <>
                    <Button size="sm" variant="success" icon={BadgeCheck} onClick={openResolve}>
                      {actionLabels.resolve}
                    </Button>
                    <Button size="sm" variant="secondary" icon={HelpCircle} onClick={openInfo}>
                      {actionLabels.info}
                    </Button>
                  </>
                ) : null}
                {canClose ? (
                  <Button size="sm" icon={Lock} onClick={() => setModal('close')}>
                    Close case
                  </Button>
                ) : null}
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
                  Workflow
                </p>
                <h2 className="mt-1 text-[14px] font-bold text-ink-900">Case progress</h2>
              </div>
              <div className="flex items-center gap-2">
                {resolutionDays !== null ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[9.5px] font-bold text-emerald-700">
                    <Clock size={10} />
                    {submission.type === 'feedback'
                      ? 'Addressed in'
                      : submission.type === 'suggestion'
                        ? 'Implemented in'
                        : 'Resolved in'}{' '}
                    {formatDuration(resolutionDays)}
                  </span>
                ) : null}
                <StatusBadge status={submission.status} type={submission.type} />
              </div>
            </div>
            <div className="mt-5">
              <StatusStepper status={submission.status} type={submission.type} />
            </div>

            {submission.infoRequest && submission.status === 'info_requested' ? (
              <div className="mt-5 rounded-xl border border-orange-200 bg-orange-50/70 p-4">
                <div className="flex items-center gap-2 text-orange-700">
                  <HelpCircle size={14} />
                  <p className="text-[11px] font-bold">Information requested from the submitter</p>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-orange-900/80">
                  {submission.infoRequest}
                </p>
              </div>
            ) : null}

            {submission.rejectionReason ? (
              <div
                className={cn(
                  'mt-5 rounded-xl border p-4',
                  isComplaintType
                    ? 'border-rose-200 bg-rose-50/70'
                    : 'border-slate-200 bg-slate-50/70',
                )}
              >
                <div
                  className={cn(
                    'flex items-center gap-2',
                    isComplaintType ? 'text-rose-700' : 'text-ink-600',
                  )}
                >
                  {isComplaintType ? (
                    <XCircle size={14} />
                  ) : isFeedbackType ? (
                    <MessageSquare size={14} />
                  ) : (
                    <Lightbulb size={14} />
                  )}
                  <p className="text-[11px] font-bold">
                    {isComplaintType
                      ? 'Rejection reason'
                      : isFeedbackType
                        ? 'Response note'
                        : 'Decision note'}
                  </p>
                </div>
                <p
                  className={cn(
                    'mt-1.5 text-[11.5px] leading-relaxed',
                    isComplaintType ? 'text-rose-900/80' : 'text-ink-600',
                  )}
                >
                  {submission.rejectionReason}
                </p>
              </div>
            ) : null}

            {submission.resolutionNote ? (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-center gap-2 text-emerald-700">
                  <BadgeCheck size={14} />
                  <p className="text-[11px] font-bold">
                    {isFeedbackType
                      ? 'How it was addressed'
                      : submission.type === 'suggestion'
                        ? 'Implementation summary'
                        : 'Resolution summary'}
                  </p>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-emerald-900/80">
                  {submission.resolutionNote}
                </p>
              </div>
            ) : null}
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
                  Submitted content
                </p>
                <h2 className="mt-1 text-[14px] font-bold text-ink-900">
                  {submission.type === 'feedback'
                    ? 'The experience described'
                    : submission.type === 'suggestion'
                      ? 'The idea and the problem'
                      : 'What was reported'}
                </h2>
              </div>
              <TypeBadge type={submission.type} />
            </div>

            {submission.type === 'complaint' && submission.location ? (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/50 px-3.5 py-3">
                <MapPin size={14} className="mt-0.5 shrink-0 text-blue-600" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-blue-700/70">
                    Affected location
                  </p>
                  <p className="mt-0.5 text-[11.5px] font-semibold text-ink-700">{submission.location}</p>
                </div>
              </div>
            ) : null}

            {submission.type === 'feedback' ? (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {submission.service ? (
                  <div className="flex items-start gap-2.5 rounded-xl border border-violet-100 bg-violet-50/50 px-3.5 py-3">
                    <MessageSquare size={14} className="mt-0.5 shrink-0 text-violet-600" />
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-violet-700/70">
                        Service or facility
                      </p>
                      <p className="mt-0.5 text-[11.5px] font-semibold text-ink-700">
                        {submission.service}
                      </p>
                    </div>
                  </div>
                ) : null}
                {submission.experienceRating ? (
                  <div className="rounded-xl border border-violet-100 bg-violet-50/50 px-3.5 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-violet-700/70">
                      Experience rating
                    </p>
                    <p className="mt-1 text-[13px] font-bold text-violet-800">
                      {submission.experienceRating} / 5
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            <p className="mt-4 whitespace-pre-line text-[13px] leading-relaxed text-ink-600">
              {submission.description}
            </p>

            {submission.type === 'suggestion' && submission.proposedSolution ? (
              <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5">
                <div className="flex items-center gap-1.5 text-emerald-700">
                  <Lightbulb size={13} />
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em]">Proposed solution</p>
                </div>
                <p className="mt-1.5 whitespace-pre-line text-[12px] leading-relaxed text-ink-600">
                  {submission.proposedSolution}
                </p>
              </div>
            ) : null}

            {submission.type === 'suggestion' && submission.expectedBenefits ? (
              <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-400">
                  Expected benefits
                </p>
                <p className="mt-1.5 whitespace-pre-line text-[12px] leading-relaxed text-ink-600">
                  {submission.expectedBenefits}
                </p>
              </div>
            ) : null}

            <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetaItem label="College" value={college?.shortName || college?.name} />
              <MetaItem
                label={submission.type === 'suggestion' ? 'Area' : 'Category'}
                value={submission.category}
              />
              <MetaItem label="Department" value={department?.name} />
              <MetaItem
                label="Assigned to"
                value={submission.assignedTo?.name || 'Unassigned'}
              />
            </div>

            {submission.attachments?.length ? (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-ink-400">
                  Attachments
                </p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {submission.attachments.map((file) => (
                    <li
                      key={file.name}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-2"
                    >
                      <Paperclip size={12} className="text-ink-400" />
                      <span className="text-[10.5px] font-semibold text-ink-600">{file.name}</span>
                      <span className="text-[9.5px] text-ink-400">{formatFileSize(file.size)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Card>

          <MessageThread
            submission={submission}
            allowInternal
            canReply={!['closed', 'rejected'].includes(submission.status)}
            disabledMessage="This case is closed. Internal notes and the conversation remain available above."
          />
        </div>

        <aside className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
                  Assignment
                </p>
                <h2 className="mt-1 text-[13px] font-bold text-ink-900">Who owns this?</h2>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-ink-500">
                <UserCheck size={15} />
              </span>
            </div>

            {isClosed ? (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Avatar name={submission.assignedTo?.name || department?.headName} size="sm" />
                  <div>
                    <p className="text-[11.5px] font-bold text-ink-800">
                      {submission.assignedTo?.name || 'Unassigned'}
                    </p>
                    <p className="text-[10px] text-ink-400">{department?.name}</p>
                  </div>
                </div>
                <p className="mt-2 text-[10px] text-ink-400">
                  This case is closed. Assignment is read-only.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <Select
                  label="Department"
                  value={assignDept}
                  onChange={(event) => {
                    const nextDept = departments.find((entry) => entry.id === event.target.value)
                    setAssignDept(event.target.value)
                    setAssignee(nextDept?.headName || '')
                    setErrors({})
                  }}
                  options={departments.map((dept) => ({ value: dept.id, label: dept.name }))}
                />
                <Select
                  label="Assignee"
                  value={assignee}
                  onChange={(event) => setAssignee(event.target.value)}
                  options={assigneeOptions}
                  placeholder="Select an assignee"
                />
                {errors.assign ? (
                  <p className="text-[10.5px] font-medium text-rose-600">{errors.assign}</p>
                ) : null}
                <Button
                  size="sm"
                  variant={assignDirty ? 'primary' : 'secondary'}
                  className="w-full"
                  icon={Save}
                  onClick={handleAssign}
                  disabled={!assignDirty}
                >
                  {assignDirty ? 'Save assignment' : 'Assignment saved'}
                </Button>
              </div>
            )}

            <div className="mt-4 flex items-start gap-2 border-t border-slate-100 pt-3">
              <Avatar name={submission.assignedTo?.name || department?.headName} size="sm" />
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold text-ink-700">
                  {submission.assignedTo?.name || department?.headName}
                </p>
                <p className="truncate text-[9.5px] text-ink-400">{department?.email}</p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
              Submitter
            </p>
            {submission.anonymous ? (
              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500">
                  <ShieldCheck size={16} />
                </span>
                <div>
                  <p className="text-[11.5px] font-bold text-ink-800">Anonymous submitter</p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-ink-400">
                    Identity is hidden for this submission. You can still reply through the conversation.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={submitter?.name} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-bold text-ink-900">{submitter?.name}</p>
                    <p className="truncate text-[10px] text-ink-400">{submitter?.title}</p>
                  </div>
                </div>
                <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                  <SubmitterLine icon={Mail} value={submitter?.email} href={`mailto:${submitter?.email}`} />
                  <SubmitterLine icon={Phone} value={submitter?.phone || 'Not provided'} />
                  <SubmitterLine icon={UserRound} value={submitter?.identifier} />
                  <SubmitterLine icon={Landmark} value={college?.name || 'College not assigned'} />
                  <SubmitterLine icon={Building2} value={submitter?.department} />
                </div>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">Details</p>
            <dl className="mt-3 space-y-2.5">
              <DetailLine label="Reference" value={submission.ref} mono />
              <DetailLine label="College" value={college?.name || '—'} />
              <DetailLine label="Type" value={<TypeBadge type={submission.type} />} />
              <DetailLine label="Submitted" value={formatDate(submission.createdAt)} />
              <DetailLine label="Last update" value={formatDate(submission.updatedAt)} />
              <DetailLine label="Priority" value={<PriorityBadge priority={submission.priority} />} />
              <DetailLine label="Category" value={submission.category} />
              {submission.closedAt ? (
                <DetailLine label="Closed" value={formatDate(submission.closedAt)} />
              ) : null}
            </dl>
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
              <Clock size={12} className="mt-0.5 shrink-0 text-ink-400" />
              <p className="text-[10px] leading-relaxed text-ink-400">
                Received {relativeTime(submission.createdAt)} · {submission.timeline.length} timeline
                events
              </p>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
                Activity timeline
              </p>
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-ink-500">
                {submission.timeline.length}
              </span>
            </div>
            <div className="scrollbar-thin mt-4 max-h-[520px] overflow-y-auto pr-1">
              <Timeline events={submission.timeline} showInternal />
            </div>
          </Card>
        </aside>
      </div>

      <Modal
        open={modal === 'accept'}
        onClose={() => setModal(null)}
        title={
          isComplaintType
            ? 'Accept this submission'
            : isFeedbackType
              ? 'Acknowledge this feedback'
              : 'Approve this suggestion'
        }
        description={
          isComplaintType
            ? 'Route it to the right department and assign an owner. The submitter will be notified.'
            : isFeedbackType
              ? 'Record that this feedback has been reviewed and assign a team to respond. The submitter will be notified.'
              : 'Approve the idea and assign an owner to plan implementation. The submitter will be notified.'
        }
        icon={CheckCircle2}
        iconTone={isFeedbackType ? 'bg-violet-50 text-violet-600' : 'bg-emerald-50 text-emerald-600'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              Cancel
            </Button>
            <Button icon={CheckCircle2} onClick={handleAccept}>
              {actionLabels.accept} &amp; assign
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink-400">
              {submission.ref}
            </p>
            <p className="mt-1 text-[12.5px] font-bold text-ink-900">{submission.title}</p>
          </div>
          <Select
            label="Department"
            value={acceptDept}
            onChange={(event) => {
              const dept = departments.find((entry) => entry.id === event.target.value)
              setAcceptDept(event.target.value)
              setAcceptAssignee(dept?.headName || '')
            }}
            options={departments.map((dept) => ({ value: dept.id, label: dept.name }))}
          />
          <Select
            label="Assignee"
            value={acceptAssignee}
            onChange={(event) => setAcceptAssignee(event.target.value)}
            options={acceptAssigneeOptions}
            placeholder="Choose an assignee"
          />
          <Textarea
            label="Note to the submitter (optional)"
            rows={3}
            value={acceptNote}
            onChange={(event) => setAcceptNote(event.target.value)}
            placeholder="e.g. We have reviewed this and will begin work tomorrow morning."
          />
          {errors.accept ? (
            <p className="text-[11px] font-medium text-rose-600">{errors.accept}</p>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={modal === 'reject'}
        onClose={() => setModal(null)}
        title={rejectCopy.title}
        description={rejectCopy.description}
        icon={isComplaintType ? XCircle : isFeedbackType ? MessageSquare : Lightbulb}
        iconTone={isComplaintType ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              Cancel
            </Button>
            <Button
              variant={isComplaintType ? 'danger' : 'secondary'}
              icon={isComplaintType ? XCircle : isFeedbackType ? MessageSquare : Lightbulb}
              onClick={handleReject}
            >
              {actionLabels.reject}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div
            className={cn(
              'rounded-xl border px-3.5 py-3 text-[11px] leading-relaxed',
              isComplaintType
                ? 'border-rose-200 bg-rose-50/60 text-rose-800'
                : 'border-slate-200 bg-slate-50/70 text-ink-600',
            )}
          >
            {rejectCopy.warning}
          </div>
          <Textarea
            label={rejectCopy.label}
            rows={4}
            value={rejectReason}
            onChange={(event) => {
              setRejectReason(event.target.value)
              setErrors({})
            }}
            placeholder={rejectCopy.placeholder}
            error={errors.reject}
            required
          />
        </div>
      </Modal>

      <Modal
        open={modal === 'info'}
        onClose={() => setModal(null)}
        title="Request more information"
        description="The submission moves back to the submitter. They will see your message and can reply."
        icon={HelpCircle}
        iconTone="bg-orange-50 text-orange-600"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              Cancel
            </Button>
            <Button icon={MessageSquare} onClick={handleInfo}>
              Send request
            </Button>
          </>
        }
      >
        <Textarea
          label="What do you need from the submitter?"
          rows={4}
          value={infoMessage}
          onChange={(event) => {
            setInfoMessage(event.target.value)
            setErrors({})
          }}
          placeholder="e.g. Please share the room number and a photo of the damaged fixture."
          error={errors.info}
          required
        />
      </Modal>

      <Modal
        open={modal === 'resolve'}
        onClose={() => setModal(null)}
        title={
          isComplaintType
            ? 'Mark as resolved'
            : isFeedbackType
              ? 'Mark this feedback as addressed'
              : 'Mark this suggestion as implemented'
        }
        description={
          isComplaintType
            ? 'Summarise what was fixed. The submitter will be asked to confirm and close the case.'
            : isFeedbackType
              ? 'Summarise how the feedback was addressed. The submitter will be asked to confirm and close the case.'
              : 'Summarise what was implemented. The submitter will be asked to confirm and close the case.'
        }
        icon={BadgeCheck}
        iconTone="bg-emerald-50 text-emerald-600"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              Cancel
            </Button>
            <Button variant="success" icon={BadgeCheck} onClick={handleResolve}>
              {actionLabels.resolve}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Textarea
            label={
              isComplaintType
                ? 'Resolution summary'
                : isFeedbackType
                  ? 'How it was addressed'
                  : 'Implementation summary'
            }
            rows={4}
            value={resolveNote}
            onChange={(event) => {
              setResolveNote(event.target.value)
              setErrors({})
            }}
            placeholder={
              isComplaintType
                ? 'Describe what was done, by whom and anything the submitter should know.'
                : isFeedbackType
                  ? 'Describe how the team responded and anything the submitter should know.'
                  : 'Describe what was implemented, by whom and anything the submitter should know.'
            }
            error={errors.resolve}
            required
          />
          <div className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2.5">
            <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-600" />
            <p className="text-[10.5px] leading-relaxed text-emerald-800">
              The submitter will receive a notification. Once they confirm, the case moves to Closed.
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={modal === 'close'}
        onClose={() => setModal(null)}
        title="Close this case?"
        description="Closing is final for this submission. The submitter will be notified and the full timeline remains available."
        icon={Lock}
        iconTone="bg-slate-100 text-slate-600"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              Keep open
            </Button>
            <Button
              icon={Lock}
              onClick={async () => {
                await closeSubmission(submission.id)
                setModal(null)
              }}
            >
              Close case
            </Button>
          </>
        }
      >
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink-400">
            {submission.ref}
          </p>
          <p className="mt-1 text-[12.5px] font-bold text-ink-900">{submission.title}</p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink-500">
            {submission.resolutionNote || 'No resolution summary recorded.'}
          </p>
        </div>
      </Modal>
    </div>
  )
}

function MetaItem({ label, value }) {
  return (
    <div>
      <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-ink-400">{label}</p>
      <p className="mt-0.5 text-[11px] font-semibold text-ink-700">{value || '—'}</p>
    </div>
  )
}

function SubmitterLine({ icon: Icon, value, href }) {
  if (!value) return null
  return (
    <div className="flex items-center gap-2 text-[10px] text-ink-500">
      <Icon size={11} className="shrink-0 text-ink-400" />
      {href ? (
        <a href={href} className="truncate transition hover:text-brand-600">
          {value}
        </a>
      ) : (
        <span className="truncate">{value}</span>
      )}
    </div>
  )
}

function DetailLine({ label, value, mono = false }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-50 pb-2 last:border-0 last:pb-0">
      <dt className="shrink-0 text-[10px] font-medium text-ink-400">{label}</dt>
      <dd
        className={cn(
          'text-right text-[10px] font-semibold text-ink-700',
          mono && 'font-mono uppercase tracking-wide',
        )}
      >
        {value}
      </dd>
    </div>
  )
}
