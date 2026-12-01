import { AVATAR_TONES, PRIORITY_META, STATUS_META, TYPE_META, TYPE_STATUS_LABELS } from './constants'

export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export function uid(prefix = 'id') {
  const random =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}-${random}`
}

export function initials(name = '') {
  return name
    .replace(/^(Dr|Mr|Ms|Mrs|Prof)\.?\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function avatarTone(name = '') {
  const code = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return AVATAR_TONES[code % AVATAR_TONES.length]
}

export function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatShortDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
}

export function formatDateTime(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatTime(value) {
  if (!value) return '—'
  return new Date(value).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export function relativeTime(value) {
  if (!value) return '—'
  const diff = Date.now() - new Date(value).getTime()
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  const week = 7 * day
  if (diff < minute) return 'Just now'
  if (diff < hour) return `${Math.floor(diff / minute)}m ago`
  if (diff < day) return `${Math.floor(diff / hour)}h ago`
  if (diff < week) return `${Math.floor(diff / day)}d ago`
  if (diff < 30 * day) return `${Math.floor(diff / week)}w ago`
  return formatShortDate(value)
}

export function daysBetween(start, end = new Date()) {
  if (!start) return 0
  return Math.max(0, (new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24))
}

export function formatDuration(days) {
  if (days === null || days === undefined || Number.isNaN(days)) return '—'
  if (days < 1) return `${Math.max(1, Math.round(days * 24))}h`
  if (days < 30) return `${days.toFixed(days < 10 ? 1 : 0)}d`
  return `${(days / 30).toFixed(1)}mo`
}

export function titleCase(value = '') {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export function truncate(value = '', length = 100) {
  if (value.length <= length) return value
  return `${value.slice(0, length).trimEnd()}…`
}

export function getStatus(status) {
  return STATUS_META[status] || STATUS_META.pending
}

export function getStatusLabel(status, type = 'complaint') {
  const labels = TYPE_STATUS_LABELS[type] || {}
  return labels[status] || getStatus(status).label
}

export function getType(type) {
  return TYPE_META[type] || TYPE_META.complaint
}

export function getPriority(priority) {
  return PRIORITY_META[priority] || PRIORITY_META.medium
}

export function nextReference(submissions = []) {
  const year = new Date().getFullYear()
  const numbers = submissions
    .map((item) => {
      const match = String(item.ref || '').match(/(\d+)$/)
      return match ? Number(match[1]) : 0
    })
    .filter(Boolean)
  const next = numbers.length ? Math.max(...numbers) + 1 : 1001
  return `CF-${year}-${next}`
}

export function isOpen(status) {
  return ['pending', 'under_review', 'info_requested', 'accepted', 'in_progress'].includes(status)
}

export function isClosed(status) {
  return ['resolved', 'closed', 'rejected'].includes(status)
}

export function downloadCSV(filename, headers, rows) {
  const escape = (value) => {
    const text = String(value ?? '')
    if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`
    return text
  }
  const csv = [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n')
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function sortSubmissions(items, sort = 'newest') {
  const copy = [...items]
  switch (sort) {
    case 'oldest':
      return copy.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    case 'priority':
      return copy.sort(
        (a, b) =>
          getPriority(b.priority).rank - getPriority(a.priority).rank ||
          new Date(b.createdAt) - new Date(a.createdAt),
      )
    case 'updated':
      return copy.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    default:
      return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }
}

export function formatFileSize(bytes) {
  if (!bytes) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}
