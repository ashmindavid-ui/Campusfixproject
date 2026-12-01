import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { DB_KEY, MANAGEMENT_ROLES, USER_ROLES } from '../lib/constants'
import { loadDatabase, loadSession, saveDatabase, saveSession } from '../lib/storage'
import { createSeedDatabase } from '../lib/seed'
import { nextReference, uid } from '../lib/utils'
import { api, hasApi, setToken, getToken } from '../lib/api'
import { useToast } from './ToastContext'

const AppContext = createContext(null)

function makeNotifications(userIds, payload, nowIso) {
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

function timelineEvent(actor, event, nowIso) {
  return {
    id: uid('ev'),
    at: nowIso,
    actorName: actor?.name || 'CampusFix system',
    internal: false,
    ...event,
  }
}

const TYPE_FLOW = {
  complaint: {
    accepted: { timeline: 'Submission accepted', notification: 'Your submission was accepted', toast: 'Submission accepted' },
    rejected: { timeline: 'Submission rejected', notification: 'An update on your submission', toast: 'Submission rejected' },
    progress: { timeline: 'Work in progress', notification: 'Progress update on your submission', detail: 'The assigned team has started working on your submission.', toast: 'Marked in progress' },
    resolved: { timeline: 'Marked as resolved', notification: 'Your issue has been resolved', toast: 'Marked as resolved' },
    closed: { timeline: 'Case closed', notification: 'Your case has been closed', detail: 'This submission is now closed. Thank you for helping improve campus life.', toast: 'Case closed' },
  },
  feedback: {
    accepted: { timeline: 'Feedback acknowledged', notification: 'Your feedback was acknowledged', toast: 'Feedback acknowledged' },
    rejected: { timeline: 'Feedback noted', notification: 'Your feedback was reviewed', toast: 'Feedback marked as noted' },
    progress: { timeline: 'Follow-up in progress', notification: 'Update on your feedback', detail: 'The team is following up on your feedback.', toast: 'Marked as in follow-up' },
    resolved: { timeline: 'Feedback addressed', notification: 'Your feedback has been addressed', toast: 'Marked as addressed' },
    closed: { timeline: 'Feedback closed', notification: 'Your feedback has been closed', detail: 'This feedback is now closed. Thank you for helping improve campus life.', toast: 'Feedback closed' },
  },
  suggestion: {
    accepted: { timeline: 'Suggestion approved', notification: 'Your suggestion was approved', toast: 'Suggestion approved' },
    rejected: { timeline: 'Suggestion not taken forward', notification: 'Decision on your suggestion', toast: 'Suggestion not taken forward' },
    progress: { timeline: 'Implementation started', notification: 'Update on your suggestion', detail: 'The team has started working on your suggestion.', toast: 'Marked as implementing' },
    resolved: { timeline: 'Suggestion implemented', notification: 'Your suggestion has been implemented', toast: 'Marked as implemented' },
    closed: { timeline: 'Suggestion closed', notification: 'Your suggestion has been closed', detail: 'This suggestion is now closed. Thank you for helping improve campus life.', toast: 'Suggestion closed' },
  },
}

function flowFor(type) {
  return TYPE_FLOW[type] || TYPE_FLOW.complaint
}

function userCollegeIds(user) {
  if (!user) return []
  if (Array.isArray(user.collegeIds) && user.collegeIds.length) return user.collegeIds
  return user.collegeId ? [user.collegeId] : []
}

function isManagementUser(user) {
  return Boolean(user && MANAGEMENT_ROLES.includes(user.role))
}

function userDepartmentIds(user) {
  if (!user) return []
  if (Array.isArray(user.departmentIds) && user.departmentIds.length) return user.departmentIds
  return user.departmentId ? [user.departmentId] : []
}

function managementRecipientsFor(users, submission) {
  return users
    .filter((user) => {
      if (!user.active || !MANAGEMENT_ROLES.includes(user.role)) return false
      if (!userCollegeIds(user).includes(submission.collegeId)) return false
      if (user.role === 'admin') return true
      return userDepartmentIds(user).includes(submission.departmentId)
    })
    .map((user) => user.id)
}

export function AppProvider({ children }) {
  const { toast } = useToast()
  const apiMode = hasApi()
  const [db, setDb] = useState(() => (apiMode ? { ...createSeedDatabase(), users: [], submissions: [], notifications: [] } : loadDatabase()))
  const [session, setSession] = useState(() => loadSession())

  useEffect(() => {
    if (!apiMode) saveDatabase(db)
  }, [db, apiMode])

  useEffect(() => {
    saveSession(session)
  }, [session])

  const refreshFromApi = useCallback(async (collegeId) => {
    if (!apiMode || !getToken()) return
    try {
      const res = await api.bootstrap(collegeId)
      const d = res.data
      setDb((prev) => ({
        ...prev,
        settings: d.settings || prev.settings,
        colleges: d.colleges || prev.colleges,
        departments: d.departments || prev.departments,
        users: d.users || prev.users,
        submissions: d.submissions || prev.submissions,
        notifications: d.notifications || prev.notifications,
      }))
    } catch (err) {
      console.warn('CampusFix API bootstrap failed', err)
      if (err.status === 401) {
        setToken('')
        setSession(null)
      }
    }
  }, [apiMode])

  useEffect(() => {
    if (apiMode) refreshFromApi(session?.collegeId)
  }, [apiMode, refreshFromApi, session?.collegeId, session?.userId])

  const currentUser = useMemo(
    () => db.users.find((user) => user.id === session?.userId && user.active) || null,
    [db.users, session],
  )

  useEffect(() => {
    if (session && !currentUser) setSession(null)
  }, [session, currentUser])

  const colleges = db.colleges
  const allDepartments = db.departments

  const authorizedCollegeIds = useMemo(() => {
    if (!currentUser) return []
    if (isManagementUser(currentUser)) return userCollegeIds(currentUser)
    return currentUser.collegeId ? [currentUser.collegeId] : []
  }, [currentUser])

  const requestedCollegeId = session?.collegeId
  const activeCollegeId = useMemo(() => {
    if (!currentUser) return null
    if (requestedCollegeId === 'all' && authorizedCollegeIds.length > 1) return 'all'
    if (requestedCollegeId && authorizedCollegeIds.includes(requestedCollegeId)) {
      return requestedCollegeId
    }
    return authorizedCollegeIds[0] || currentUser.collegeId || null
  }, [currentUser, requestedCollegeId, authorizedCollegeIds])

  const currentCollege = useMemo(
    () => colleges.find((college) => college.id === activeCollegeId) || null,
    [colleges, activeCollegeId],
  )

  const scopedCollegeIds = useMemo(
    () => (activeCollegeId === 'all' ? authorizedCollegeIds : activeCollegeId ? [activeCollegeId] : []),
    [activeCollegeId, authorizedCollegeIds],
  )

  const departments = useMemo(() => {
    const scoped = allDepartments.filter((department) =>
      scopedCollegeIds.includes(department.collegeId),
    )
    if (currentUser && isManagementUser(currentUser) && currentUser.role !== 'admin') {
      const assigned = userDepartmentIds(currentUser)
      return scoped.filter((department) => assigned.includes(department.id))
    }
    return scoped
  }, [allDepartments, scopedCollegeIds, currentUser])

  const submissions = useMemo(() => {
    if (!currentUser) return []
    if (USER_ROLES.includes(currentUser.role)) {
      return db.submissions.filter(
        (submission) =>
          submission.submittedById === currentUser.id &&
          submission.collegeId === currentUser.collegeId,
      )
    }
    if (!isManagementUser(currentUser)) return []
    return db.submissions.filter((submission) => {
      if (!scopedCollegeIds.includes(submission.collegeId)) return false
      if (currentUser.role === 'admin') return true
      return userDepartmentIds(currentUser).includes(submission.departmentId)
    })
  }, [db.submissions, currentUser, scopedCollegeIds])

  const notifications = useMemo(() => {
    if (!currentUser) return []
    return db.notifications
      .filter((item) => item.userId === currentUser.id)
      .sort((a, b) => new Date(b.at) - new Date(a.at))
  }, [db.notifications, currentUser])

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  )

  const canManageSubmission = useCallback(
    (submission) => {
      if (!currentUser || !isManagementUser(currentUser) || !submission) return false
      if (!userCollegeIds(currentUser).includes(submission.collegeId)) return false
      if (currentUser.role === 'admin') return true
      return userDepartmentIds(currentUser).includes(submission.departmentId)
    },
    [currentUser],
  )

  const setActiveCollege = useCallback(
    (collegeId) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' }
      const allowed = isManagementUser(currentUser)
        ? userCollegeIds(currentUser)
        : currentUser.collegeId
          ? [currentUser.collegeId]
          : []
      if (collegeId === 'all') {
        if (allowed.length < 2) {
          return { ok: false, error: 'You are not authorised to view every college.' }
        }
      } else {
        if (!allowed.includes(collegeId)) {
          return { ok: false, error: 'You are not authorised for this college.' }
        }
        const college = db.colleges.find((item) => item.id === collegeId)
        if (!college || !college.active) {
          return { ok: false, error: 'This college is not currently active.' }
        }
      }
      setSession((prev) => ({
        ...(prev || {}),
        userId: currentUser.id,
        collegeId,
      }))
      return { ok: true }
    },
    [currentUser, db.colleges],
  )

  const login = useCallback(
    async (email, password, portal = 'user', collegeId) => {
      if (apiMode) {
        try {
          const res = await api.login({ email, password, portal, collegeId })
          setToken(res.token)
          setSession({ userId: res.user.id, collegeId: res.collegeId, loggedInAt: new Date().toISOString() })
          await refreshFromApi(res.collegeId)
          return { ok: true, user: res.user, collegeId: res.collegeId }
        } catch (err) {
          return { ok: false, error: err.message, wrongPortal: err.data?.wrongPortal }
        }
      }

      const normalized = String(email || '').trim().toLowerCase()
      const user = db.users.find((item) => item.email.toLowerCase() === normalized)
      if (!user || user.password !== password) {
        return { ok: false, error: 'The email or password you entered is incorrect.' }
      }
      if (!user.active) {
        return { ok: false, error: 'This account has been deactivated. Contact your administrator.' }
      }
      if (portal === 'management' && !MANAGEMENT_ROLES.includes(user.role)) {
        return {
          ok: false,
          error: 'This is a user account. Please sign in through the user portal.',
          wrongPortal: 'user',
        }
      }
      if (portal === 'user' && !USER_ROLES.includes(user.role)) {
        return {
          ok: false,
          error: 'This is a management account. Please use the management sign-in.',
          wrongPortal: 'management',
        }
      }
      if (!collegeId) {
        return { ok: false, error: 'Select your college to continue.' }
      }
      const college = db.colleges.find((item) => item.id === collegeId)
      if (!college || !college.active) {
        return { ok: false, error: 'The selected college is not available. Choose another college.' }
      }
      if (!userCollegeIds(user).includes(collegeId)) {
        return {
          ok: false,
          error: `This account is not registered with ${college.name}. Choose the college linked to your account.`,
        }
      }
      setSession({ userId: user.id, collegeId, loggedInAt: new Date().toISOString() })
      return { ok: true, user, collegeId }
    },
    [apiMode, db.users, db.colleges, refreshFromApi],
  )

  const logout = useCallback(() => {
    setToken('')
    setSession(null)
  }, [])

  const createSubmission = useCallback(
    async (payload) => {
      if (!currentUser) return { ok: false, error: 'You need to be signed in.' }
      if (!USER_ROLES.includes(currentUser.role)) {
        return { ok: false, error: 'Only students and staff can create submissions.' }
      }
      if (apiMode) {
        try {
          const res = await api.createSubmission(payload)
          await refreshFromApi(session?.collegeId)
          toast({
            title: 'Submission received',
            description: `Your reference is ${res.submission.ref}. You can track every update from My submissions.`,
          })
          return { ok: true, submission: res.submission }
        } catch (err) {
          return { ok: false, error: err.message }
        }
      }
      const collegeId = currentUser.collegeId
      const department = db.departments.find((item) => item.id === payload.departmentId)
      if (!department || department.collegeId !== collegeId || !department.active) {
        return { ok: false, error: 'Choose a department that belongs to your college.' }
      }
      const nowIso = new Date().toISOString()
      const ref = nextReference(db.submissions)
      const submission = {
        id: uid('sub'),
        ref,
        type: payload.type,
        title: payload.title.trim(),
        description: payload.description.trim(),
        category: payload.category,
        departmentId: payload.departmentId,
        collegeId,
        priority: payload.priority,
        status: 'pending',
        submittedById: currentUser.id,
        anonymous: Boolean(payload.anonymous),
        attachments: payload.attachments || [],
        location: payload.location?.trim() || '',
        service: payload.service?.trim() || '',
        experienceRating: payload.experienceRating || null,
        proposedSolution: payload.proposedSolution?.trim() || '',
        expectedBenefits: payload.expectedBenefits?.trim() || '',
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
          timelineEvent(
            currentUser,
            {
              type: 'created',
              title: 'Submission created',
              description: `${payload.anonymous ? 'Anonymous submitter' : currentUser.name} submitted this ${payload.type}.`,
            },
            nowIso,
          ),
        ],
      }

      const recipients = managementRecipientsFor(db.users, submission)

      setDb((prev) => ({
        ...prev,
        submissions: [submission, ...prev.submissions],
        notifications: [
          ...makeNotifications(
            recipients,
            {
              title: `New ${payload.type} awaiting review`,
              message: `${ref} · ${submission.title}`,
              detail: `Routed to ${department.name} · ${payload.priority} priority`,
              submissionId: submission.id,
              kind: 'inbox',
            },
            nowIso,
          ),
          ...prev.notifications,
        ],
      }))

      toast({
        title: 'Submission received',
        description: `Your reference is ${ref}. You can track every update from My submissions.`,
      })
      return { ok: true, submission }
    },
    [apiMode, currentUser, db.departments, db.submissions, db.users, refreshFromApi, session?.collegeId, toast],
  )

  const addMessage = useCallback(
    async (submissionId, text, internal = false) => {
      if (!currentUser) return { ok: false, error: 'You need to be signed in.' }
      const isManagement = isManagementUser(currentUser)
      if (internal && !isManagement) return { ok: false, error: 'Not allowed.' }
      const message = text.trim()
      if (!message) return { ok: false, error: 'Write a message first.' }
      if (apiMode) {
        try {
          await api.message(submissionId, { text: message, internal })
          await refreshFromApi(session?.collegeId)
          toast({
            title: internal ? 'Internal note added' : 'Message sent',
            description: internal ? 'Only the management team can see this note.' : 'The other party has been notified.',
          })
          return { ok: true }
        } catch (err) {
          return { ok: false, error: err.message }
        }
      }

      const targetSubmission = db.submissions.find((item) => item.id === submissionId)
      if (!targetSubmission) return { ok: false, error: 'Submission not found.' }
      if (isManagement) {
        if (!canManageSubmission(targetSubmission)) {
          return { ok: false, error: 'You do not have access to this submission.' }
        }
      } else if (targetSubmission.submittedById !== currentUser.id) {
        return { ok: false, error: 'You do not have access to this submission.' }
      }

      const nowIso = new Date().toISOString()
      let recipients = []

      setDb((prev) => {
        const submission = prev.submissions.find((item) => item.id === submissionId)
        if (!submission) return prev
        const nextStatus =
          !isManagement && submission.status === 'info_requested' ? 'under_review' : submission.status

        const newMessage = {
          id: uid('msg'),
          authorId: currentUser.id,
          authorName: currentUser.name,
          authorRole: currentUser.role,
          message,
          internal,
          at: nowIso,
        }

        const events = [
          timelineEvent(
            currentUser,
            {
              type: internal ? 'note' : 'response',
              title: internal ? 'Internal note added' : 'Response added',
              description: message,
              internal,
            },
            nowIso,
          ),
        ]
        if (nextStatus !== submission.status) {
          events.push(
            timelineEvent(
              currentUser,
              {
                type: 'review',
                title: 'Information provided',
                description: 'The submitter responded and the submission returned to review.',
              },
              nowIso,
            ),
          )
        }

        const updated = {
          ...submission,
          status: nextStatus,
          updatedAt: nowIso,
          messages: [...submission.messages, newMessage],
          timeline: [...submission.timeline, ...events],
        }

        if (!internal) {
          if (isManagement) {
            recipients = [submission.submittedById]
          } else {
            recipients = managementRecipientsFor(prev.users, submission)
          }
        }

        const newNotifications = internal
          ? []
          : makeNotifications(
              recipients,
              {
                title: isManagement ? 'New response from the campus team' : 'New message from submitter',
                message: `${submission.ref} · ${submission.title}`,
                detail: message,
                submissionId: submission.id,
                kind: 'message',
              },
              nowIso,
            )

        return {
          ...prev,
          submissions: prev.submissions.map((item) => (item.id === submissionId ? updated : item)),
          notifications: [...newNotifications, ...prev.notifications],
        }
      })

      toast({
        title: internal ? 'Internal note added' : 'Message sent',
        description: internal
          ? 'Only the management team can see this note.'
          : 'The other party has been notified.',
      })
      return { ok: true }
    },
    [apiMode, canManageSubmission, currentUser, db.submissions, refreshFromApi, session?.collegeId, toast],
  )

  const managementUpdate = useCallback(
    (submissionId, options) => {
      if (!currentUser || !isManagementUser(currentUser)) {
        return { ok: false, error: 'Not allowed.' }
      }
      const target = db.submissions.find((item) => item.id === submissionId)
      if (!target) return { ok: false, error: 'Submission not found.' }
      if (!canManageSubmission(target)) {
        return { ok: false, error: 'You do not have access to this submission.' }
      }
      if (options.fields?.departmentId) {
        const department = db.departments.find((item) => item.id === options.fields.departmentId)
        if (!department || department.collegeId !== target.collegeId) {
          return { ok: false, error: 'Choose a department within this college.' }
        }
      }
      const nowIso = new Date().toISOString()

      setDb((prev) => {
        const submission = prev.submissions.find((item) => item.id === submissionId)
        if (!submission) return prev
        const updated = {
          ...submission,
          ...options.fields,
          updatedAt: nowIso,
        }
        if (options.timeline) {
          updated.timeline = [
            ...submission.timeline,
            timelineEvent(currentUser, options.timeline, nowIso),
          ]
        }
        const newNotifications = options.notification
          ? makeNotifications(
              [submission.submittedById],
              {
                ...options.notification,
                message: `${submission.ref} · ${submission.title}`,
                submissionId: submission.id,
              },
              nowIso,
            )
          : []
        return {
          ...prev,
          submissions: prev.submissions.map((item) => (item.id === submissionId ? updated : item)),
          notifications: [...newNotifications, ...prev.notifications],
        }
      })

      if (options.toast) toast(options.toast)
      return { ok: true }
    },
    [canManageSubmission, currentUser, db.departments, db.submissions, toast],
  )

  const acceptSubmission = useCallback(
    async (submissionId, { departmentId, assignee, note }) => {
      if (apiMode) { try { await api.action(submissionId, 'accept', { departmentId, assignee, note }); await refreshFromApi(session?.collegeId); toast({ title: 'Submission accepted', description: `Assigned to ${assignee}.` }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }
      const department = db.departments.find((item) => item.id === departmentId)
      const type = db.submissions.find((item) => item.id === submissionId)?.type
      const flow = flowFor(type)
      const detail =
        type === 'feedback'
          ? `It has been shared with ${department?.name}.`
          : type === 'suggestion'
            ? `It has been assigned to ${department?.name} for implementation planning.`
            : `It has been assigned to ${department?.name}.`
      return managementUpdate(submissionId, {
        fields: {
          status: 'accepted',
          departmentId,
          rejectionReason: '',
          infoRequest: '',
          assignedTo: {
            name: assignee,
            role: 'Department assignee',
            departmentId,
          },
        },
        timeline: {
          type: 'accept',
          title: flow.accepted.timeline,
          description: `${currentUser?.name} ${type === 'feedback' ? 'acknowledged' : type === 'suggestion' ? 'approved' : 'accepted'} this ${type === 'feedback' ? 'feedback' : type === 'suggestion' ? 'suggestion' : 'submission'} and assigned it to ${assignee} (${department?.name}).${note ? ` Note: ${note}` : ''}`,
        },
        notification: {
          title: flow.accepted.notification,
          detail: `${detail} ${note || 'The team will keep you updated here.'}`,
          kind: 'status',
        },
        toast: {
          title: flow.accepted.toast,
          description: `Assigned to ${assignee} · ${department?.name}.`,
        },
      })
    },
    [apiMode, currentUser, db.departments, db.submissions, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const rejectSubmission = useCallback(
    async (submissionId, reason) => {
      if (apiMode) { try { await api.action(submissionId, 'reject', { reason }); await refreshFromApi(session?.collegeId); toast({ title: 'Submission rejected', tone: 'info' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }
      const type = db.submissions.find((item) => item.id === submissionId)?.type
      const flow = flowFor(type)
      const detail =
        type === 'feedback'
          ? `The team added a note: ${reason}`
          : type === 'suggestion'
            ? `The team decided not to proceed: ${reason}`
            : `It was not accepted. Reason: ${reason}`
      return managementUpdate(submissionId, {
        fields: {
          status: 'rejected',
          rejectionReason: reason,
          closedAt: new Date().toISOString(),
        },
        timeline: {
          type: 'reject',
          title: flow.rejected.timeline,
          description: reason,
        },
        notification: {
          title: flow.rejected.notification,
          detail,
          kind: 'status',
        },
        toast: {
          title: flow.rejected.toast,
          description: 'The submitter has been notified with the reason.',
          tone: 'info',
        },
      })
    },
    [apiMode, db.submissions, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const requestInfo = useCallback(
    async (submissionId, message) => {
      if (apiMode) { try { await api.action(submissionId, 'request-info', { message }); await refreshFromApi(session?.collegeId); toast({ title: 'Information requested' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }
      return managementUpdate(submissionId, {
        fields: { status: 'info_requested', infoRequest: message },
        timeline: {
          type: 'info',
          title: 'Additional information requested',
          description: message,
        },
        notification: {
          title: 'More information needed',
          detail: message,
          kind: 'action',
        },
        toast: {
          title: 'Information requested',
          description: 'The submitter can now reply from their submission page.',
        },
      })
    },
    [apiMode, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const assignSubmission = useCallback(
    async (submissionId, { departmentId, assignee }) => {
      if (apiMode) { try { await api.action(submissionId, 'assign', { departmentId, assignee }); await refreshFromApi(session?.collegeId); toast({ title: 'Assignment updated' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }
      const department = db.departments.find((item) => item.id === departmentId)
      return managementUpdate(submissionId, {
        fields: {
          departmentId,
          assignedTo: { name: assignee, role: 'Department assignee', departmentId },
        },
        timeline: {
          type: 'assign',
          title: 'Assignment updated',
          description: `Reassigned to ${assignee} (${department?.name}).`,
        },
        notification: {
          title: 'Your submission was reassigned',
          detail: `It is now being handled by ${assignee} in ${department?.name}.`,
          kind: 'status',
        },
        toast: {
          title: 'Assignment updated',
          description: `${assignee} · ${department?.name}.`,
        },
      })
    },
    [apiMode, db.departments, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const startProgress = useCallback(
    async (submissionId) => {
      if (apiMode) { try { await api.action(submissionId, 'progress'); await refreshFromApi(session?.collegeId); toast({ title: 'Marked in progress' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }
      const type = db.submissions.find((item) => item.id === submissionId)?.type
      const flow = flowFor(type)
      return managementUpdate(submissionId, {
        fields: { status: 'in_progress' },
        timeline: {
          type: 'progress',
          title: flow.progress.timeline,
          description: flow.progress.detail,
        },
        notification: {
          title: flow.progress.notification,
          detail: flow.progress.detail,
          kind: 'status',
        },
        toast: {
          title: flow.progress.toast,
          description: 'The submitter has been notified.',
        },
      })
    },
    [apiMode, db.submissions, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const resolveSubmission = useCallback(
    async (submissionId, note) => {
      if (apiMode) { try { await api.action(submissionId, 'resolve', { note }); await refreshFromApi(session?.collegeId); toast({ title: 'Marked as resolved' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }
      const type = db.submissions.find((item) => item.id === submissionId)?.type
      const flow = flowFor(type)
      return managementUpdate(submissionId, {
        fields: {
          status: 'resolved',
          resolutionNote: note,
          resolvedAt: new Date().toISOString(),
        },
        timeline: {
          type: 'resolve',
          title: flow.resolved.timeline,
          description: note,
        },
        notification: {
          title: flow.resolved.notification,
          detail: note,
          kind: 'status',
        },
        toast: {
          title: flow.resolved.toast,
          description: 'The submitter can now confirm and close the case.',
        },
      })
    },
    [apiMode, db.submissions, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const closeSubmission = useCallback(
    async (submissionId) => {
      if (apiMode) { try { await api.action(submissionId, 'close'); await refreshFromApi(session?.collegeId); toast({ title: 'Case closed' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }
      const type = db.submissions.find((item) => item.id === submissionId)?.type
      const flow = flowFor(type)
      return managementUpdate(submissionId, {
        fields: { status: 'closed', closedAt: new Date().toISOString() },
        timeline: {
          type: 'close',
          title: flow.closed.timeline,
          description: 'The case was closed by the management team.',
        },
        notification: {
          title: flow.closed.notification,
          detail: flow.closed.detail,
          kind: 'status',
        },
        toast: {
          title: flow.closed.toast,
          description: 'The submitter has been notified.',
        },
      })
    },
    [apiMode, db.submissions, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const userCloseSubmission = useCallback(
    async (submissionId, { score, comment }) => {
      if (apiMode) { try { await api.action(submissionId, 'close', { score, comment }); await refreshFromApi(session?.collegeId); toast({ title: 'Case closed' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }
      if (!currentUser) return { ok: false, error: 'Not signed in.' }
      const target = db.submissions.find((item) => item.id === submissionId)
      if (!target || target.submittedById !== currentUser.id) {
        return { ok: false, error: 'You do not have access to this submission.' }
      }
      const nowIso = new Date().toISOString()
      setDb((prev) => {
        const submission = prev.submissions.find((item) => item.id === submissionId)
        if (!submission) return prev
        const recipients = managementRecipientsFor(prev.users, submission)
        const events = [
          timelineEvent(
            currentUser,
            {
              type: 'close',
              title: 'Resolution confirmed',
              description: 'The submitter confirmed the resolution and closed the case.',
            },
            nowIso,
          ),
        ]
        if (score) {
          events.push(
            timelineEvent(
              currentUser,
              {
                type: 'rating',
                title: 'Resolution rated',
                description: `Rated ${score} out of 5.${comment ? ` “${comment}”` : ''}`,
              },
              nowIso,
            ),
          )
        }
        const updated = {
          ...submission,
          status: 'closed',
          closedAt: nowIso,
          updatedAt: nowIso,
          rating: score ? { score, comment, at: nowIso } : submission.rating,
          timeline: [...submission.timeline, ...events],
        }
        return {
          ...prev,
          submissions: prev.submissions.map((item) => (item.id === submissionId ? updated : item)),
          notifications: [
            ...makeNotifications(
              recipients,
              {
                title: 'Resolution confirmed by submitter',
                message: `${submission.ref} · ${submission.title}`,
                detail: score ? `Rated ${score}/5. ${comment || ''}` : 'The case has been closed.',
                submissionId: submission.id,
                kind: 'status',
              },
              nowIso,
            ),
            ...prev.notifications,
          ],
        }
      })
      toast({
        title: 'Case closed',
        description: score ? 'Thank you for your feedback.' : 'The case has been closed.',
      })
      return { ok: true }
    },
    [apiMode, currentUser, db.submissions, refreshFromApi, session?.collegeId, toast],
  )

  const rateSubmission = useCallback(
    (submissionId, score, comment) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' }
      const target = db.submissions.find((item) => item.id === submissionId)
      if (!target || target.submittedById !== currentUser.id) {
        return { ok: false, error: 'You do not have access to this submission.' }
      }
      const nowIso = new Date().toISOString()
      setDb((prev) => ({
        ...prev,
        submissions: prev.submissions.map((item) =>
          item.id === submissionId
            ? {
                ...item,
                rating: { score, comment, at: nowIso },
                updatedAt: nowIso,
                timeline: [
                  ...item.timeline,
                  timelineEvent(
                    currentUser,
                    {
                      type: 'rating',
                      title: 'Resolution rated',
                      description: `Rated ${score} out of 5.${comment ? ` “${comment}”` : ''}`,
                    },
                    nowIso,
                  ),
                ],
              }
            : item,
        ),
      }))
      toast({ title: 'Rating saved', description: 'Thanks for helping us improve.' })
      return { ok: true }
    },
    [currentUser, db.submissions, toast],
  )

  const markNotificationRead = useCallback(async (notificationId) => {
    if (apiMode) {
      try { await api.readNotification(notificationId); await refreshFromApi(session?.collegeId) } catch {}
      return
    }
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((item) =>
        item.id === notificationId ? { ...item, read: true } : item,
      ),
    }))
  }, [apiMode, refreshFromApi, session?.collegeId])

  const markAllNotificationsRead = useCallback(async () => {
    if (!currentUser) return
    if (apiMode) {
      try { await api.readAllNotifications(); await refreshFromApi(session?.collegeId) } catch {}
    } else {
      setDb((prev) => ({
        ...prev,
        notifications: prev.notifications.map((item) =>
          item.userId === currentUser.id ? { ...item, read: true } : item,
        ),
      }))
    }
    toast({ title: 'All caught up', description: 'Every notification is marked as read.' })
  }, [apiMode, currentUser, refreshFromApi, session?.collegeId, toast])

  const deleteNotification = useCallback(async (notificationId) => {
    if (apiMode) {
      try { await api.deleteNotification(notificationId); await refreshFromApi(session?.collegeId) } catch {}
      return
    }
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((item) => item.id !== notificationId),
    }))
  }, [apiMode, refreshFromApi, session?.collegeId])

  const saveProfile = useCallback(
    async (patch) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' }
      if (apiMode) {
        try { await api.saveProfile(patch); await refreshFromApi(session?.collegeId); toast({ title: 'Profile updated', description: 'Your changes have been saved.' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } }
      }
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((user) => user.id === currentUser.id ? { ...user, ...patch } : user),
      }))
      toast({ title: 'Profile updated', description: 'Your changes have been saved.' })
      return { ok: true }
    },
    [apiMode, currentUser, refreshFromApi, session?.collegeId, toast],
  )

  const changePassword = useCallback(
    async (current, next) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' }
      if (apiMode) {
        try { await api.changePassword({ current, next }); toast({ title: 'Password changed', description: 'Use your new password next time you sign in.' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } }
      }
      if (currentUser.password !== current) {
        return { ok: false, error: 'Your current password is incorrect.' }
      }
      if (next.length < 8) return { ok: false, error: 'Use at least 8 characters.' }
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((user) => user.id === currentUser.id ? { ...user, password: next } : user),
      }))
      toast({ title: 'Password changed', description: 'Use your new password next time you sign in.' })
      return { ok: true }
    },
    [apiMode, currentUser, toast],
  )

  const addUser = useCallback(
    (payload) => {
      const email = payload.email.trim().toLowerCase()
      if (db.users.some((user) => user.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists.' }
      }
      const name = payload.name?.trim()
      if (!name) return { ok: false, error: 'Enter the person’s full name.' }
      const role = payload.role
      if (![...USER_ROLES, ...MANAGEMENT_ROLES].includes(role)) {
        return { ok: false, error: 'Choose a valid role.' }
      }
      const college = db.colleges.find((item) => item.id === payload.collegeId)
      if (!college || !college.active) {
        return { ok: false, error: 'Choose an active college for this account.' }
      }
      const collegeDepartments = db.departments.filter(
        (department) => department.collegeId === college.id,
      )
      let departmentId = payload.departmentId || null
      let departmentIds = []
      if (role === 'management') {
        departmentIds = (
          Array.isArray(payload.departmentIds) && payload.departmentIds.length
            ? payload.departmentIds
            : departmentId
              ? [departmentId]
              : []
        ).filter((id) => collegeDepartments.some((department) => department.id === id))
        if (!departmentIds.length) {
          return { ok: false, error: 'Assign at least one department to this management account.' }
        }
        departmentId = departmentIds[0]
      } else if (role === 'admin') {
        departmentIds = []
        departmentId = payload.departmentId || null
      } else {
        if (!departmentId || !collegeDepartments.some((department) => department.id === departmentId)) {
          return { ok: false, error: 'Choose a department within the selected college.' }
        }
        departmentIds = [departmentId]
      }
      const department = db.departments.find((item) => item.id === departmentId)
      const user = {
        id: uid('u'),
        name,
        email,
        password: payload.password || 'welcome123',
        role,
        collegeId: college.id,
        ...(role === 'admin'
          ? {
              collegeIds: (
                Array.isArray(payload.collegeIds) && payload.collegeIds.length
                  ? payload.collegeIds
                  : db.colleges.filter((item) => item.active).map((item) => item.id)
              ).filter((id) => db.colleges.some((item) => item.id === id)),
            }
          : {}),
        departmentId,
        departmentIds,
        department: department?.name || payload.department || '',
        identifier: payload.identifier || '—',
        phone: payload.phone || '',
        joinedAt: new Date().toISOString().slice(0, 10),
        active: true,
        title: payload.title || 'Campus member',
        preferences: { emailUpdates: true, inApp: true, digest: 'weekly' },
      }
      setDb((prev) => ({ ...prev, users: [...prev.users, user] }))
      toast({
        title: 'Account created',
        description: `${user.name} can now sign in with ${user.email}.`,
      })
      return { ok: true, user }
    },
    [db.colleges, db.departments, db.users, toast],
  )

  const updateUser = useCallback(
    (userId, patch) => {
      const target = db.users.find((user) => user.id === userId)
      if (!target) return { ok: false, error: 'Account not found.' }
      const email = patch.email?.trim().toLowerCase()
      if (
        email &&
        db.users.some((user) => user.id !== userId && user.email.toLowerCase() === email)
      ) {
        return { ok: false, error: 'Another account already uses this email.' }
      }
      const role = patch.role || target.role
      const collegeId = patch.collegeId || target.collegeId
      const college = db.colleges.find((item) => item.id === collegeId)
      if (!college || !college.active) {
        return { ok: false, error: 'Choose an active college for this account.' }
      }
      const collegeDepartments = db.departments.filter(
        (department) => department.collegeId === college.id,
      )
      const next = { ...patch, ...(email ? { email } : {}), collegeId: college.id, role }
      if (role === 'management') {
        const requested = Array.isArray(patch.departmentIds)
          ? patch.departmentIds
          : patch.departmentId
            ? [patch.departmentId]
            : userDepartmentIds(target)
        const departmentIds = requested.filter((id) =>
          collegeDepartments.some((department) => department.id === id),
        )
        if (!departmentIds.length) {
          return { ok: false, error: 'Assign at least one department to this management account.' }
        }
        next.departmentIds = departmentIds
        next.departmentId = departmentIds[0]
        next.department =
          collegeDepartments.find((department) => department.id === departmentIds[0])?.name || ''
      } else if (role === 'admin') {
        next.collegeIds = (
          Array.isArray(patch.collegeIds) && patch.collegeIds.length
            ? patch.collegeIds
            : db.colleges.filter((item) => item.active).map((item) => item.id)
        ).filter((id) => db.colleges.some((item) => item.id === id))
        next.departmentIds = []
        next.departmentId = patch.departmentId || target.departmentId || null
        next.department =
          db.departments.find((department) => department.id === next.departmentId)?.name ||
          patch.department ||
          ''
      } else {
        const departmentId = patch.departmentId || target.departmentId
        if (
          !departmentId ||
          !collegeDepartments.some((department) => department.id === departmentId)
        ) {
          return { ok: false, error: 'Choose a department within the selected college.' }
        }
        next.departmentId = departmentId
        next.departmentIds = [departmentId]
        next.department =
          collegeDepartments.find((department) => department.id === departmentId)?.name || ''
      }
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((user) => (user.id === userId ? { ...user, ...next } : user)),
      }))
      toast({ title: 'Account updated', description: 'The changes are now live.' })
      return { ok: true }
    },
    [db.colleges, db.departments, db.users, toast],
  )

  const toggleUser = useCallback(
    (userId) => {
      if (userId === currentUser?.id) {
        return { ok: false, error: 'You cannot deactivate your own account.' }
      }
      const target = db.users.find((user) => user.id === userId)
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((user) =>
          user.id === userId ? { ...user, active: !user.active } : user,
        ),
      }))
      toast({
        title: target?.active ? 'Account deactivated' : 'Account reactivated',
        description: target ? target.name : '',
      })
      return { ok: true }
    },
    [currentUser, db.users, toast],
  )

  const resetUserPassword = useCallback(
    (userId, password) => {
      if (!password || password.length < 8) {
        return { ok: false, error: 'Use at least 8 characters.' }
      }
      const target = db.users.find((user) => user.id === userId)
      if (!target) return { ok: false, error: 'Account not found.' }
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((user) =>
          user.id === userId ? { ...user, password } : user,
        ),
      }))
      toast({
        title: 'Password reset',
        description: `A new password was set for ${target.name}.`,
      })
      return { ok: true }
    },
    [db.users, toast],
  )

  const addCollege = useCallback(
    (payload) => {
      const name = payload.name?.trim()
      const code = payload.code?.trim().toUpperCase()
      if (!name) return { ok: false, error: 'Enter the college name.' }
      if (!code) return { ok: false, error: 'Enter a short college code.' }
      if (db.colleges.some((college) => college.name.toLowerCase() === name.toLowerCase())) {
        return { ok: false, error: 'A college with this name already exists.' }
      }
      if (db.colleges.some((college) => college.code.toUpperCase() === code)) {
        return { ok: false, error: 'A college with this code already exists.' }
      }
      const college = {
        id: uid('c'),
        name,
        shortName: payload.shortName?.trim() || name,
        code,
        deanName: payload.deanName?.trim() || '',
        email: payload.email?.trim() || '',
        location: payload.location?.trim() || '',
        description: payload.description?.trim() || '',
        active: true,
      }
      setDb((prev) => ({
        ...prev,
        colleges: [...prev.colleges, college],
        // Administrators who can create colleges are authorised for the new one.
        users: prev.users.map((user) =>
          user.role === 'admin'
            ? {
                ...user,
                collegeIds: [...new Set([...(user.collegeIds || []), college.id])],
              }
            : user,
        ),
      }))
      toast({
        title: 'College created',
        description: `${college.name} is now available for accounts and submissions.`,
      })
      return { ok: true, college }
    },
    [db.colleges, toast],
  )

  const updateCollege = useCallback(
    (collegeId, patch) => {
      const target = db.colleges.find((college) => college.id === collegeId)
      if (!target) return { ok: false, error: 'College not found.' }
      const name = patch.name?.trim() || target.name
      const code = (patch.code?.trim() || target.code).toUpperCase()
      if (
        db.colleges.some(
          (college) =>
            college.id !== collegeId && college.name.toLowerCase() === name.toLowerCase(),
        )
      ) {
        return { ok: false, error: 'Another college already uses this name.' }
      }
      if (
        db.colleges.some(
          (college) => college.id !== collegeId && college.code.toUpperCase() === code,
        )
      ) {
        return { ok: false, error: 'Another college already uses this code.' }
      }
      const next = {
        ...patch,
        name,
        code,
        shortName: patch.shortName?.trim() || name,
      }
      setDb((prev) => ({
        ...prev,
        colleges: prev.colleges.map((college) =>
          college.id === collegeId ? { ...college, ...next } : college,
        ),
      }))
      toast({ title: 'College updated', description: 'College details are now live.' })
      return { ok: true }
    },
    [db.colleges, toast],
  )

  const toggleCollege = useCallback(
    (collegeId) => {
      const target = db.colleges.find((college) => college.id === collegeId)
      if (!target) return { ok: false, error: 'College not found.' }
      if (target.active && !db.colleges.some((college) => college.active && college.id !== collegeId)) {
        return { ok: false, error: 'At least one college must remain active.' }
      }
      setDb((prev) => ({
        ...prev,
        colleges: prev.colleges.map((college) =>
          college.id === collegeId ? { ...college, active: !college.active } : college,
        ),
      }))
      toast({
        title: target.active ? 'College deactivated' : 'College activated',
        description: target.name,
      })
      return { ok: true }
    },
    [db.colleges, toast],
  )

  const addDepartment = useCallback(
    (payload) => {
      const college = db.colleges.find((item) => item.id === payload.collegeId)
      if (!college || !college.active) {
        return { ok: false, error: 'Choose an active college for this department.' }
      }
      if (
        db.departments.some(
          (dept) =>
            dept.collegeId === college.id &&
            dept.name.toLowerCase() === payload.name.trim().toLowerCase(),
        )
      ) {
        return { ok: false, error: 'A department with this name already exists in this college.' }
      }
      const department = {
        id: uid('d'),
        collegeId: college.id,
        name: payload.name.trim(),
        code: payload.code.trim().toUpperCase(),
        headName: payload.headName,
        headUserId: payload.headUserId || null,
        email: payload.email,
        description: payload.description,
        categories: payload.categories,
        active: true,
      }
      setDb((prev) => ({ ...prev, departments: [...prev.departments, department] }))
      toast({
        title: 'Department created',
        description: `${department.name} is now available for routing in ${college.shortName}.`,
      })
      return { ok: true, department }
    },
    [db.colleges, db.departments, toast],
  )

  const updateDepartment = useCallback(
    (departmentId, patch) => {
      const target = db.departments.find((department) => department.id === departmentId)
      if (!target) return { ok: false, error: 'Department not found.' }
      const collegeId = patch.collegeId || target.collegeId
      const college = db.colleges.find((item) => item.id === collegeId)
      if (!college) return { ok: false, error: 'Choose a valid college for this department.' }
      const name = patch.name?.trim() || target.name
      if (
        db.departments.some(
          (department) =>
            department.id !== departmentId &&
            department.collegeId === collegeId &&
            department.name.toLowerCase() === name.toLowerCase(),
        )
      ) {
        return { ok: false, error: 'Another department in this college already uses this name.' }
      }
      setDb((prev) => ({
        ...prev,
        departments: prev.departments.map((dept) =>
          dept.id === departmentId
            ? { ...dept, ...patch, collegeId, name }
            : dept,
        ),
      }))
      toast({ title: 'Department updated', description: 'Routing and team details are up to date.' })
      return { ok: true }
    },
    [db.colleges, db.departments, toast],
  )

  const toggleDepartment = useCallback(
    (departmentId) => {
      const target = db.departments.find((dept) => dept.id === departmentId)
      setDb((prev) => ({
        ...prev,
        departments: prev.departments.map((dept) =>
          dept.id === departmentId ? { ...dept, active: !dept.active } : dept,
        ),
      }))
      toast({
        title: target?.active ? 'Department archived' : 'Department restored',
        description: target?.name || '',
      })
      return { ok: true }
    },
    [db.departments, toast],
  )

  const updateSettings = useCallback(
    (patch) => {
      setDb((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }))
      toast({ title: 'Workspace updated', description: 'Campus settings have been saved.' })
      return { ok: true }
    },
    [toast],
  )

  const resetDemoData = useCallback(() => {
    const fresh = createSeedDatabase()
    setDb(fresh)
    setSession((prev) => {
      if (!prev) return null
      return fresh.users.some((user) => user.id === prev.userId) ? prev : null
    })
    toast({
      title: 'Demo workspace reset',
      description: 'All sample submissions, accounts and activity have been restored.',
    })
  }, [toast])

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === DB_KEY && event.newValue) {
        try {
          setDb(JSON.parse(event.newValue))
        } catch {
          /* ignore malformed cross-tab data */
        }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo(
    () => ({
      db,
      users: db.users,
      colleges,
      allDepartments,
      departments,
      submissions,
      notifications,
      unreadCount,
      currentUser,
      session,
      activeCollegeId,
      currentCollege,
      authorizedCollegeIds,
      setActiveCollege,
      canManageSubmission,
      login,
      logout,
      createSubmission,
      addMessage,
      acceptSubmission,
      rejectSubmission,
      requestInfo,
      assignSubmission,
      startProgress,
      resolveSubmission,
      closeSubmission,
      userCloseSubmission,
      rateSubmission,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      saveProfile,
      changePassword,
      addUser,
      updateUser,
      toggleUser,
      resetUserPassword,
      addCollege,
      updateCollege,
      toggleCollege,
      addDepartment,
      updateDepartment,
      toggleDepartment,
      updateSettings,
      resetDemoData,
    }),
    [
      db,
      colleges,
      allDepartments,
      departments,
      submissions,
      notifications,
      unreadCount,
      currentUser,
      session,
      activeCollegeId,
      currentCollege,
      authorizedCollegeIds,
      setActiveCollege,
      canManageSubmission,
      login,
      logout,
      createSubmission,
      addMessage,
      acceptSubmission,
      rejectSubmission,
      requestInfo,
      assignSubmission,
      startProgress,
      resolveSubmission,
      closeSubmission,
      userCloseSubmission,
      rateSubmission,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      saveProfile,
      changePassword,
      addUser,
      updateUser,
      toggleUser,
      resetUserPassword,
      addCollege,
      updateCollege,
      toggleCollege,
      addDepartment,
      updateDepartment,
      toggleDepartment,
      updateSettings,
      resetDemoData,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}
