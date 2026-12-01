import express from 'express'
import { loadDb, saveDb } from '../store.js'
import { authRequired, requireRoles } from '../middleware/auth.js'
import {
  uid, nextReference, timelineEvent, makeNotifications, managementRecipientsFor,
  isManagementUser, userCollegeIds, userDepartmentIds, USER_ROLES, MANAGEMENT_ROLES
} from '../utils.js'

const router = express.Router()

const TYPE_FLOW = {
  complaint: {
    accepted: { timeline: 'Submission accepted', notification: 'Your submission was accepted' },
    rejected: { timeline: 'Submission rejected', notification: 'An update on your submission' },
    progress: { timeline: 'Work in progress', notification: 'Progress update on your submission', detail: 'The assigned team has started working on your submission.' },
    resolved: { timeline: 'Marked as resolved', notification: 'Your issue has been resolved' },
    closed: { timeline: 'Case closed', notification: 'Your case has been closed', detail: 'This submission is now closed. Thank you for helping improve campus life.' },
  },
  feedback: {
    accepted: { timeline: 'Feedback acknowledged', notification: 'Your feedback was acknowledged' },
    rejected: { timeline: 'Feedback noted', notification: 'Your feedback was reviewed' },
    progress: { timeline: 'Follow-up in progress', notification: 'Update on your feedback', detail: 'The team is following up on your feedback.' },
    resolved: { timeline: 'Feedback addressed', notification: 'Your feedback has been addressed' },
    closed: { timeline: 'Feedback closed', notification: 'Your feedback has been closed', detail: 'This feedback is now closed. Thank you for helping improve campus life.' },
  },
  suggestion: {
    accepted: { timeline: 'Suggestion approved', notification: 'Your suggestion was approved' },
    rejected: { timeline: 'Suggestion not taken forward', notification: 'Decision on your suggestion' },
    progress: { timeline: 'Implementation started', notification: 'Update on your suggestion', detail: 'The team has started working on your suggestion.' },
    resolved: { timeline: 'Suggestion implemented', notification: 'Your suggestion has been implemented' },
    closed: { timeline: 'Suggestion closed', notification: 'Your suggestion has been closed', detail: 'This suggestion is now closed. Thank you for helping improve campus life.' },
  },
}
const flowFor = (type) => TYPE_FLOW[type] || TYPE_FLOW.complaint

function canManageSubmission(user, submission) {
  if (!user || !isManagementUser(user) || !submission) return false
  if (!userCollegeIds(user).includes(submission.collegeId)) return false
  if (user.role === 'admin') return true
  return userDepartmentIds(user).includes(submission.departmentId)
}

function scopedSubmissions(db, user, collegeId) {
  if (!user) return []
  if (USER_ROLES.includes(user.role)) {
    return db.submissions.filter((s) => s.submittedById === user.id && s.collegeId === user.collegeId)
  }
  const authorized = userCollegeIds(user)
  const scope = collegeId === 'all' ? authorized : (collegeId && authorized.includes(collegeId) ? [collegeId] : [authorized[0]])
  return db.submissions.filter((s) => {
    if (!scope.includes(s.collegeId)) return false
    if (user.role === 'admin') return true
    return userDepartmentIds(user).includes(s.departmentId)
  })
}

// Bootstrap - returns data needed by frontend
router.get('/bootstrap', authRequired, (req, res) => {
  const db = req.db
  const user = req.user
  const collegeId = req.query.collegeId
  const submissions = scopedSubmissions(db, user, collegeId)
  const notifications = db.notifications
    .filter((n) => n.userId === user.id)
    .sort((a, b) => new Date(b.at) - new Date(a.at))
  // hide passwords
  const users = db.users.map(({ password, ...rest }) => rest)
  res.json({
    ok: true,
    data: {
      settings: db.settings,
      colleges: db.colleges,
      departments: db.departments,
      users,
      submissions,
      notifications,
      currentUser: (() => { const { password, ...u } = user; return u })(),
    },
  })
})

