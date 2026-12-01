import {
  DB_KEY,
  DB_VERSION,
  LEGACY_DB_KEYS,
  LEGACY_SESSION_KEYS,
  SESSION_KEY,
} from './constants'
import { createSeedDatabase } from './seed'

function readFirst(keys) {
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key)
      if (raw) return JSON.parse(raw)
    } catch {
      /* try the next key */
    }
  }
  return null
}

/**
 * Adds the college layer to a workspace saved before colleges existed.
 * Existing users, departments and submissions are kept; new colleges and
 * college-owned departments are merged in by id.
 */
function normalizeDatabase(parsed) {
  if (!parsed || typeof parsed !== 'object') return null
  if (!Array.isArray(parsed.users) || !Array.isArray(parsed.submissions)) return null
  if (!Array.isArray(parsed.departments)) return null

  const seed = createSeedDatabase()
  const colleges = Array.isArray(parsed.colleges) && parsed.colleges.length
    ? parsed.colleges
    : seed.colleges

  const departmentMap = new Map()
  ;(Array.isArray(parsed.departments) ? parsed.departments : []).forEach((department) => {
    departmentMap.set(department.id, {
      ...department,
      collegeId: department.collegeId || 'c1',
    })
  })
  seed.departments.forEach((department) => {
    if (!departmentMap.has(department.id)) departmentMap.set(department.id, { ...department })
  })
  const departments = [...departmentMap.values()]

  const defaultCollegeId = colleges[0]?.id || 'c1'
  const collegeIds = colleges.map((college) => college.id)
  const departmentCollege = new Map(departments.map((department) => [department.id, department.collegeId]))

  const users = parsed.users.map((user) => {
    const collegeId = user.collegeId || defaultCollegeId
    const next = { ...user, collegeId }
    if (user.role === 'admin') {
      next.collegeIds = user.collegeIds?.length ? user.collegeIds : collegeIds
    }
    if (user.role === 'management') {
      const assigned = Array.isArray(user.departmentIds) && user.departmentIds.length
        ? user.departmentIds
        : departments
            .filter(
              (department) =>
                department.collegeId === collegeId && department.name === user.department,
            )
            .map((department) => department.id)
      next.departmentIds = assigned
      next.departmentId = user.departmentId || assigned[0] || null
    }
    return next
  })

  const submissions = parsed.submissions.map((submission) => ({
    ...submission,
    collegeId:
      submission.collegeId ||
      departmentCollege.get(submission.departmentId) ||
      defaultCollegeId,
  }))

  return {
    ...parsed,
    version: DB_VERSION,
    colleges,
    departments,
    users,
    submissions,
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
  }
}

export function loadDatabase() {
  try {
    const parsed = readFirst([DB_KEY, ...LEGACY_DB_KEYS])
    if (parsed) {
      const migrated = normalizeDatabase(parsed)
      if (migrated) {
        saveDatabase(migrated)
        return migrated
      }
    }
  } catch (error) {
    console.warn('CampusFix: could not read saved data, creating a fresh workspace.', error)
  }
  const seed = createSeedDatabase()
  saveDatabase(seed)
  return seed
}

export function saveDatabase(database) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(database))
  } catch (error) {
    console.warn('CampusFix: could not persist data.', error)
  }
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) return JSON.parse(raw)
    const legacy = readFirst(LEGACY_SESSION_KEYS)
    return legacy || null
  } catch {
    return null
  }
}

export function saveSession(session) {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  } catch (error) {
    console.warn('CampusFix: could not persist session.', error)
  }
}

export function clearWorkspace() {
  try {
    localStorage.removeItem(DB_KEY)
    localStorage.removeItem(SESSION_KEY)
    LEGACY_DB_KEYS.forEach((key) => localStorage.removeItem(key))
    LEGACY_SESSION_KEYS.forEach((key) => localStorage.removeItem(key))
  } catch {
    /* noop */
  }
}
