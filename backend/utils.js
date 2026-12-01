import { randomUUID } from 'crypto'

export const DB_VERSION = 4
export const USER_ROLES = ['student', 'staff']
export const MANAGEMENT_ROLES = ['admin', 'management']
export const OPEN_STATUSES = ['pending', 'under_review', 'info_requested', 'accepted', 'in_progress']

export function uid(prefix = 'id') {
  return `${prefix}-${randomUUID().slice(0, 8)}`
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

export function userCollegeIds(user) {
  if (!user) return []
  if (Array.isArray(user.collegeIds) && user.collegeIds.length) return user.collegeIds
  return user.collegeId ? [user.collegeId] : []
}

export function isManagementUser(user) {
  return Boolean(user && MANAGEMENT_ROLES.includes(user.role))
}

export function userDepartmentIds(user) {
  if (!user) return []
  if (Array.isArray(user.departmentIds) && user.departmentIds.length) return user.departmentIds
  return user.departmentId ? [user.departmentId] : []
}

export function managementRecipientsFor(users, submission) {
  return users
    .filter((user) => {
      if (!user.active || !MANAGEMENT_ROLES.includes(user.role)) return false
      if (!userCollegeIds(user).includes(submission.collegeId)) return false
      if (user.role === 'admin') return true
      return userDepartmentIds(user).includes(submission.departmentId)
    })
    .map((user) => user.id)
}

export function makeNotifications(userIds, payload, nowIso) {
  return [...new Set(userIds.filter(Boolean))].map((userId) => ({
    id: uid('n'),
    userId,
    title: payload.title,
    message: payload.message,
    detail: payload.detail || '',
    at: nowIso,
    read: false,
    submissionId: payload.submissionId || null,
    kind: payload.kind || 'status',
  }))
}

export function timelineEvent(actor, event, nowIso) {
  return {
    id: uid('ev'),
    at: nowIso,
    actorName: actor?.name || 'CampusFix system',
    internal: false,
    ...event,
  }
}