// Create submission
router.post('/submissions', authRequired, requireRoles('student', 'staff'), (req, res) => {
  const db = loadDb()
  const user = db.users.find((u) => u.id === req.user.id)
  const payload = req.body || {}
  const department = db.departments.find((d) => d.id === payload.departmentId)
  if (!department || department.collegeId !== user.collegeId || !department.active) {
    return res.status(400).json({ ok: false, error: 'Choose a department that belongs to your college.' })
  }
  const nowIso = new Date().toISOString()
  const ref = nextReference(db.submissions)
  const submission = {
    id: uid('sub'),
    ref,
    type: payload.type,
    title: String(payload.title || '').trim(),
    description: String(payload.description || '').trim(),
    category: payload.category,
    departmentId: payload.departmentId,
    collegeId: user.collegeId,
    priority: payload.priority || 'medium',
    status: 'pending',
    submittedById: user.id,
    anonymous: Boolean(payload.anonymous),
    attachments: Array.isArray(payload.attachments) ? payload.attachments : [],
    location: String(payload.location || '').trim(),
    service: String(payload.service || '').trim(),
    experienceRating: payload.experienceRating || null,
    proposedSolution: String(payload.proposedSolution || '').trim(),
    expectedBenefits: String(payload.expectedBenefits || '').trim(),
    assignedTo: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    infoRequest: '',
    rejectionReason: '',
    resolutionNote: '',
    resolvedAt: null,
    closedAt: null,
    rating: null,
    messages: [],
    timeline: [
      timelineEvent(user, {
        type: 'created',
        title: 'Submission created',
        description: `${payload.anonymous ? 'Anonymous submitter' : user.name} submitted this ${payload.type}.`,
      }, nowIso),
    ],
  }
  const recipients = managementRecipientsFor(db.users, submission)
  db.submissions.unshift(submission)
  db.notifications.unshift(...makeNotifications(recipients, {
    title: `New ${payload.type} awaiting review`,
    message: `${ref} · ${submission.title}`,
    detail: `Routed to ${department.name} · ${payload.priority} priority`,
    submissionId: submission.id,
    kind: 'inbox',
  }, nowIso))
  saveDb(db)
  res.status(201).json({ ok: true, submission })
})

// Add message
router.post('/submissions/:id/messages', authRequired, (req, res) => {
  const db = loadDb()
  const user = db.users.find((u) => u.id === req.user.id)
  const submission = db.submissions.find((s) => s.id === req.params.id)
  if (!submission) return res.status(404).json({ ok: false, error: 'Submission not found.' })
  const internal = Boolean(req.body?.internal)
  const isMgmt = isManagementUser(user)
  if (internal && !isMgmt) return res.status(403).json({ ok: false, error: 'Not allowed.' })
  if (isMgmt) {
    if (!canManageSubmission(user, submission)) return res.status(403).json({ ok: false, error: 'No access.' })
  } else if (submission.submittedById !== user.id) {
    return res.status(403).json({ ok: false, error: 'No access.' })
  }
  const message = String(req.body?.text || '').trim()
  if (!message) return res.status(400).json({ ok: false, error: 'Write a message first.' })
  const nowIso = new Date().toISOString()
  const nextStatus = !isMgmt && submission.status === 'info_requested' ? 'under_review' : submission.status
  submission.messages.push({
    id: uid('msg'), authorId: user.id, authorName: user.name, authorRole: user.role,
    message, internal, at: nowIso,
  })
  submission.timeline.push(timelineEvent(user, {
    type: internal ? 'note' : 'response',
    title: internal ? 'Internal note added' : 'Response added',
    description: message, internal,
  }, nowIso))
  if (nextStatus !== submission.status) {
    submission.timeline.push(timelineEvent(user, {
      type: 'review', title: 'Information provided',
      description: 'The submitter responded and the submission returned to review.',
    }, nowIso))
    submission.status = nextStatus
  }
  submission.updatedAt = nowIso
  if (!internal) {
    const recipients = isMgmt ? [submission.submittedById] : managementRecipientsFor(db.users, submission)
    db.notifications.unshift(...makeNotifications(recipients, {
      title: isMgmt ? 'New response from the campus team' : 'New message from submitter',
      message: `${submission.ref} · ${submission.title}`,
      detail: message, submissionId: submission.id, kind: 'message',
    }, nowIso))
  }
  saveDb(db)
  res.json({ ok: true, submission })
})

function updateSubmission(req, res, handler) {
  const db = loadDb()
  const user = db.users.find((u) => u.id === req.user.id)
  const submission = db.submissions.find((s) => s.id === req.params.id)
  if (!submission) return res.status(404).json({ ok: false, error: 'Submission not found.' })
  if (!canManageSubmission(user, submission)) return res.status(403).json({ ok: false, error: 'No access.' })
  const nowIso = new Date().toISOString()
  const result = handler({ db, user, submission, nowIso, body: req.body || {} })
  if (result?.error) return res.status(400).json({ ok: false, error: result.error })
  submission.updatedAt = nowIso
  saveDb(db)
  res.json({ ok: true, submission })
}

