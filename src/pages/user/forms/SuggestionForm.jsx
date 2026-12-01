import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Lightbulb, Target } from 'lucide-react'
import { useApp } from '../../../context/AppContext'
import { Input, Select, Textarea } from '../../../components/ui/Field'
import {
  AsideCard,
  AttachmentsPrivacy,
  FormSection,
  PrivacyNote,
  ProcessSteps,
  RoutingPanel,
  SubmissionFormLayout,
} from '../../../components/submissions/SubmissionFormKit'

export function SuggestionForm() {
  const { currentUser, currentCollege, departments, createSubmission } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    departmentId: '',
    category: '',
    description: '',
    proposedSolution: '',
    expectedBenefits: '',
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
    if (form.title.trim().length < 8) next.title = 'Give your idea a clear title with at least 8 characters.'
    if (!form.departmentId) next.departmentId = 'Choose the team that would own this improvement.'
    if (!form.category) next.category = 'Select the area this idea would improve.'
    if (form.description.trim().length < 20) {
      next.description = 'Explain the current situation in at least 20 characters.'
    }
    if (form.proposedSolution.trim().length < 20) {
      next.proposedSolution = 'Describe your proposed solution in at least 20 characters.'
    }
    if (form.expectedBenefits.trim().length < 20) {
      next.expectedBenefits = 'Describe the expected benefit in at least 20 characters.'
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
      type: 'suggestion',
      priority: 'low',
      title: form.title.trim(),
      description: form.description.trim(),
      proposedSolution: form.proposedSolution.trim(),
      expectedBenefits: form.expectedBenefits.trim(),
    })
    setSubmitting(false)
    if (result.ok) navigate(`/app/submissions/${result.submission.id}`)
  }

  return (
    <SubmissionFormLayout
      type="suggestion"
      eyebrow={currentCollege ? `${currentCollege.name}${currentUser?.department ? ` · ${currentUser.department}` : ''}` : ''}
      title="Suggest an improvement"
      description="Put forward an idea that makes campus life better. Management will evaluate it, share a decision and track implementation when it is approved."
      onSubmit={handleSubmit}
      submitting={submitting}
      errorCount={Object.keys(errors).length}
      submitLabel="Submit suggestion"
      cancelTo="/app/suggestions"
      aside={
        <>
          <RoutingPanel
            type="suggestion"
            department={selectedDepartment}
            category={form.category}
            categoryLabel="Area of improvement"
            responseWindow="Evaluated within 5 working days"
          />
          <ProcessSteps
            title="How suggestions are evaluated"
            tone="text-emerald-600"
            steps={[
              ['Submitted', 'Your idea is routed to the team that owns the area.'],
              ['Evaluated', 'The team reviews feasibility, cost and impact.'],
              ['Decision', 'You are told whether it is approved, needs work or cannot proceed.'],
              ['Implementation', 'Approved ideas are tracked through to delivery.'],
            ]}
          />
          <AsideCard icon={Lightbulb} title="What makes a strong idea" tone="text-emerald-600">
            <ul className="space-y-2 text-[10.5px] leading-relaxed text-ink-500">
              <li className="flex gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                Solve a real problem people experience on campus.
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                Keep the solution practical and specific.
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                Explain who benefits and why it is worth doing.
              </li>
            </ul>
          </AsideCard>
          <PrivacyNote />
        </>
      }
    >
      <FormSection
        title="The idea"
        description="Start with a clear title and the area that could be improved."
      >
        <div>
          <Input
            label="Suggestion title"
            placeholder="e.g. Add charging points to the library reading room"
            value={form.title}
            maxLength={120}
            onChange={(event) => update('title', event.target.value)}
            error={errors.title}
            required
          />
          <p className="mt-1 text-right text-[10px] text-ink-400">{form.title.length}/120</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Area of improvement"
            placeholder={form.departmentId ? 'Select an area' : 'Select a department first'}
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
          <Select
            label="Intended management authority"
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

        <Textarea
          label="What needs improving?"
          placeholder="Describe the current situation and why it matters."
          rows={4}
          maxLength={800}
          value={form.description}
          onChange={(event) => update('description', event.target.value)}
          error={errors.description}
          required
        />
      </FormSection>

      <FormSection
        title="Proposed solution"
        description="Explain what you would like to see happen."
        className="border-emerald-200/70 bg-gradient-to-br from-emerald-50/40 via-white to-white"
      >
        <Textarea
          label="Your solution"
          placeholder="Describe the change you are proposing and how it could work in practice."
          rows={5}
          maxLength={1200}
          value={form.proposedSolution}
          onChange={(event) => update('proposedSolution', event.target.value)}
          error={errors.proposedSolution}
          required
        />
        {errors.proposedSolution ? null : (
          <div className="flex items-start gap-2 rounded-lg bg-white/80 px-3 py-2.5 ring-1 ring-emerald-100">
            <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-600" />
            <p className="text-[10.5px] leading-relaxed text-emerald-900/75">
              Practical details help: where would it live, who would run it and what would it take to
              start?
            </p>
          </div>
        )}
      </FormSection>

      <FormSection
        title="Expected benefits"
        description="Help the team understand the impact of the idea."
      >
        <Textarea
          label="Who benefits and how?"
          placeholder="e.g. Students can study longer without leaving their seats, and the library can support exam-week demand."
          rows={4}
          maxLength={800}
          value={form.expectedBenefits}
          onChange={(event) => update('expectedBenefits', event.target.value)}
          error={errors.expectedBenefits}
          required
        />
        <div className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
          <Target size={13} className="mt-0.5 shrink-0 text-ink-400" />
          <p className="text-[10.5px] leading-relaxed text-ink-500">
            Consider the number of people affected, the cost saved, safety, accessibility or the
            overall campus experience.
          </p>
        </div>
      </FormSection>

      <AttachmentsPrivacy
        attachments={form.attachments}
        onChange={(attachments) => update('attachments', attachments)}
        anonymous={form.anonymous}
        onAnonymousChange={(value) => update('anonymous', value)}
        anonymousDescription="Your name will be hidden from management. The idea can still be evaluated and you can follow its implementation here."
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
