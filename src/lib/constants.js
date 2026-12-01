export const DB_VERSION = 4
export const DB_KEY = 'campusfix.db.v4'
export const SESSION_KEY = 'campusfix.session.v4'
export const LEGACY_DB_KEYS = ['campusfix.db.v3']
export const LEGACY_SESSION_KEYS = ['campusfix.session.v3']

export const USER_ROLES = ['student', 'staff']
export const MANAGEMENT_ROLES = ['admin', 'management']

export const ROLE_LABELS = {
  student: 'Student',
  staff: 'Staff',
  admin: 'Administrator',
  management: 'Management personnel',
}

export const SUBMISSION_TYPES = [
  {
    value: 'complaint',
    label: 'Complaint',
    description: 'Report a problem that needs fixing',
    icon: 'complaint',
  },
  {
    value: 'feedback',
    label: 'Feedback',
    description: 'Share your experience with a campus service',
    icon: 'feedback',
  },
  {
    value: 'suggestion',
    label: 'Suggestion',
    description: 'Propose an idea to improve campus life',
    icon: 'suggestion',
  },
]

export const TYPE_META = {
  complaint: {
    label: 'Complaint',
    badge: 'bg-blue-50 text-blue-700 ring-blue-200/70',
    solid: 'bg-blue-600',
    soft: 'bg-blue-50',
    text: 'text-blue-700',
  },
  feedback: {
    label: 'Feedback',
    badge: 'bg-violet-50 text-violet-700 ring-violet-200/70',
    solid: 'bg-violet-600',
    soft: 'bg-violet-50',
    text: 'text-violet-700',
  },
  suggestion: {
    label: 'Suggestion',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
    solid: 'bg-emerald-600',
    soft: 'bg-emerald-50',
    text: 'text-emerald-700',
  },
}

export const STATUS_META = {
  pending: {
    label: 'Pending review',
    short: 'Pending',
    badge: 'bg-amber-50 text-amber-700 ring-amber-200/80',
    dot: 'bg-amber-500',
    bar: 'bg-amber-400',
    description: 'Waiting for the management team to review.',
  },
  under_review: {
    label: 'Under review',
    short: 'In review',
    badge: 'bg-sky-50 text-sky-700 ring-sky-200/80',
    dot: 'bg-sky-500',
    bar: 'bg-sky-400',
    description: 'The responsible team is reviewing your submission.',
  },
  info_requested: {
    label: 'Information requested',
    short: 'Info needed',
    badge: 'bg-orange-50 text-orange-700 ring-orange-200/80',
    dot: 'bg-orange-500',
    bar: 'bg-orange-400',
    description: 'The team needs a little more detail from you.',
  },
  accepted: {
    label: 'Accepted',
    short: 'Accepted',
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-200/80',
    dot: 'bg-indigo-500',
    bar: 'bg-indigo-400',
    description: 'Accepted and queued for action.',
  },
  in_progress: {
    label: 'In progress',
    short: 'In progress',
    badge: 'bg-brand-50 text-brand-700 ring-brand-200/80',
    dot: 'bg-brand-500',
    bar: 'bg-brand-500',
    description: 'Work is underway on this issue.',
  },
  resolved: {
    label: 'Resolved',
    short: 'Resolved',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
    description: 'The team has marked this as resolved.',
  },
  closed: {
    label: 'Closed',
    short: 'Closed',
    badge: 'bg-slate-100 text-slate-600 ring-slate-200/80',
    dot: 'bg-slate-400',
    bar: 'bg-slate-400',
    description: 'This case is closed.',
  },
  rejected: {
    label: 'Rejected',
    short: 'Rejected',
    badge: 'bg-rose-50 text-rose-700 ring-rose-200/80',
    dot: 'bg-rose-500',
    bar: 'bg-rose-400',
    description: 'This submission was not accepted.',
  },
}

export const STATUS_OPTIONS = Object.entries(STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}))

/**
 * Each submission type uses the same underlying workflow, but the language
 * should match what the person actually submitted.
 */
export const TYPE_STATUS_LABELS = {
  complaint: {},
  feedback: {
    pending: 'Received',
    under_review: 'Being reviewed',
    info_requested: 'More detail needed',
    accepted: 'Acknowledged',
    in_progress: 'Follow-up in progress',
    resolved: 'Addressed',
    closed: 'Closed',
    rejected: 'Noted',
  },
  suggestion: {
    pending: 'Submitted',
    under_review: 'Under evaluation',
    info_requested: 'More detail needed',
    accepted: 'Approved for planning',
    in_progress: 'Being implemented',
    resolved: 'Implemented',
    closed: 'Closed',
    rejected: 'Not proceeding',
  },
}

export const TYPE_STEP_LABELS = {
  complaint: ['Submitted', 'Reviewed', 'Accepted', 'In progress', 'Resolved', 'Closed'],
  feedback: ['Received', 'Reviewed', 'Acknowledged', 'Follow-up', 'Addressed', 'Closed'],
  suggestion: ['Submitted', 'Evaluated', 'Approved', 'Implementing', 'Implemented', 'Closed'],
}

export const TYPE_PATHS = {
  complaint: 'complaints',
  feedback: 'feedback',
  suggestion: 'suggestions',
}

