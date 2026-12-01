import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  FileText,
  Lock,
  Paperclip,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react'
import { TYPE_IDENTITY } from '../../lib/constants'
import { cn, formatFileSize } from '../../lib/utils'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Checkbox } from '../ui/Field'
import { typeIcons } from './meta'

const MAX_FILES = 3
const MAX_FILE_SIZE = 10 * 1024 * 1024

export function SubmissionFormLayout({
  type,
  eyebrow,
  title,
  description,
  children,
  aside,
  onSubmit,
  submitting,
  errorCount,
  submitLabel,
  cancelTo = '/app',
}) {
  const identity = TYPE_IDENTITY[type]
  const Icon = typeIcons[type]

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl bg-gradient-to-br text-white shadow-soft',
          identity.hero,
        )}
      >
        <div className="absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="relative px-5 py-6 sm:px-7 sm:py-7">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ring-1 ring-inset ring-white/15">
                <Icon size={12} strokeWidth={2.4} />
                {identity.label}
              </span>
              <h1 className="mt-3 text-balance text-[24px] font-extrabold leading-tight tracking-[-0.03em] sm:text-[28px]">
                {title}
              </h1>
              <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-white/75">{description}</p>
              {eyebrow ? <p className="mt-2 text-[10.5px] font-medium text-white/50">{eyebrow}</p> : null}
            </div>
            <Link
              to={cancelTo}
              className="hidden shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-[11px] font-bold text-white ring-1 ring-inset ring-white/15 transition hover:bg-white/20 focus-ring sm:inline-flex"
            >
              <X size={13} />
              Cancel
            </Link>
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {identity.guidance.map((item, index) => (
              <div
                key={item}
                className="rounded-lg bg-white/10 px-3 py-2 text-[10.5px] leading-relaxed text-white/80 ring-1 ring-inset ring-white/10"
              >
                <span className="font-bold text-white/90">0{index + 1} · </span>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          {errorCount ? (
            <div
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] text-rose-700"
              role="alert"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              Please review the highlighted fields before submitting.
            </div>
          ) : null}

          {children}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] leading-relaxed text-ink-400">
              You will receive a unique reference number immediately after submitting.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Link to={cancelTo}>
                <Button variant="secondary" className="w-full sm:w-auto">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" loading={submitting} icon={ArrowRight} className={identity.button}>
                {submitLabel}
              </Button>
            </div>
          </div>
        </div>

        <aside className="space-y-4">{aside}</aside>
      </div>
    </form>
  )
}

export function FormSection({ title, description, badge, children, className }) {
  return (
    <Card className={cn('space-y-5 p-5 sm:p-6', className)}>
      {title ? (
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[14px] font-bold text-ink-900">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-400">{description}</p>
            ) : null}
          </div>
          {badge ? (
            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-ink-400">
              {badge}
            </span>
          ) : null}
        </div>
      ) : null}
      {children}
    </Card>
  )
}

export function AsideCard({ icon: Icon, title, tone, children }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2">
        {Icon ? <Icon size={15} className={tone || 'text-brand-600'} /> : null}
        <p className="text-[12px] font-bold text-ink-900">{title}</p>
      </div>
      <div className="mt-3">{children}</div>
    </Card>
  )
}