router.post('/submissions/:id/accept', authRequired, requireRoles('admin', 'management'), (req, res) => {
  updateSubmission(req, res, ({ db, user, submission, nowIso, body }) => {
    const department = db.departments.find((d) => d.id === body.departmentId)
    if (!department || department.collegeId !== submission.collegeId) return { error: 'Choose a department within this college.' }
    const flow = flowFor(submission.type)
    submission.status = 'accepted'
    submission.departmentId = body.departmentId
    submission.rejectionReason = ''
    submission.infoRequest = ''
    submission.assignedTo = { name: body.assignee, role: 'Department assignee', departmentId: body.departmentId }
    submission.timeline.push(timelineEvent(user, {
      type: 'accept', title: flow.accepted.timeline,
      description: `${user.name} accepted/acknowledged this ${submission.type} and assigned it to ${body.assignee} (${department.name}).${body.note ? ` Note: ${body.note}` : ''}`,
    }, nowIso))
    db.notifications.unshift(...makeNotifications([submission.submittedById], {
      title: flow.accepted.notification, message: `${submission.ref} · ${submission.title}`,
      detail: `It has been assigned to ${department.name}. ${body.note || 'The team will keep you updated here.'}`,
      submissionId: submission.id, kind: 'status',
    }, nowIso))
  })
})

router.post('/submissions/:id/reject', authRequired, requireRoles('admin', 'management'), (req, res) => {
  updateSubmission(req, res, ({ db, user, submission, nowIso, body }) => {
    const reason = String(body.reason || '').trim()
    if (!reason) return { error: 'Reason required.' }
    const flow = flowFor(submission.type)
    submission.status = 'rejected'; submission.rejectionReason = reason; submission.closedAt = nowIso
    submission.timeline.push(timelineEvent(user, { type: 'reject', title: flow.rejected.timeline, description: reason }, nowIso))
    db.notifications.unshift(...makeNotifications([submission.submittedById], {
      title: flow.rejected.notification, message: `${submission.ref} · ${submission.title}`,
      detail: reason, submissionId: submission.id, kind: 'status',
    }, nowIso))
  })
})

router.post('/submissions/:id/request-info', authRequired, requireRoles('admin', 'management'), (req, res) => {
  updateSubmission(req, res, ({ db, user, submission, nowIso, body }) => {
    const message = String(body.message || '').trim()
    if (!message) return { error: 'Message required.' }
    submission.status = 'info_requested'; submission.infoRequest = message
    submission.timeline.push(timelineEvent(user, { type: 'info', title: 'Additional information requested', description: message }, nowIso))
    db.notifications.unshift(...makeNotifications([submission.submittedById], {
      title: 'More information needed', message: `${submission.ref} · ${submission.title}`,
      detail: message, submissionId: submission.id, kind: 'action',
    }, nowIso))
  })
})

router.post('/submissions/:id/assign', authRequired, requireRoles('admin', 'management'), (req, res) => {
  updateSubmission(req, res, ({ db, user, submission, nowIso, body }) => {
    const department = db.departments.find((d) => d.id === body.departmentId)
    if (!department || department.collegeId !== submission.collegeId) return { error: 'Choose a department within this college.' }
    submission.departmentId = body.departmentId
    submission.assignedTo = { name: body.assignee, role: 'Department assignee', departmentId: body.departmentId }
    submission.timeline.push(timelineEvent(user, { type: 'assign', title: 'Assignment updated', description: `Reassigned to ${body.assignee} (${department.name}).` }, nowIso))
    db.notifications.unshift(...makeNotifications([submission.submittedById], {
      title: 'Your submission was reassigned', message: `${submission.ref} · ${submission.title}`,
      detail: `It is now being handled by ${body.assignee} in ${department.name}.`, submissionId: submission.id, kind: 'status',
    }, nowIso))
  })
})

router.post('/submissions/:id/progress', authRequired, requireRoles('admin', 'management'), (req, res) => {
  updateSubmission(req, res, ({ db, user, submission, nowIso }) => {
    const flow = flowFor(submission.type)
    submission.status = 'in_progress'
    submission.timeline.push(timelineEvent(user, { type: 'progress', title: flow.progress.timeline, description: flow.progress.detail }, nowIso))
    db.notifications.unshift(...makeNotifications([submission.submittedById], {
      title: flow.progress.notification, message: `${submission.ref} · ${submission.title}`,
      detail: flow.progress.detail, submissionId: submission.id, kind: 'status',
    }, nowIso))
  })
})

