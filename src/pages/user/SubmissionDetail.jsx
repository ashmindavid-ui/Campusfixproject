import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  HelpCircle,
  Lightbulb,
  MapPin,
  MessageSquare,
  Paperclip,
  Plus,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useToast } from '../../context/ToastContext'
import { TYPE_PATHS } from '../../lib/constants'
import {
  cn,
  daysBetween,
  formatDate,
  formatDateTime,
  formatDuration,
  formatFileSize,
  getStatus,
  getStatusLabel,
} from '../../lib/utils'
import { Avatar } from '../../components/ui/Avatar'
import { PriorityBadge, StatusBadge, TypeBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { Stars } from '../../components/ui/Stars'
import { MessageThread } from '../../components/submissions/MessageThread'
import { StatusStepper } from '../../components/submissions/StatusStepper'
import { Timeline } from '../../components/submissions/Timeline'

export function UserSubmissionDetail() {
  const { id } = useParams()
  const {
    submissions,
    departments,
    users,
    colleges,
    currentCollege,
    currentUser,
    userCloseSubmission,
  } = useApp()
  const { toast } = useToast()
  const [closeOpen, setCloseOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')

  const submission = submissions.find((item) => item.id === id)
  const isMine = submission && submission.submittedById === currentUser?.id

  if (!submission || !isMine) {
    return (
      <Card>
        <EmptyState
          icon={FileText}
          title="Submission not found"
          description="This submission does not exist or does not belong to your account."
          action={
            <Link to="/app/submissions">
              <Button variant="secondary" icon={ArrowLeft}>
                Back to my submissions
              </Button>
            </Link>
          }
        />
      </Card>
    )
  }

  const department = departments.find((dept) => dept.id === submission.departmentId)
  const college =
    colleges.find((entry) => entry.id === submission.collegeId) ||
    (currentCollege?.id === submission.collegeId ? currentCollege : null)
  const submitter = users.find((user) => user.id === submission.submittedById)
  const statusMeta = getStatus(submission.status)
  const statusLabel = getStatusLabel(submission.status, submission.type)
  const statusDescription =
    submission.status === 'rejected' && submission.type !== 'complaint'
      ? submission.type === 'feedback'
        ? 'No further action is planned. The team has shared a note with you.'
        : 'This idea will not be taken forward right now. The team has explained why.'
      : submission.status === 'resolved' && submission.type === 'feedback'
        ? 'The team has marked this feedback as addressed.'
        : submission.status === 'resolved' && submission.type === 'suggestion'
          ? 'The team has marked this suggestion as implemented.'
          : statusMeta.description
  const sectionPath = TYPE_PATHS[submission.type] || 'submissions'
  const canReply = !['closed', 'rejected'].includes(submission.status)
  const resolutionDays =
    submission.resolvedAt && daysBetween(submission.createdAt, submission.resolvedAt)

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(submission.ref)
      toast({ title: 'Reference copied', description: submission.ref })
    } catch {
      toast({ title: 'Reference', description: submission.ref, tone: 'info' })
    }
  }

  const handleClose = () => {
    userCloseSubmission(submission.id, { score: rating, comment: comment.trim() })
    setCloseOpen(false)
    setComment('')
  }

  return (
    <div className="space-y-5">
      <Link
        to={`/app/${sectionPath}`}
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
          <p className="mt-1.5 text-[11.5px] text-ink-400">
            Submitted {formatDateTime(submission.createdAt)} · {college?.shortName || college?.name} ·{' '}
            {department?.name}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link to={`/app/${sectionPath}/new`}>
            <Button variant="secondary" size="sm" icon={Plus}>
              New submission
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
                  Progress
                </p>
                <p className="mt-1 text-[14px] font-bold text-ink-900">{statusLabel}</p>
                <p className="mt-0.5 text-[11.5px] text-ink-400">{statusDescription}</p>
              </div>
              <StatusBadge status={submission.status} type={submission.type} />
            </div>

            <div className="mt-6">
              <StatusStepper status={submission.status} type={submission.type} />
            </div>

            {submission.status === 'info_requested' ? (
              <div className="mt-5 rounded-xl border border-orange-200 bg-orange-50/70 p-4">
                <div className="flex items-center gap-2 text-orange-700">
                  <AlertCircle size={15} />
                  <p className="text-[11.5px] font-bold">The team needs more information</p>
                </div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-orange-900/80">
                  {submission.infoRequest}
                </p>
                <a
                  href="#conversation"
                  className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-orange-700 underline underline-offset-4"
                >
                  Reply in the conversation
                  <ArrowRight size={11} />
                </a>
              </div>
            ) : null}

            {submission.status === 'rejected' ? (
              <div
                className={cn(
                  'mt-5 rounded-xl border p-4',
                  submission.type === 'complaint'
                    ? 'border-rose-200 bg-rose-50/70'
                    : 'border-slate-200 bg-slate-50/70',
                )}
              >
                <div
                  className={cn(
                    'flex items-center gap-2',
                    submission.type === 'complaint' ? 'text-rose-700' : 'text-ink-600',
                  )}
                >
                  {submission.type === 'complaint' ? (
                    <XCircle size={15} />
                  ) : submission.type === 'feedback' ? (
                    <MessageSquare size={15} />
                  ) : (
                    <Lightbulb size={15} />
                  )}
                  <p className="text-[11.5px] font-bold">
                    {submission.type === 'complaint'
                      ? 'This submission was not accepted'
                      : submission.type === 'feedback'
                        ? 'A note from the team'
                        : 'Decision on your suggestion'}
                  </p>
                </div>
                <p
                  className={cn(
                    'mt-1.5 text-[12px] leading-relaxed',
                    submission.type === 'complaint' ? 'text-rose-900/80' : 'text-ink-600',
                  )}
                >
                  {submission.rejectionReason}
                </p>
              </div>
            ) : null}

            {['resolved', 'closed'].includes(submission.status) && submission.resolutionNote ? (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-center gap-2 text-emerald-700">
                  <CheckCircle2 size={15} />
                  <p className="text-[11.5px] font-bold">
                    {submission.type === 'feedback'
                      ? 'How it was addressed'
                      : submission.type === 'suggestion'
                        ? 'Implementation summary'
                        : submission.status === 'resolved'
                          ? 'Resolution summary'
                          : 'Resolved'}
                  </p>
                </div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-emerald-900/80">
                  {submission.resolutionNote}
                </p>
                {resolutionDays !== null ? (
                  <p className="mt-2 text-[10px] font-medium text-emerald-700/70">
                    {submission.type === 'feedback'
                      ? 'Addressed in'
                      : submission.type === 'suggestion'
                        ? 'Implemented in'
                        : 'Resolved in'}{' '}
                    {formatDuration(resolutionDays)} · {formatDate(submission.resolvedAt)}
                  </p>
                ) : null}
              </div>
            ) : null}

            {submission.status === 'resolved' ? (
              <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-600 ring-1 ring-slate-200">
                    <CheckCircle2 size={15} />
                  </span>
                  <div>
                    <p className="text-[11.5px] font-bold text-ink-800">Does this solve the issue?</p>
                    <p className="text-[10.5px] text-ink-400">
                      Confirm to close the case, or reply if something is still missing.
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="success" icon={CheckCircle2} onClick={() => setCloseOpen(true)}>
                  Confirm & close
                </Button>
              </div>
            ) : null}

            {submission.rating ? (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200/70 bg-amber-50/50 p-4">
                <Stars value={submission.rating.score} readOnly size={16} />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-amber-800">
                    You rated this resolution {submission.rating.score}/5
                  </p>
                  {submission.rating.comment ? (
                    <p className="text-[10.5px] text-amber-700/80">“{submission.rating.comment}”</p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
                  Your submission
                </p>
                <h2 className="mt-1 text-[14px] font-bold text-ink-900">
                  {submission.type === 'feedback'
                    ? 'Your experience'
                    : submission.type === 'suggestion'
                      ? 'The current situation'
                      : 'What you reported'}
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
                    <div className="mt-1 flex items-center gap-2">
                      <Stars value={submission.experienceRating} readOnly size={14} />
                      <span className="text-[11px] font-semibold text-violet-700">
                        {submission.experienceRating}/5
                      </span>
                    </div>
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

            {submission.attachments?.length ? (
              <div className="mt-5 border-t border-slate-100 pt-4">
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

            {submission.anonymous ? (
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3">
                <ShieldCheck size={14} className="mt-0.5 shrink-0 text-ink-400" />
                <p className="text-[10.5px] leading-relaxed text-ink-500">
                  This submission was made anonymously. Your name is hidden from management, but updates
                  still appear here for you.
                </p>
              </div>
            ) : null}
          </Card>

          <MessageThread
            submission={submission}
            canReply={canReply}
            disabledMessage={
              submission.status === 'rejected'
                ? submission.type === 'feedback'
                  ? 'This feedback has been noted. You can share new feedback at any time.'
                  : submission.type === 'suggestion'
                    ? 'This suggestion was not taken forward. You can submit a new idea at any time.'
                    : 'This submission was rejected. Start a new submission if you have new information.'
                : 'This case is closed. You can still read the conversation above.'
            }
          />
        </div>

        <aside className="space-y-5">
          <Card className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">Details</p>
            <dl className="mt-3 space-y-3">
              <DetailRow label="Reference" value={submission.ref} mono />
              <DetailRow label="College" value={college?.name || '—'} />
              <DetailRow label="Submitted" value={formatDate(submission.createdAt)} />
              <DetailRow label="Last update" value={formatDateTime(submission.updatedAt)} />
              <DetailRow label="Department" value={department?.name || '—'} />
              <DetailRow label="Category" value={submission.category} />
              {submission.type === 'complaint' && submission.location ? (
                <DetailRow label="Location" value={submission.location} />
              ) : null}
              {submission.type === 'feedback' && submission.service ? (
                <DetailRow label="Service" value={submission.service} />
              ) : null}
              {submission.type === 'feedback' && submission.experienceRating ? (
                <DetailRow label="Rating" value={`${submission.experienceRating} / 5`} />
              ) : null}
              <DetailRow label="Priority" value={<PriorityBadge priority={submission.priority} />} />
              <DetailRow
                label="Assigned to"
                value={
                  submission.assignedTo ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Avatar name={submission.assignedTo.name} size="xs" />
                      {submission.assignedTo.name}
                    </span>
                  ) : (
                    'Awaiting assignment'
                  )
                }
              />
            </dl>

            <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
              <Clock size={13} className="mt-0.5 shrink-0 text-ink-400" />
              <p className="text-[10px] leading-relaxed text-ink-400">
                Typical response: {submission.priority === 'urgent' ? '4 working hours' : submission.priority === 'high' ? '1 working day' : '2 working days'}.
              </p>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
                Activity timeline
              </p>
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-ink-500">
                {submission.timeline.filter((event) => !event.internal).length}
              </span>
            </div>
            <div className="scrollbar-thin mt-4 max-h-[520px] overflow-y-auto pr-1">
              <Timeline events={submission.timeline} showInternal={false} />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <HelpCircle size={15} className="text-brand-600" />
              <p className="text-[12px] font-bold text-ink-900">Need help with this case?</p>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-400">
              You can message the assigned team in the conversation. For urgent safety concerns, contact
              campus security directly.
            </p>
            <a
              href={`mailto:${department?.email || 'help@campusfix.edu'}`}
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
            >
              Email {department?.code || 'support'}
              <ArrowRight size={11} />
            </a>
          </Card>

          {submitter ? (
            <div className="flex items-center gap-2.5 px-1 text-[10px] text-ink-400">
              <Avatar name={submitter.name} size="xs" />
              Submitted by {submitter.name} · {submitter.identifier}
            </div>
          ) : null}
        </aside>
      </div>

      <Modal
        open={closeOpen}
        onClose={() => setCloseOpen(false)}
        title="Confirm your resolution"
        description="Let the campus team know whether the issue is fully resolved. You can add a rating and a short note."
        icon={CheckCircle2}
        iconTone="bg-emerald-50 text-emerald-600"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCloseOpen(false)}>
              Not yet
            </Button>
            <Button variant="success" icon={CheckCircle2} onClick={handleClose}>
              Confirm & close case
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink-400">
              {submission.ref}
            </p>
            <p className="mt-1 text-[13px] font-bold text-ink-900">{submission.title}</p>
            <p className="mt-1 text-[11px] text-ink-500">
              Resolved by {submission.assignedTo?.name || department?.headName} ·{' '}
              {formatDate(submission.resolvedAt || submission.updatedAt)}
            </p>
          </div>

          <div>
            <p className="label">How was the resolution? (optional)</p>
            <Stars value={rating} onChange={setRating} size={26} />
            <p className="mt-1.5 text-[10.5px] text-ink-400">
              {rating ? `${rating} out of 5` : 'Tap a star to rate your experience.'}
            </p>
          </div>

          <div>
            <label htmlFor="close-comment" className="label">
              Add a note (optional)
            </label>
            <textarea
              id="close-comment"
              rows={3}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Anything the team should know about the resolution?"
              className="input-base resize-none"
            />
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2.5">
            <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-600" />
            <p className="text-[10.5px] leading-relaxed text-emerald-800">
              Closing the case marks it complete for you and the management team. You can still read the
              full conversation afterwards.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function DetailRow({ label, value, mono = false }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-50 pb-2.5 last:border-0 last:pb-0">
      <dt className="shrink-0 text-[10.5px] font-medium text-ink-400">{label}</dt>
      <dd
        className={cn(
          'text-right text-[10.5px] font-semibold text-ink-700',
          mono && 'font-mono uppercase tracking-wide',
        )}
      >
        {value}
      </dd>
    </div>
  )
}
