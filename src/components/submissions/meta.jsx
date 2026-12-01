import {
  AlertCircle,
  Lightbulb,
  MessageSquare,
  FilePlus2,
  Eye,
  HelpCircle,
  CheckCircle2,
  UserCheck,
  Activity,
  BadgeCheck,
  Lock,
  XCircle,
  StickyNote,
  Star,
} from 'lucide-react'

export const typeIcons = {
  complaint: AlertCircle,
  feedback: MessageSquare,
  suggestion: Lightbulb,
}

export const timelineIcons = {
  created: FilePlus2,
  review: Eye,
  info: HelpCircle,
  accept: CheckCircle2,
  assign: UserCheck,
  progress: Activity,
  resolve: BadgeCheck,
  close: Lock,
  reject: XCircle,
  response: MessageSquare,
  note: StickyNote,
  rating: Star,
}

export const timelineTones = {
  created: 'bg-slate-100 text-slate-600 ring-slate-200',
  review: 'bg-sky-50 text-sky-600 ring-sky-200',
  info: 'bg-orange-50 text-orange-600 ring-orange-200',
  accept: 'bg-indigo-50 text-indigo-600 ring-indigo-200',
  assign: 'bg-violet-50 text-violet-600 ring-violet-200',
  progress: 'bg-brand-50 text-brand-600 ring-brand-200',
  resolve: 'bg-emerald-50 text-emerald-600 ring-emerald-200',
  close: 'bg-slate-100 text-slate-600 ring-slate-200',
  reject: 'bg-rose-50 text-rose-600 ring-rose-200',
  response: 'bg-brand-50 text-brand-600 ring-brand-200',
  note: 'bg-amber-50 text-amber-600 ring-amber-200',
  rating: 'bg-amber-50 text-amber-600 ring-amber-200',
}