router.post('/submissions/:id/resolve', authRequired, requireRoles('admin', 'management'), (req, res) => {
  updateSubmission(req, res, ({ db, user, submission, nowIso, body }) => {
    const note = String(body.note || '').trim()
    if (!note) return { error: 'Resolution note required.' }
    const flow = flowFor(submission.type)
    submission.status = 'resolved'; submission.resolutionNote = note; submission.resolvedAt = nowIso
    submission.timeline.push(timelineEvent(user, { type: 'resolve', title: flow.resolved.timeline, description: note }, nowIso))
    db.notifications.unshift(...makeNotifications([submission.submittedById], {
      title: flow.resolved.notification, message: `${submission.ref} · ${submission.title}`,
      detail: note, submissionId: submission.id, kind: 'status',
    }, nowIso))
  })
})

router.post('/submissions/:id/close', authRequired, (req, res) => {
  const db = loadDb()
  const user = db.users.find((u) => u.id === req.user.id)
  const submission = db.submissions.find((s) => s.id === req.params.id)
  if (!submission) return res.status(404).json({ ok: false, error: 'Submission not found.' })
  const nowIso = new Date().toISOString()
  const flow = flowFor(submission.type)

  if (isManagementUser(user)) {
    if (!canManageSubmission(user, submission)) return res.status(403).json({ ok: false, error: 'No access.' })
    submission.status = 'closed'; submission.closedAt = nowIso; submission.updatedAt = nowIso
    submission.timeline.push(timelineEvent(user, { type: 'close', title: flow.closed.timeline, description: 'The case was closed by the management team.' }, nowIso))
    db.notifications.unshift(...makeNotifications([submission.submittedById], {
      title: flow.closed.notification, message: `${submission.ref} · ${submission.title}`,
      detail: flow.closed.detail, submissionId: submission.id, kind: 'status',
    }, nowIso))
    saveDb(db)
    return res.json({ ok: true, submission })
  }

  // user confirm close
  if (submission.submittedById !== user.id) return res.status(403).json({ ok: false, error: 'No access.' })
  const { score, comment } = req.body || {}
  submission.status = 'closed'; submission.closedAt = nowIso; submission.updatedAt = nowIso
  if (score) submission.rating = { score, comment: String(comment || ''), at: nowIso }
  submission.timeline.push(timelineEvent(user, { type: 'close', title: 'Resolution confirmed', description: 'The submitter confirmed the resolution and closed the case.' }, nowIso))
  if (score) submission.timeline.push(timelineEvent(user, { type: 'rating', title: 'Resolution rated', description: `Rated ${score} out of 5.${comment ? ` “${comment}”` : ''}` }, nowIso))
  db.notifications.unshift(...makeNotifications(managementRecipientsFor(db.users, submission), {
    title: 'Resolution confirmed by submitter', message: `${submission.ref} · ${submission.title}`,
    detail: score ? `Rated ${score}/5. ${comment || ''}` : 'The case has been closed.',
    submissionId: submission.id, kind: 'status',
  }, nowIso))
  saveDb(db)
  res.json({ ok: true, submission })
})

// Notifications
router.post('/notifications/:id/read', authRequired, (req, res) => {
  const db = loadDb()
  const n = db.notifications.find((x) => x.id === req.params.id && x.userId === req.user.id)
  if (!n) return res.status(404).json({ ok: false, error: 'Not found' })
  n.read = true; saveDb(db); res.json({ ok: true })
})
router.post('/notifications/read-all', authRequired, (req, res) => {
  const db = loadDb()
  db.notifications.forEach((n) => { if (n.userId === req.user.id) n.read = true })
  saveDb(db); res.json({ ok: true })
})
router.delete('/notifications/:id', authRequired, (req, res) => {
  const db = loadDb()
  db.notifications = db.notifications.filter((n) => !(n.id === req.params.id && n.userId === req.user.id))
  saveDb(db); res.json({ ok: true })
})

// Profile
router.patch('/me', authRequired, (req, res) => {
  const db = loadDb()
  const user = db.users.find((u) => u.id === req.user.id)
  const allowed = ['name', 'phone', 'title', 'preferences']
  for (const k of allowed) if (req.body?.[k] !== undefined) user[k] = req.body[k]
  saveDb(db)
  const { password, ...safe } = user
  res.json({ ok: true, user: safe })
})
router.post('/me/password', authRequired, (req, res) => {
  const db = loadDb()
  const user = db.users.find((u) => u.id === req.user.id)
  const { current, next } = req.body || {}
  if (user.password !== current) return res.status(400).json({ ok: false, error: 'Your current password is incorrect.' })
  if (!next || String(next).length < 8) return res.status(400).json({ ok: false, error: 'Use at least 8 characters.' })
  user.password = String(next); saveDb(db); res.json({ ok: true })
})

export default router
