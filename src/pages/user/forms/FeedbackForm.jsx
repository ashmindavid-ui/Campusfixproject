import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, MessageSquare, Sparkles } from 'lucide-react'
import { useApp } from '../../../context/AppContext'
import { cn } from '../../../lib/utils'
import { Input, Select, Textarea } from '../../../components/ui/Field'
import { Stars } from '../../../components/ui/Stars'
import {
  AsideCard,
  AttachmentsPrivacy,
  FormSection,
  PrivacyNote,
  ProcessSteps,
  RoutingPanel,
  SubmissionFormLayout,
} from '../../../components/submissions/SubmissionFormKit'

const ratingLabels = {
  1: 'Poor',
  2: 'Below expectations',
  3: 'Satisfactory',
  4: 'Good',
  5: 'Excellent',
}

export function FeedbackForm() {
  const { currentUser, currentCollege, departments, createSubmission } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    service: '',
    departmentId: '',
    category: '',
    experienceRating: 0,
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
    if (form.title.trim().length < 6) next.title = 'Add a short headline with at least 6 characters.'
    if (form.service.trim().length < 3) next.service = 'Name the service, facility or team you are describing.'
    if (!form.departmentId) next.departmentId = 'Choose the team responsible for this service.'
    if (!form.category) next.category = 'Select the feedback category that fits best.'
    if (form.description.trim().length < 20) {
      next.description = 'Add at least 20 characters so the team understands your experience.'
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
      type: 'feedback',
      priority: 'low',
      title: form.title.trim(),
      service: form.service.trim(),
      description: form.description.trim(),
      experienceRating: form.experienceRating || null,
    })
    setSubmitting(false)
    if (result.ok) navigate(`/app/submissions/${result.submission.id}`)
  }

  return (
    <SubmissionFormLayout
      type="feedback"
      eyebrow={currentCollege ? `${currentCollege.name}${currentUser?.department ? ` · ${currentUser.department}` : ''}` : ''}
      title="Share your experience"
      description="Recognise what is working well or explain what could be better. Rate the experience if you like, and the responsible team will read and respond."
      onSubmit={handleSubmit}
      submitting={submitting}
      errorCount={Object.keys(errors).length}
      submitLabel="Submit feedback"
      cancelTo="/app/feedback"
      aside={
        <>
          <RoutingPanel
            type="feedback"
            department={selectedDepartment}
            category={form.category}
            categoryLabel="Feedback category"
            responseWindow="Acknowledged within 3 working days"
          />
          <AsideCard icon={Sparkles} title="Rating guide" tone="text-violet-600">
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((score) => (
                <div key={score} className="flex items-center justify-between gap-3 text-[10.5px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink-600">
                    <span className="flex h-4 w-4 items-center justify-center rounded bg-violet-50 text-[9px] font-bold text-violet-700">
                      {score}
                    </span>
                    {ratingLabels[score]}
                  </span>
                  <span className="h-1 w-16 overflow-hidden rounded-full bg-slate-100">
                    <span
                      className="block h-full rounded-full bg-violet-400"
                      style={{ width: `${score * 20}%` }}
                    />
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 border-t border-slate-100 pt-2.5 text-[10px] leading-relaxed text-ink-400">
              Ratings are optional. Written feedback is just as valuable.
            </p>
          </AsideCard>
          <ProcessSteps
            title="How feedback is reviewed"
            tone="text-violet-600"
            steps={[
              ['Received', 'Your note is routed to the team that owns the service.'],
              ['Reviewed', 'The team reads the experience and any rating you shared.'],
              ['Response', 'You receive an acknowledgement and any planned follow-up.'],
            ]}
          />
          <PrivacyNote />
        </>
      }
    >
      <FormSection
        title="Your experience"
        description="Describe one service, facility or interaction so the right team can respond."
      >
        <div>
          <Input
            label="Feedback headline"
            placeholder="e.g. The new tutoring programme made a real difference"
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
            label="Service or facility"
            placeholder="e.g. Central cafeteria, peer tutoring, library"
            value={form.service}
            onChange={(event) => update('service', event.target.value)}
            error={errors.service}
            icon={MessageSquare}
            required
          />
          <Select
            label="Responsible team"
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
            label="Feedback category"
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
            <p className="label">Experience rating</p>
            <div className="flex h-[42px] items-center gap-3 rounded-xl border border-violet-200 bg-violet-50/60 px-3.5">
              <Stars
                value={form.experienceRating}
                onChange={(score) => update('experienceRating', score)}
                size={22}
              />
              <span className="text-[11px] font-semibold text-violet-700">
                {form.experienceRating ? ratingLabels[form.experienceRating] : 'Optional'}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-ink-400">
              Rate the overall experience from 1 to 5.
            </p>
          </div>
        </div>

        <div>
          <Textarea
            label="Tell us about it"
            placeholder="What did you experience? What worked well, and what could be better? Be as specific as you can."
            rows={7}
            maxLength={1500}
            value={form.description}
            onChange={(event) => update('description', event.target.value)}
            error={errors.description}
            required
          />
          <p className="mt-1 flex items-center justify-between text-[10px] text-ink-400">
            <span>Minimum 20 characters</span>
            <span>{form.description.length}/1500</span>
          </p>
        </div>

        {errors.description ? null : (
          <div className="flex items-start gap-2 rounded-lg bg-violet-50/70 px-3 py-2.5">
            <Sparkles size={13} className="mt-0.5 shrink-0 text-violet-600" />
            <p className="text-[10.5px] leading-relaxed text-violet-900/75">
              Both praise and criticism help. Mention what happened, when, and what would make the
              experience better.
            </p>
          </div>
        )}
      </FormSection>

      <AttachmentsPrivacy
        attachments={form.attachments}
        onChange={(attachments) => update('attachments', attachments)}
        anonymous={form.anonymous}
        onAnonymousChange={(value) => update('anonymous', value)}
        anonymousDescription="Your name will be hidden from the team. The feedback still reaches the right department and updates remain visible to you."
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