/**
 * Shared visual identity for the three submission experiences. Every class is
 * written out in full so Tailwind can statically detect it.
 */
export const TYPE_IDENTITY = {
  complaint: {
    label: 'Complaint',
    plural: 'Complaints',
    tagline: 'Report a campus problem and follow it to resolution.',
    longDescription:
      'Use a complaint when something is broken, unsafe or not working as it should. Management will review it, assign an owner and track the fix.',
    iconTone: 'bg-blue-50 text-blue-700 ring-blue-100',
    accentText: 'text-blue-700',
    accentBg: 'bg-blue-600',
    accentSoft: 'bg-blue-50',
    accentRing: 'ring-blue-200',
    hero: 'from-blue-600 to-blue-800',
    heroSoft: 'from-blue-50 via-white to-white',
    chip: 'bg-blue-50 text-blue-700 ring-blue-200/70',
    button: 'bg-blue-600 hover:bg-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
    guidance: [
      'Name the exact room, block or facility affected.',
      'Describe what is happening and who it impacts.',
      'Attach a photo if it helps explain the problem.',
    ],
  },
  feedback: {
    label: 'Feedback',
    plural: 'Feedback',
    tagline: 'Share how a campus service or experience felt.',
    longDescription:
      'Use feedback to recognise what is working well or explain what could be better. You can rate the experience and the responsible team will respond.',
    iconTone: 'bg-violet-50 text-violet-700 ring-violet-100',
    accentText: 'text-violet-700',
    accentBg: 'bg-violet-600',
    accentSoft: 'bg-violet-50',
    accentRing: 'ring-violet-200',
    hero: 'from-violet-600 to-violet-800',
    heroSoft: 'from-violet-50 via-white to-white',
    chip: 'bg-violet-50 text-violet-700 ring-violet-200/70',
    button: 'bg-violet-600 hover:bg-violet-700',
    border: 'border-violet-200',
    dot: 'bg-violet-500',
    guidance: [
      'Focus on a specific service, facility or interaction.',
      'A rating helps teams understand the overall experience.',
      'Say what worked and what would make it better.',
    ],
  },
  suggestion: {
    label: 'Suggestion',
    plural: 'Suggestions',
    tagline: 'Propose an idea that improves campus life.',
    longDescription:
      'Use a suggestion to put forward a new idea or improvement. Management will evaluate it, share a decision and track implementation when approved.',
    iconTone: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    accentText: 'text-emerald-700',
    accentBg: 'bg-emerald-600',
    accentSoft: 'bg-emerald-50',
    accentRing: 'ring-emerald-200',
    hero: 'from-emerald-600 to-emerald-800',
    heroSoft: 'from-emerald-50 via-white to-white',
    chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
    button: 'bg-emerald-600 hover:bg-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
    guidance: [
      'Describe the area that could be improved.',
      'Explain the solution you have in mind.',
      'Share the benefit for students, staff or the campus.',
    ],
  },
}

export const OPEN_STATUSES = ['pending', 'under_review', 'info_requested', 'accepted', 'in_progress']
export const ACTIVE_STATUSES = ['pending', 'under_review', 'accepted', 'in_progress', 'info_requested']
export const WORKFLOW_STEPS = ['pending', 'under_review', 'accepted', 'in_progress', 'resolved', 'closed']

export const PRIORITY_META = {
  low: { label: 'Low', badge: 'bg-slate-50 text-slate-600 ring-slate-200', dot: 'bg-slate-400', rank: 0 },
  medium: { label: 'Medium', badge: 'bg-sky-50 text-sky-700 ring-sky-200', dot: 'bg-sky-500', rank: 1 },
  high: { label: 'High', badge: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500', rank: 2 },
  urgent: { label: 'Urgent', badge: 'bg-rose-50 text-rose-700 ring-rose-200', dot: 'bg-rose-500', rank: 3 },
}

export const PRIORITY_OPTIONS = Object.entries(PRIORITY_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}))

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'priority', label: 'Highest priority' },
  { value: 'updated', label: 'Recently updated' },
]

export const DEMO_ACCOUNTS = {
  student: {
    label: 'Student',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@campus.edu',
    password: 'student123',
    collegeId: 'c1',
    detail: 'B.Tech CSE · 3rd year',
  },
  staff: {
    label: 'Staff',
    name: 'Dr. Priya Menon',
    email: 'priya.menon@campus.edu',
    password: 'staff123',
    collegeId: 'c1',
    detail: 'Faculty · Electronics',
  },
  admin: {
    label: 'Administrator',
    name: 'Riya Kapoor',
    email: 'admin@campusfix.edu',
    password: 'admin123',
    collegeId: 'c1',
    detail: 'Registrar’s office',
  },
  management: {
    label: 'Management personnel',
    name: 'Vikram Rao',
    email: 'management@campusfix.edu',
    password: 'manage123',
    collegeId: 'c1',
    detail: 'Facilities & Maintenance',
  },
}

export const AVATAR_TONES = [
  'bg-blue-100 text-blue-700',
  'bg-violet-100 text-violet-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-sky-100 text-sky-700',
  'bg-indigo-100 text-indigo-700',
  'bg-teal-100 text-teal-700',
]