export function AttachmentsPrivacy({
  attachments,
  onChange,
  anonymous,
  onAnonymousChange,
  anonymousDescription,
}) {
  const fileRef = useRef(null)
  const [fileError, setFileError] = useState('')

  const handleFiles = (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!files.length) return
    setFileError('')
    if (attachments.length + files.length > MAX_FILES) {
      setFileError(`You can attach up to ${MAX_FILES} files.`)
      return
    }
    const tooLarge = files.find((file) => file.size > MAX_FILE_SIZE)
    if (tooLarge) {
      setFileError(`${tooLarge.name} is larger than 10 MB.`)
      return
    }
    onChange([
      ...attachments,
      ...files.map((file) => ({ name: file.name, size: file.size, type: file.type })),
    ])
  }

  const removeFile = (name) => {
    onChange(attachments.filter((file) => file.name !== name))
    setFileError('')
  }

  return (
    <FormSection
      title="Supporting files & privacy"
      description={`Add up to ${MAX_FILES} photos or documents if they help explain your submission.`}
      badge="Optional"
    >
      <div>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/*,.pdf,.doc,.docx,.txt"
          onChange={handleFiles}
          className="hidden"
          aria-label="Add attachments"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-4 py-6 text-center transition hover:border-brand-300 hover:bg-brand-50/30 focus-ring"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-ink-400 ring-1 ring-slate-200">
            <Paperclip size={16} />
          </span>
          <span className="mt-2 text-[11.5px] font-semibold text-ink-700">
            Click to add photos or documents
          </span>
          <span className="mt-0.5 text-[10px] text-ink-400">PNG, JPG, PDF, DOC · up to 10 MB each</span>
        </button>
        {fileError ? (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-rose-600">
            <AlertCircle size={12} />
            {fileError}
          </p>
        ) : null}
        {attachments.length ? (
          <ul className="mt-3 space-y-2">
            {attachments.map((file) => (
              <li
                key={file.name}
                className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2"
              >
                <FileText size={14} className="shrink-0 text-ink-400" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11.5px] font-semibold text-ink-700">
                    {file.name}
                  </span>
                  <span className="block text-[9.5px] text-ink-400">{formatFileSize(file.size)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => removeFile(file.name)}
                  className="rounded-md p-1 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600 focus-ring"
                  aria-label={`Remove ${file.name}`}
                >
                  <Trash2 size={13} />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-2 text-[10px] text-ink-400">
          Demo note: file names are stored locally; no files are uploaded.
        </p>
      </div>

      <Checkbox
        label="Submit anonymously"
        description={
          anonymousDescription ||
          'Your name will be hidden from management. You can still track updates and reply from this account.'
        }
        checked={anonymous}
        onChange={(event) => onAnonymousChange(event.target.checked)}
      />
    </FormSection>
  )
}

export function RoutingPanel({ type, department, category, categoryLabel = 'Category', responseWindow }) {
  const identity = TYPE_IDENTITY[type]
  return (
    <AsideCard icon={ShieldCheck} title="Where this goes" tone={identity.accentText}>
      {department ? (
        <div>
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ring-1 ring-inset',
                identity.iconTone,
              )}
            >
              {department.code}
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-ink-900">{department.name}</p>
              <p className="text-[10px] text-ink-400">Reviewed by {department.headName}</p>
            </div>
          </div>
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-[10.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-400">{categoryLabel}</span>
              <span className="text-right font-semibold text-ink-700">{category || 'Not selected'}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-400">Response target</span>
              <span className="text-right font-semibold text-ink-700">{responseWindow}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-400">Team email</span>
              <span className="truncate text-right font-semibold text-ink-700">{department.email}</span>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-[11.5px] leading-relaxed text-ink-400">
          Choose the management authority and we will show who receives your submission and when to
          expect a response.
        </p>
      )}
    </AsideCard>
  )
}

export function ProcessSteps({ title, steps, tone }) {
  return (
    <AsideCard icon={ArrowRight} title={title} tone={tone}>
      <ol className="space-y-3">
        {steps.map(([stepTitle, text], index) => (
          <li key={stepTitle} className="flex gap-2.5">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[9px] font-bold text-ink-500">
              {index + 1}
            </span>
            <div>
              <p className="text-[11px] font-semibold text-ink-700">{stepTitle}</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-ink-400">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </AsideCard>
  )
}

export function PrivacyNote() {
  return (
    <div className="flex items-start gap-2 px-1 text-[10px] leading-relaxed text-ink-400">
      <Lock size={12} className="mt-0.5 shrink-0" />
      Your submission is stored only in this browser for the prototype. Management actions update your
      timeline instantly.
    </div>
  )
}
