import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, MapPin } from 'lucide-react'
import { useApp } from '../../../context/AppContext'
import { PRIORITY_META, PRIORITY_OPTIONS } from '../../../lib/constants'
import { cn } from '../../../lib/utils'
import { Input, Select, Textarea } from '../../../components/ui/Field'
import {
  AttachmentsPrivacy,
  FormSection,
  PrivacyNote,
  ProcessSteps,
  RoutingPanel,
  SubmissionFormLayout,
} from '../../../components/submissions/SubmissionFormKit'

export function ComplaintForm() {
  const { currentUser, currentCollege, departments, createSubmission } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    location: '',
    departmentId: '',
    category: '',
    priority: 'medium',
    description: '',
    anonymous: false,
    attachments: [],
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const activeDepartments = useMemo(
    () => departments.filter((dept) => dept.active).sort((a, b) => a.name.localeCompare(b.name)),
    [departments],
  )
  const selectedDepartment = activeDepartments.find((dept) => dept.id === form.departmentId)

  const update = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'departmentId') next.category = ''
      return next
    })
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (form.title.trim().length < 8) next.title = 'Add a clear title with at least 8 characters.'
    if (!form.departmentId) next.departmentId = 'Choose the team that should review this.'
    if (!form.category) next.category = 'Select a category so it reaches the right person.'
    if (form.location.trim().length < 3) next.location = 'Add the room, block or facility affected.'
    if (form.description.trim().length < 30) {
      next.description = 'Add at least 30 characters so the team has enough context.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSubmitting(true)
    const result = await createSubmission({
      ...form,
      type: 'complaint',
      title: form.title.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
    })
    setSubmitting(false)
    if (result.ok) navigate(`/app/submissions/${result.submission.id}`)
  }

  const responseWindow =
    form.priority === 'urgent'
      ? 'Acknowledged within 4 working hours'
      : form.priority === 'high'
        ? 'Acknowledged within 1 working day'
        : 'Acknowledged within 2 working days'

  return (
    <SubmissionFormLayout
      type="complaint"
      eyebrow={currentCollege ? `${currentCollege.name}${currentUser?.department ? ` · ${currentUser.department}` : ''}` : ''}
      title="Report a campus problem"
      description="Tell us what is broken, unsafe or not working. The responsible team will review it, assign an owner and track the fix from start to finish."
      onSubmit={handleSubmit}
      submitting={submitting}
      errorCount={Object.keys(errors).length}
      submitLabel="Submit complaint"
      cancelTo="/app/complaints"
      aside={
        <>
          <RoutingPanel
            type="complaint"
            department={selectedDepartment}
            category={form.category}
            responseWindow={responseWindow}
          />
          <ProcessSteps
            title="How complaints are handled"
            tone="text-blue-600"
            steps={[
              ['Reference created', 'You get a unique CF reference immediately.'],
              ['Review & assignment', 'The team accepts, rejects or asks for more detail.'],
              ['Fix tracked', 'Every status change and reply appears in your timeline.'],
            ]}
          />
          <PrivacyNote />
        </>
      }
    >
      <FormSection
        title="What happened?"
        description="Specific details help the team locate the problem and act faster."
      >
        <div>
          <Input
            label="Issue title"
            placeholder="e.g. Wi-Fi keeps dropping in the Block C lab"
            value={form.title}
            maxLength={120}
            onChange={(event) => update('title', event.target.value)}
            error={errors.title}
            required
          />
          <p className="mt-1 text-right text-[10px] text-ink-400">{form.title.length}/120</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Affected location"
            placeholder="e.g. Block C computer lab, second floor"
            value={form.location}
            onChange={(event) => update('location', event.target.value)}
            error={errors.location}
            icon={MapPin}
            required
          />
          <Select
            label="Management authority"
            placeholder="Select a department"
            value={form.departmentId}
            onChange={(event) => update('departmentId', event.target.value)}
            error={errors.departmentId}
            options={activeDepartments.map((dept) => ({
              value: dept.id,
              label: `${dept.name} (${dept.code})`,
            }))}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Problem category"
            placeholder={form.departmentId ? 'Select a category' : 'Select a department first'}
            value={form.category}
            onChange={(event) => update('category', event.target.value)}
            error={errors.category}
            disabled={!form.departmentId}
            options={(selectedDepartment?.categories || []).map((category) => ({
              value: category,
              label: category,
            }))}
            required
          />
          <div>
            <p className="label">Priority</p>
            <div className="flex flex-wrap gap-2">
              {PRIORITY_OPTIONS.map((option) => {
                const meta = PRIORITY_META[option.value]
                const active = form.priority === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => update('priority', option.value)}
                    className={cn(
                      'inline-flex h-[42px] items-center gap-1.5 rounded-xl border px-3 text-[11.5px] font-semibold transition focus-ring',
                      active
                        ? 'border-blue-300 bg-blue-50 text-blue-700 ring-2 ring-blue-500/10'
                        : 'border-slate-200 bg-white text-ink-500 hover:border-slate-300 hover:bg-slate-50',
                    )}
                    aria-pressed={active}
                  >
                    <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
                    {option.label}
                  </button>
                )
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-ink-400">
              Choose urgent only for an immediate safety or access risk.
            </p>
          </div>
        </div>

        <div>
          <Textarea
            label="What is happening?"
            placeholder="Describe the problem, when it started, who it affects and anything you have already tried."
            rows={7}
            maxLength={1500}
            value={form.description}
            onChange={(event) => update('description', event.target.value)}
            error={errors.description}
            required
          />
          <p className="mt-1 flex items-center justify-between text-[10px] text-ink-400">
            <span>Minimum 30 characters</span>
            <span>{form.description.length}/1500</span>
          </p>
        </div>

        {errors.description ? null : (
          <div className="flex items-start gap-2 rounded-lg bg-blue-50/70 px-3 py-2.5">
            <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-blue-600" />
            <p className="text-[10.5px] leading-relaxed text-blue-900/75">
              Include the exact location, when it started and a photo if possible. A clear report is
              usually resolved faster.
            </p>
          </div>
        )}
      </FormSection>

      <AttachmentsPrivacy
        attachments={form.attachments}
        onChange={(attachments) => update('attachments', attachments)}
        anonymous={form.anonymous}
        onAnonymousChange={(value) => update('anonymous', value)}
        anonymousDescription="Your name will be hidden from management. Safety and harassment concerns can be submitted discreetly, and you can still track updates here."
      />

      {Object.keys(errors).length ? (
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600">
          <AlertCircle size={13} />
          {Object.keys(errors).length} field{Object.keys(errors).length === 1 ? '' : 's'} need attention.
        </p>
      ) : null}
    </SubmissionFormLayout>
  )
}
