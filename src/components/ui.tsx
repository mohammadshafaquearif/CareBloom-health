import { Link } from 'react-router-dom'
import { HeartPulse, Languages, Sparkles, Wifi, WifiOff } from 'lucide-react'
import { DEFAULT_DEPARTMENTS, type AcuityLevel, type Connection, type Department, type Language, type Priority, type Status } from '../lib/types'

export function Logo({ light = false, subtitle }: { light?: boolean; subtitle?: string }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="CareBloom Hospital OS home">
      <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
        <HeartPulse size={21} strokeWidth={2.4} />
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-crimson-500" />
      </span>
      <div>
        <span className={`block text-lg font-extrabold leading-tight tracking-tight ${light ? 'text-white' : 'text-navy-950'}`}>
          CareBloom <span className={light ? 'text-brand-200' : 'text-brand-600'}>Health</span>
        </span>
        {subtitle && (
          <span className={`block text-[11px] font-medium ${light ? 'text-slate-300' : 'text-navy-500'}`}>
            {subtitle}
          </span>
        )}
      </div>
    </Link>
  )
}

const STATUS_META: Record<Status, { label: string; cls: string }> = {
  triage: { label: 'Vitals / Triage', cls: 'bg-sky-50 text-sky-800 ring-sky-200' },
  waiting: { label: 'Ready in Queue', cls: 'bg-amber-50 text-amber-800 ring-amber-200' },
  in_service: { label: 'In Consultation', cls: 'bg-brand-50 text-brand-700 ring-brand-200' },
  hold: { label: 'On Hold', cls: 'bg-purple-50 text-purple-700 ring-purple-200' },
  completed: { label: 'Completed', cls: 'bg-slate-100 text-slate-700 ring-slate-200' },
  cancelled: { label: 'Cancelled', cls: 'bg-crimson-50 text-crimson-700 ring-crimson-100' },
}

export function StatusBadge({ status }: { status: Status }) {
  const s = STATUS_META[status]
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${s.cls}`}>{s.label}</span>
}

export function AcuityBadge({ acuity }: { acuity: AcuityLevel }) {
  const map: Record<AcuityLevel, { label: string; cls: string }> = {
    green: { label: 'Acuity: Routine', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
    amber: { label: 'Acuity: Moderate', cls: 'bg-amber-50 text-amber-800 ring-amber-200' },
    red: { label: 'Acuity: Critical', cls: 'bg-crimson-50 text-crimson-700 ring-crimson-100' },
  }
  const m = map[acuity]
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${m.cls}`}>{m.label}</span>
}

export function DepartmentBadge({
  deptId,
  departments = DEFAULT_DEPARTMENTS,
}: {
  deptId: string
  departments?: Department[]
}) {
  const d = departments.find((x) => x.id === deptId)
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${d?.color ?? 'bg-slate-100 text-slate-700 ring-slate-200'}`}>
      {d?.name ?? deptId}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  if (priority === 'standard') return null
  const map: Record<Exclude<Priority, 'standard'>, { label: string; cls: string }> = {
    urgent: { label: 'Urgent', cls: 'bg-crimson-500 text-white ring-crimson-500' },
    senior: { label: 'Senior Priority', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
    appointment: { label: 'Booked Slot', cls: 'bg-brand-50 text-brand-700 ring-brand-200' },
  }
  const m = map[priority]
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${m.cls}`}>{m.label}</span>
}

export function ConnectionPill({ state }: { state: Connection }) {
  if (state === 'demo') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200"
      >
        <Sparkles size={13} />
        Live Demo Sync
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-600" />
      </span>
    )
  }
  const live = state === 'live'
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${
        live ? 'bg-brand-50 text-brand-700 ring-brand-100' : 'bg-amber-50 text-amber-800 ring-amber-200'
      }`}
    >
      {live ? <Wifi size={13} /> : <WifiOff size={13} />}
      {live ? 'Live' : state === 'connecting' ? 'Connecting…' : 'Reconnecting…'}
      {live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-600" />}
    </span>
  )
}

export function LanguageToggle({ lang, onChange }: { lang: Language; onChange: (l: Language) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(lang === 'en' ? 'hi' : 'en')}
      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy-700 ring-1 ring-navy-100 transition hover:bg-brand-50"
      aria-label="Switch language"
    >
      <Languages size={14} className="text-brand-600" />
      {lang === 'en' ? 'हिंदी' : 'English'}
    </button>
  )
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-navy-500" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      {label}
    </div>
  )
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700 ring-1 ring-crimson-100">
      {message}
    </div>
  )
}

export const checkInUrl = () => `${window.location.origin}/check-in`
