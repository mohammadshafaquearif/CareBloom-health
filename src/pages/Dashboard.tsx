import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRightLeft,
  BarChart3,
  CheckCheck,
  Clock,
  Cpu,
  DoorOpen,
  FilePlus2,
  FlaskConical,
  History,
  LayoutGrid,
  LogOut,
  Megaphone,
  Monitor,
  PauseCircle,
  Pill,
  PlusCircle,
  RotateCcw,
  Settings,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Timer,
  Users,
  Video,
  X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { signInWithGoogle, useSession } from '../lib/auth'
import {
  AcuityBadge,
  ConnectionPill,
  DepartmentBadge,
  ErrorBox,
  Logo,
  PriorityBadge,
  Spinner,
  StatusBadge,
  checkInUrl,
} from '../components/ui'
import { AnalyticsPanel } from '../components/admin/AnalyticsPanel'
import { DigitalTwinPanel } from '../components/admin/DigitalTwinPanel'
import { SettingsPanel } from '../components/admin/SettingsPanel'
import {
  callNextPatient,
  createCheckIn,
  createMedicalRecord,
  getAuditLogs,
  minutesBetween,
  queueStats,
  requestAssistance,
  saveDoctorStatus,
  saveVitalsAndClearTriage,
  seedRichHackathonDemo,
  sortWaitingQueue,
  ticketLabel,
  transferTicket,
  updateTicketStatus,
  useHospitalStore,
  useTick,
} from '../lib/queue'
import {
  AGE_GROUPS,
  type AcuityLevel,
  type AgeGroup,
  type LabResultItem,
  type PrescriptionItem,
  type Priority,
  type StaffRoleView,
  type Ticket,
} from '../lib/types'

type Tab = 'desk' | 'triage' | 'doctor' | 'lab_pharmacy' | 'analytics' | 'twin' | 'setup'

function Login({ denied, onDemoLogin, onSignOut }: { denied: boolean; onDemoLogin: (email: string) => void; onSignOut: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) {
      onDemoLogin(email || 'ops@carebloom.health')
      return
    }
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError('Sign-in failed. Check your credentials.')
    setBusy(false)
  }

  async function staffGoogleLogin() {
    setBusy(true)
    setError(null)
    const res = await signInWithGoogle('/admin')
    if (res.error) setError(res.error)
    setBusy(false)
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-brand-50 to-navy-50 px-5">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo subtitle="Hospital Operations Command" />
        </div>
        <div className="card animate-rise border-t-4 border-t-brand-600 space-y-4 p-7">
          <h1 className="text-xl font-extrabold text-navy-950">Hospital Staff &amp; Admin Portal</h1>
          {!isSupabaseConfigured && (
            <div className="rounded-xl bg-brand-50 p-3.5 text-xs text-brand-700 ring-1 ring-brand-200">
              <p className="flex items-center gap-1.5 font-bold">
                <Sparkles size={14} /> Super-Specialty Demo Mode Ready
              </p>
              <p className="mt-1">Pre-loaded with Cardiac, Neuro, Oncology, Vitals Triage, Floor Map &amp; SLA Analytics.</p>
              <button
                type="button"
                onClick={() => onDemoLogin('ops@carebloom.health')}
                className="btn-primary mt-3 w-full !py-2.5"
              >
                Enter Hospital Command Center
              </button>
            </div>
          )}

          {denied && (
            <div role="alert" className="space-y-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200">
              <div className="flex gap-2 font-semibold">
                <ShieldAlert size={18} className="shrink-0" />
                This account is signed in as a Patient, not Hospital Staff.
              </div>
              <div className="flex gap-2">
                <Link to="/my-visits" className="font-bold text-brand-600 underline">
                  Go to My Visits
                </Link>
                <button type="button" onClick={onSignOut} className="font-bold text-crimson-600 underline">
                  Sign out
                </button>
              </div>
            </div>
          )}
          {error && <ErrorBox message={error} />}

          <button
            type="button"
            disabled={busy}
            onClick={staffGoogleLogin}
            className="btn-secondary w-full !py-2.5 text-xs"
          >
            Continue with Hospital Google Account
          </button>

          <form onSubmit={submit} className="space-y-3">
            <label className="block text-sm font-medium">
              Staff Email
              <input
                type="email"
                required={isSupabaseConfigured}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ops@carebloom.health"
                className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 ring-1 ring-navy-100"
              />
            </label>
            <label className="block text-sm font-medium">
              Password
              <input
                type="password"
                required={isSupabaseConfigured}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 ring-1 ring-navy-100"
              />
            </label>
            <button className="btn-primary w-full" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in with Credentials'}
            </button>
          </form>
          <p className="text-center text-xs text-navy-500">
            <Link to="/" className="font-semibold text-brand-600 hover:underline">
              ← Return to Public Hospital Website
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
  alert,
}: {
  icon: typeof Users
  label: string
  value: string | number
  hint?: string
  alert?: boolean
}) {
  return (
    <div className={`card p-4 ${alert ? 'bg-crimson-50/50 ring-crimson-100' : ''}`}>
      <div className="flex items-center gap-2 text-xs font-bold text-navy-500">
        <Icon size={15} className={alert ? 'text-crimson-500' : 'text-brand-600'} />
        {label}
      </div>
      <p className={`mt-1.5 text-2xl font-extrabold ${alert ? 'text-crimson-600' : 'text-navy-950'}`}>{value}</p>
      {hint && <p className="text-[11px] text-navy-500">{hint}</p>}
    </div>
  )
}

function Console({ email, onSignOut }: { email?: string; onSignOut: () => void }) {
  const { hospital, departments, doctors, rows, feedback, loading, error, connection, reload } = useHospitalStore()
  useTick(15000)

  const [tab, setTab] = useState<Tab>('desk')
  const [roleView, setRoleView] = useState<StaffRoleView>('admin')
  const [deptFilter, setDeptFilter] = useState<string>('all')
  const [roomInput, setRoomInput] = useState('Cardio OPD 201')
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(doctors[0]?.id ?? 'doc-1')
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  // Reception Walk-in Modal
  const [showWalkInModal, setShowWalkInModal] = useState(false)
  const [walkDept, setWalkDept] = useState(departments[0]?.id ?? 'cardiac')
  const [walkAge, setWalkAge] = useState<AgeGroup>('adult')
  const [walkPriority, setWalkPriority] = useState<Priority>('standard')
  const [walkInitials, setWalkInitials] = useState('')
  const [walkReason, setWalkReason] = useState('New Consultation')

  // Nurse Triage Vitals Form state per active triage ticket
  const [bp, setBp] = useState('120/80')
  const [pulse, setPulse] = useState('76')
  const [spo2, setSpo2] = useState('98%')
  const [temp, setTemp] = useState('98.4°F')
  const [acuity, setAcuity] = useState<AcuityLevel>('green')

  // Doctor Cabin e-Prescription & Lab Report Issuer
  const [showRxForm, setShowRxForm] = useState(false)
  const [rxDiagnosis, setRxDiagnosis] = useState('')
  const [rxNotes, setRxNotes] = useState('')
  const [rxFollowUpDays, setRxFollowUpDays] = useState('14')
  const [rxMeds, setRxMeds] = useState<PrescriptionItem[]>([{ name: '', dosage: '', days: '' }])
  const [rxLabs, setRxLabs] = useState<LabResultItem[]>([])

  const filtered = useMemo(
    () => (deptFilter === 'all' ? rows : rows.filter((t) => t.departmentId === deptFilter)),
    [rows, deptFilter],
  )
  const stats = queueStats(filtered, departments)
  const allStats = queueStats(rows, departments)

  const assistanceAlerts = useMemo(
    () => rows.filter((t) => t.assistanceAlert && t.status !== 'completed' && t.status !== 'cancelled'),
    [rows],
  )
  const triageQueue = useMemo(() => sortWaitingQueue(rows.filter((t) => t.status === 'triage')), [rows])
  const waiting = useMemo(
    () => sortWaitingQueue(filtered.filter((t) => t.status === 'waiting' || t.status === 'triage')),
    [filtered],
  )
  const inServiceHold = useMemo(
    () => filtered.filter((t) => t.status === 'in_service' || t.status === 'hold'),
    [filtered],
  )
  const active = useMemo(() => [...inServiceHold, ...waiting], [inServiceHold, waiting])

  const selectedDoc = useMemo(() => doctors.find((d) => d.id === selectedDoctorId) ?? doctors[0], [doctors, selectedDoctorId])
  const docActiveTicket = useMemo(
    () => rows.find((t) => t.status === 'in_service' && (t.doctorId === selectedDoc?.id || t.room === selectedDoc?.room)),
    [rows, selectedDoc],
  )
  const docWaiting = useMemo(
    () =>
      sortWaitingQueue(
        rows.filter(
          (t) =>
            (t.status === 'waiting' || t.status === 'triage') &&
            t.departmentId === selectedDoc?.departmentId &&
            (!t.doctorId || t.doctorId === selectedDoc?.id),
        ),
      ),
    [rows, selectedDoc],
  )

  async function act(key: string, fn: () => Promise<{ ok: boolean; text: string }>) {
    setBusy(key)
    setMsg(await fn())
    setBusy(null)
    reload()
  }

  const handleCallNext = () =>
    act('next', async () => {
      const res = await callNextPatient({ departmentId: deptFilter, room: roomInput })
      if (res.error) return { ok: false, text: res.error }
      if (!res.ticket) return { ok: false, text: 'No waiting patients in this queue.' }
      return {
        ok: true,
        text: `Called ${ticketLabel(res.ticket.id, res.ticket.departmentId, departments)} → ${res.ticket.room}`,
      }
    })

  const handleDoctorCallNext = () => {
    if (!selectedDoc) return
    return act('doc-next', async () => {
      const res = await callNextPatient({
        departmentId: selectedDoc.departmentId,
        doctorId: selectedDoc.id,
        room: selectedDoc.room,
      })
      if (res.error) return { ok: false, text: res.error }
      if (!res.ticket) return { ok: false, text: `No waiting patients for ${selectedDoc.name}.` }
      return {
        ok: true,
        text: `${selectedDoc.name} called ${ticketLabel(res.ticket.id, res.ticket.departmentId, departments)} to ${selectedDoc.room}.`,
      }
    })
  }

  const handleTransfer = (t: Ticket, targetDeptId: string) => {
    if (!targetDeptId) return
    return act(`xfer-${t.id}`, async () => {
      const res = await transferTicket(t, targetDeptId)
      if (res.error || !res.newTicket) return { ok: false, text: res.error ?? 'Transfer failed' }
      const targetName = departments.find((d) => d.id === targetDeptId)?.name ?? targetDeptId
      return {
        ok: true,
        text: `Completed ${ticketLabel(t.id, t.departmentId, departments)} and issued follow-up token ${ticketLabel(res.newTicket.id, targetDeptId, departments)} for ${targetName}.`,
      }
    })
  }

  async function submitReceptionWalkIn(e: React.FormEvent) {
    e.preventDefault()
    await act('walkin', async () => {
      const res = await createCheckIn({
        departmentId: walkDept,
        visitMode: walkPriority === 'appointment' ? 'appointment' : 'walk_in',
        visitReason: walkReason,
        patientLabel: walkInitials.trim() || null,
        age_group: walkAge,
        priority: walkPriority,
      })
      if (res.error || !res.ticket) return { ok: false, text: res.error ?? 'Issue failed' }
      setShowWalkInModal(false)
      setWalkInitials('')
      return {
        ok: true,
        text: `Reception issued token ${ticketLabel(res.ticket.id, walkDept, departments)}.`,
      }
    })
  }

  async function handleRecordVitals(ticketId: number) {
    const res = await saveVitalsAndClearTriage(ticketId, {
      bp,
      pulse,
      spo2,
      temp,
      acuity,
      recordedAt: new Date().toISOString(),
    })
    if (!res.ok) {
      setMsg({ ok: false, text: res.error ?? 'Could not save vitals.' })
    } else {
      setMsg({ ok: true, text: `Vitals recorded for #${ticketId} — cleared into Doctor Queue.` })
    }
    reload()
  }

  return (
    <div className="min-h-screen bg-navy-50 lg:flex">
      {/* Clinical Blue Sidebar */}
      <aside className="flex flex-col justify-between bg-brand-700 p-5 text-white lg:w-64 lg:shrink-0">
        <div>
          <Logo light subtitle={hospital.name} />
          <p className="mt-2 text-[11px] text-brand-100">{hospital.branch}</p>

          <nav className="mt-6 flex gap-1.5 overflow-x-auto lg:flex-col">
            {[
              { id: 'desk' as const, label: 'Reception & Floor Map', icon: LayoutGrid },
              { id: 'triage' as const, label: `Nurse Vitals (${allStats.triageCount})`, icon: Activity },
              { id: 'doctor' as const, label: 'Doctor Cabin Console', icon: Stethoscope },
              { id: 'lab_pharmacy' as const, label: 'Lab, MRI & Pharmacy', icon: FlaskConical },
              { id: 'analytics' as const, label: 'SLA, MAE & Analytics', icon: BarChart3 },
              { id: 'twin' as const, label: 'Hospital Digital Twin', icon: Cpu },
              { id: 'setup' as const, label: 'Hospital Setup', icon: Settings },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  tab === id ? 'bg-white text-brand-700 shadow-sm' : 'text-brand-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={17} /> {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-6 hidden space-y-2 border-t border-white/15 pt-4 lg:block">
          <Link to="/check-in" className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20">
            Patient Self Check-in →
          </Link>
          <Link to="/display" className="flex items-center gap-2 rounded-xl bg-crimson-500 px-3 py-2 text-xs font-bold hover:bg-crimson-600">
            <Monitor size={14} /> Open Lobby TV Board →
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-brand-100 hover:bg-white/10"
            title={email}
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-100 bg-white px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <ConnectionPill state={connection} />
            {/* Role Perspective Quick-Switch */}
            <div className="hidden items-center gap-1 rounded-xl bg-navy-50 p-1 text-[11px] font-bold sm:flex">
              {(
                [
                  { role: 'admin' as const, label: 'Admin', t: 'desk' as const },
                  { role: 'receptionist' as const, label: 'Receptionist', t: 'desk' as const },
                  { role: 'nurse' as const, label: 'Nurse', t: 'triage' as const },
                  { role: 'doctor' as const, label: 'Doctor', t: 'doctor' as const },
                  { role: 'lab_pharmacy' as const, label: 'Lab / Pharma', t: 'lab_pharmacy' as const },
                ]
              ).map((r) => (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => {
                    setRoleView(r.role)
                    setTab(r.t)
                  }}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    roleView === r.role ? 'bg-white text-brand-700 shadow-sm' : 'text-navy-600 hover:text-brand-600'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!isSupabaseConfigured && (
              <button
                type="button"
                onClick={() => {
                  const res = seedRichHackathonDemo()
                  if (res.ok) {
                    setMsg({ ok: true, text: `Loaded 30-patient Hackathon Demo Scenario (${res.count} total tokens).` })
                    reload()
                  }
                }}
                className="btn-secondary !py-2 text-xs"
              >
                <RotateCcw size={14} /> Seed 30-Patient Demo
              </button>
            )}
            <button type="button" onClick={() => setShowWalkInModal(true)} className="btn-crimson !py-2 text-xs">
              <PlusCircle size={15} /> Issue Walk-In Token
            </button>
            <Link to="/display" className="btn-secondary !py-2 text-xs lg:hidden">
              <Monitor size={14} /> TV
            </Link>
            <button type="button" onClick={onSignOut} className="btn-secondary !py-2 text-xs lg:hidden">
              <LogOut size={14} />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
          {/* Live Patient Waiting-Room SOS / Assistance Banner */}
          {assistanceAlerts.length > 0 && (
            <div className="space-y-2">
              {assistanceAlerts.map((a) => (
                <div
                  key={a.id}
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-crimson-500 px-5 py-3.5 text-white shadow-card"
                >
                  <div className="flex items-center gap-3">
                    <AlertCircle size={22} className="shrink-0 animate-pulse" />
                    <div>
                      <p className="text-sm font-extrabold">
                        PATIENT ASSISTANCE ALERT · Token {ticketLabel(a.id, a.departmentId, departments)}
                        {a.patientLabel ? ` (${a.patientLabel})` : ''}
                      </p>
                      <p className="text-xs text-crimson-50">
                        Requested: <b className="uppercase">{a.assistanceAlert}</b> · Waiting near{' '}
                        {departments.find((d) => d.id === a.departmentId)?.floor}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await requestAssistance(a.id, null)
                      if (!res.ok) setMsg({ ok: false, text: res.error ?? 'Could not clear alert.' })
                      reload()
                    }}
                    className="rounded-xl bg-white px-4 py-1.5 text-xs font-extrabold text-crimson-600 hover:bg-crimson-50"
                  >
                    Acknowledge &amp; Dispatch Staff
                  </button>
                </div>
              ))}
            </div>
          )}

          {msg && (
            <div
              role="status"
              className={`animate-rise rounded-xl px-4 py-3 text-sm font-semibold ring-1 ${
                msg.ok ? 'bg-brand-50 text-brand-700 ring-brand-200' : 'bg-crimson-50 text-crimson-700 ring-crimson-100'
              }`}
            >
              {msg.text}
            </div>
          )}
          {error && <ErrorBox message={error} />}

          {tab === 'desk' && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-navy-950">Outpatient Command &amp; Floor Map</h1>
                  <p className="text-sm text-navy-500">Live room occupancy, triage flow, SLA tracking &amp; inter-COE transfers.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={deptFilter}
                    onChange={(e) => {
                      const v = e.target.value
                      setDeptFilter(v)
                      const d = departments.find((x) => x.id === v)
                      if (d) setRoomInput(d.defaultRoom)
                    }}
                    className="rounded-xl border-0 bg-white px-3 py-2.5 text-sm font-semibold ring-1 ring-navy-100"
                  >
                    <option value="all">All Centers of Excellence</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={roomInput}
                    onChange={(e) => setRoomInput(e.target.value)}
                    placeholder="Room"
                    className="w-36 rounded-xl border-0 bg-white px-3 py-2.5 text-sm font-semibold ring-1 ring-navy-100"
                  />
                  <button
                    type="button"
                    className="btn-primary !py-2.5"
                    disabled={!!busy || stats.waiting === 0}
                    onClick={handleCallNext}
                  >
                    <Megaphone size={16} /> Call Next Patient
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <Stat icon={Users} label="Waiting / Triage" value={stats.waiting} hint={`${stats.triageCount} awaiting vitals`} />
                <Stat icon={Stethoscope} label="In Consultation" value={stats.inService} />
                <Stat icon={AlertTriangle} label="SLA Breaches" value={stats.slaBreaches} alert={stats.slaBreaches > 0} hint="exceeding target" />
                <Stat icon={Timer} label="SLA Compliance" value={`${stats.slaCompliance}%`} hint={stats.avgWait !== null ? `Avg wait ${stats.avgWait}m` : undefined} />
                <div className="col-span-2 sm:col-span-1">
                  <Stat icon={CheckCheck} label="Completed" value={stats.completedToday} />
                </div>
              </div>

              {/* Live Room & Cabin Occupancy Map */}
              <section className="card p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-navy-700">
                    <DoorOpen size={16} className="text-brand-600" /> Live Outpatient Room Occupancy Map
                  </h2>
                  <span className="text-xs text-navy-500">{doctors.length} Active Units</span>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                  {doctors.slice(0, 5).map((doc) => {
                    const current = rows.find(
                      (r) => r.status === 'in_service' && (r.doctorId === doc.id || r.room === doc.room),
                    )
                    return (
                      <div
                        key={doc.id}
                        className={`rounded-xl p-3 ring-1 ${
                          current
                            ? 'bg-brand-50 ring-brand-200'
                            : doc.status === 'break'
                              ? 'bg-slate-100 ring-slate-200'
                              : 'bg-white ring-navy-100'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-brand-700">{doc.room}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 ${
                              current
                                ? 'bg-crimson-500 text-white'
                                : doc.status === 'break'
                                  ? 'bg-slate-300 text-slate-700'
                                  : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {current ? ticketLabel(current.id, current.departmentId, departments) : doc.status === 'break' ? 'Break' : 'Free'}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs font-bold text-navy-950">{doc.name}</p>
                        <p className="truncate text-[11px] text-navy-500">{doc.floor}</p>
                      </div>
                    )
                  })}
                </div>
              </section>

              <div className="grid gap-6 lg:grid-cols-4">
                <section className="card overflow-hidden lg:col-span-3">
                  <div className="flex items-center justify-between px-5 py-4">
                    <span className="flex items-center gap-2 font-bold text-navy-950">
                      <Clock size={18} className="text-brand-600" /> Active Queue ({active.length})
                    </span>
                  </div>
                  {loading ? (
                    <Spinner />
                  ) : active.length === 0 ? (
                    <div className="px-5 pb-10 pt-4 text-center text-navy-500">All outpatient queues are clear.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[740px] text-left text-sm">
                        <thead className="bg-navy-50 text-xs uppercase tracking-wide text-navy-500">
                          <tr>
                            <th className="py-2.5 pl-5">Token &amp; COE</th>
                            <th className="py-2.5">Age / Vitals</th>
                            <th className="py-2.5">Wait</th>
                            <th className="py-2.5">Room</th>
                            <th className="py-2.5">Status</th>
                            <th />
                          </tr>
                        </thead>
                        <tbody>
                          {active.map((t) => {
                            const dept = departments.find((d) => d.id === t.departmentId)
                            const waitMin =
                              t.status === 'waiting' || t.status === 'triage'
                                ? minutesBetween(t.created_at)
                                : t.called_at
                                  ? minutesBetween(t.created_at, t.called_at)
                                  : 0
                            const breached =
                              (t.status === 'waiting' || t.status === 'triage') && waitMin > (dept?.slaMinutes ?? 20)
                            return (
                              <tr key={t.id} className="border-t border-navy-100">
                                <td className="py-3 pl-5">
                                  <div className="flex items-center gap-2 font-extrabold text-navy-950">
                                    {ticketLabel(t.id, t.departmentId, departments)}
                                    {t.patientLabel && (
                                      <span className="text-xs font-semibold text-navy-500">({t.patientLabel})</span>
                                    )}
                                  </div>
                                  <div className="mt-1 flex flex-wrap gap-1">
                                    <DepartmentBadge deptId={t.departmentId} departments={departments} />
                                    <PriorityBadge priority={t.priority} />
                                  </div>
                                </td>
                                <td className="py-3 text-xs text-navy-700">
                                  <span>{AGE_GROUPS[t.age_group].label}</span>
                                  {t.vitals && (
                                    <div className="mt-1">
                                      <AcuityBadge acuity={t.vitals.acuity} />
                                    </div>
                                  )}
                                </td>
                                <td className={`py-3 text-sm font-bold ${breached ? 'text-crimson-600' : 'text-navy-700'}`}>
                                  {waitMin}m {breached && <span className="ml-1 rounded bg-crimson-50 px-1.5 py-0.5 text-[10px] font-extrabold text-crimson-600">SLA</span>}
                                </td>
                                <td className="py-3 text-xs font-semibold text-navy-700">{t.room ?? '—'}</td>
                                <td className="py-3">
                                  <StatusBadge status={t.status} />
                                </td>
                                <td className="py-3 pr-5 text-right">
                                  <div className="flex flex-wrap justify-end gap-1.5">
                                    {(t.status === 'waiting' || t.status === 'triage') && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          act(`urg-${t.id}`, async () => {
                                            const p = t.priority === 'urgent' ? 'standard' : 'urgent'
                                            await updateTicketStatus(t.id, t.status, { priority: p })
                                            return { ok: true, text: `Priority set to ${p}.` }
                                          })
                                        }
                                        className="btn-secondary !px-2.5 !py-1 text-xs"
                                      >
                                        {t.priority === 'urgent' ? 'Normal' : 'Urgent'}
                                      </button>
                                    )}
                                    {t.status === 'in_service' && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            act(`done-${t.id}`, async () => {
                                              await updateTicketStatus(t.id, 'completed')
                                              return { ok: true, text: `Completed ${ticketLabel(t.id, t.departmentId, departments)}.` }
                                            })
                                          }
                                          className="btn-primary !px-2.5 !py-1 text-xs"
                                        >
                                          <CheckCheck size={13} /> Done
                                        </button>
                                        <select
                                          defaultValue=""
                                          onChange={(e) => handleTransfer(t, e.target.value)}
                                          aria-label="Transfer to department"
                                          className="rounded-lg border-0 bg-brand-50 px-2 py-1 text-xs font-bold text-brand-700 ring-1 ring-brand-200"
                                        >
                                          <option value="" disabled>
                                            Transfer →
                                          </option>
                                          {departments
                                            .filter((d) => d.id !== t.departmentId && d.active)
                                            .map((d) => (
                                              <option key={d.id} value={d.id}>
                                                {d.name}
                                              </option>
                                            ))}
                                        </select>
                                      </>
                                    )}
                                    {(t.status === 'waiting' || t.status === 'in_service') && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          act(`hold-${t.id}`, async () => {
                                            await updateTicketStatus(t.id, 'hold')
                                            return { ok: true, text: 'Moved to Hold.' }
                                          })
                                        }
                                        className="btn-secondary !px-2 !py-1 text-xs"
                                        title="Hold"
                                      >
                                        <PauseCircle size={13} />
                                      </button>
                                    )}
                                    {t.status === 'hold' && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          act(`rec-${t.id}`, async () => {
                                            await updateTicketStatus(t.id, 'in_service', { room: roomInput })
                                            return { ok: true, text: 'Recalled patient.' }
                                          })
                                        }
                                        className="btn-primary !px-2.5 !py-1 text-xs"
                                      >
                                        <RotateCcw size={13} /> Recall
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        act(`can-${t.id}`, async () => {
                                          await updateTicketStatus(t.id, 'cancelled')
                                          return { ok: true, text: 'Token cancelled.' }
                                        })
                                      }
                                      className="btn-danger !px-2 !py-1 text-xs"
                                      title="Cancel"
                                    >
                                      <X size={13} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>

                <aside className="card flex flex-col items-center justify-center p-5 text-center">
                  <p className="font-bold text-navy-950">Outpatient Check-in QR</p>
                  <div className="mt-3 rounded-xl bg-white p-3 ring-1 ring-navy-100">
                    <QRCodeSVG value={checkInUrl()} size={145} fgColor="#034ea2" />
                  </div>
                  <p className="mt-2 break-all text-[11px] text-navy-500">{checkInUrl()}</p>
                  <Link to="/check-in" className="btn-secondary mt-4 w-full !py-2 text-xs">
                    Open Kiosk Mode
                  </Link>
                </aside>
              </div>
            </>
          )}

          {/* Nurse Triage & Vitals Station */}
          {tab === 'triage' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-navy-950">Nurse Triage &amp; Vitals Station</h1>
                <p className="text-sm text-navy-500">
                  Record pre-consultation vitals (BP, Pulse, SpO₂, Temp) and assign clinical acuity before specialist review.
                </p>
              </div>

              {triageQueue.length === 0 ? (
                <div className="card p-10 text-center text-navy-500">
                  <Activity size={36} className="mx-auto mb-2 text-brand-600" />
                  <p className="font-bold text-navy-900">All patients cleared from Vitals Station</p>
                  <p className="text-sm">New OPD walk-ins appear here automatically for screening.</p>
                </div>
              ) : (
                <div className="grid gap-5 lg:grid-cols-2">
                  {triageQueue.map((t) => (
                    <div key={t.id} className="card border-l-4 border-l-brand-600 p-6 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-2xl font-extrabold text-brand-600">
                            {ticketLabel(t.id, t.departmentId, departments)}
                          </span>
                          <p className="text-xs font-semibold text-navy-500">
                            {t.patientLabel ? `${t.patientLabel} · ` : ''}
                            {t.visitReason} · {AGE_GROUPS[t.age_group].label}
                          </p>
                        </div>
                        <DepartmentBadge deptId={t.departmentId} departments={departments} />
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <label className="font-bold text-navy-600">
                          BP (mmHg)
                          <input value={bp} onChange={(e) => setBp(e.target.value)} className="mt-1 w-full rounded-lg bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100" />
                        </label>
                        <label className="font-bold text-navy-600">
                          Pulse (bpm)
                          <input value={pulse} onChange={(e) => setPulse(e.target.value)} className="mt-1 w-full rounded-lg bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100" />
                        </label>
                        <label className="font-bold text-navy-600">
                          SpO₂
                          <input value={spo2} onChange={(e) => setSpo2(e.target.value)} className="mt-1 w-full rounded-lg bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100" />
                        </label>
                        <label className="font-bold text-navy-600">
                          Temp
                          <input value={temp} onChange={(e) => setTemp(e.target.value)} className="mt-1 w-full rounded-lg bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100" />
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-navy-600">Acuity:</span>
                        {(['green', 'amber', 'red'] as AcuityLevel[]).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setAcuity(lvl)}
                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                              acuity === lvl
                                ? lvl === 'red'
                                  ? 'bg-crimson-500 text-white ring-crimson-500'
                                  : lvl === 'amber'
                                    ? 'bg-amber-500 text-white ring-amber-500'
                                    : 'bg-emerald-600 text-white ring-emerald-600'
                                : 'bg-white text-navy-700 ring-navy-100'
                            }`}
                          >
                            {lvl === 'red' ? 'Red (Urgent)' : lvl === 'amber' ? 'Amber (Moderate)' : 'Green (Routine)'}
                          </button>
                        ))}
                      </div>

                      <button type="button" onClick={() => handleRecordVitals(t.id)} className="btn-primary w-full">
                        <CheckCheck size={16} /> Record Vitals &amp; Clear to Doctor Queue
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Doctor Cabin Console */}
          {tab === 'doctor' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-navy-950">Specialist Cabin Console</h1>
                  <p className="text-sm text-navy-500">Review patient vitals, call next token, or route to Lab &amp; Pharmacy.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={selectedDoc?.id ?? ''}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                    className="rounded-xl border-0 bg-white px-3.5 py-2.5 text-sm font-bold ring-1 ring-navy-100"
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} · {d.room}
                      </option>
                    ))}
                  </select>
                  {selectedDoc && (
                    <select
                      value={selectedDoc.status}
                      onChange={async (e) => {
                        const res = await saveDoctorStatus(selectedDoc.id, e.target.value as typeof selectedDoc.status)
                        if (!res.ok) setMsg({ ok: false, text: res.error ?? 'Could not update doctor status.' })
                        reload()
                      }}
                      className="rounded-xl border-0 bg-white px-3 py-2.5 text-sm font-semibold ring-1 ring-navy-100"
                    >
                      <option value="available">Available</option>
                      <option value="busy">Busy</option>
                      <option value="break">On Break</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <section className="card p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy-500">
                    Active Consultation · {selectedDoc?.room} ({selectedDoc?.floor})
                  </p>
                  {docActiveTicket ? (
                    <div className="mt-4 space-y-4">
                      <div className="rounded-2xl bg-brand-50 p-5 ring-1 ring-brand-200">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-4xl font-extrabold text-brand-600">
                              {ticketLabel(docActiveTicket.id, docActiveTicket.departmentId, departments)}
                            </p>
                            <p className="mt-1 text-sm font-bold text-navy-900">
                              {AGE_GROUPS[docActiveTicket.age_group].label}
                              {docActiveTicket.patientLabel ? ` · ${docActiveTicket.patientLabel}` : ''} · {docActiveTicket.visitReason}
                            </p>
                          </div>
                          <PriorityBadge priority={docActiveTicket.priority} />
                        </div>

                        {docActiveTicket.vitals && (
                          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-white p-3 text-xs ring-1 ring-brand-100 sm:grid-cols-4">
                            <div><span className="text-navy-500">BP</span><p className="font-bold">{docActiveTicket.vitals.bp}</p></div>
                            <div><span className="text-navy-500">Pulse</span><p className="font-bold">{docActiveTicket.vitals.pulse}</p></div>
                            <div><span className="text-navy-500">SpO₂</span><p className="font-bold">{docActiveTicket.vitals.spo2}</p></div>
                            <div><span className="text-navy-500">Temp</span><p className="font-bold">{docActiveTicket.vitals.temp}</p></div>
                          </div>
                        )}
                        {docActiveTicket.consultChannel === 'video' && docActiveTicket.videoRoomUrl && (
                          <a
                            href={docActiveTicket.videoRoomUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-navy-950 px-3.5 py-2 text-xs font-bold text-white hover:bg-navy-900"
                          >
                            <Video size={14} /> Open Patient Video Call Room
                          </a>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            act('doc-complete', async () => {
                              await updateTicketStatus(docActiveTicket.id, 'completed')
                              return { ok: true, text: 'Consultation completed.' }
                            })
                          }
                          className="btn-primary flex-1"
                        >
                          <CheckCheck size={16} /> Complete Visit
                        </button>
                        <button type="button" onClick={() => handleTransfer(docActiveTicket, 'imaging')} className="btn-secondary">
                          <ArrowRightLeft size={14} /> Imaging
                        </button>
                        <button type="button" onClick={() => handleTransfer(docActiveTicket, 'lab')} className="btn-secondary">
                          <ArrowRightLeft size={14} /> Lab
                        </button>
                        <button type="button" onClick={() => handleTransfer(docActiveTicket, 'pharmacy')} className="btn-secondary">
                          <ArrowRightLeft size={14} /> Pharmacy
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowRxForm((v) => !v)}
                          className="btn-secondary"
                        >
                          <FilePlus2 size={14} /> {showRxForm ? 'Hide e-Rx / Lab' : 'Issue e-Rx & Lab Report'}
                        </button>
                      </div>

                      {showRxForm && (
                        <div className="rounded-2xl border border-brand-200 bg-slate-50 p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-700">
                              <FilePlus2 size={14} /> Digital e-Prescription &amp; Lab Vault Record
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setRxDiagnosis('OPD Clinical Evaluation — Stable')
                                setRxNotes('Low-sodium balanced diet, 30 min daily brisk walk, monitor home BP twice weekly.')
                                setRxFollowUpDays('14')
                                setRxMeds([
                                  { name: 'Tab. Telma 40mg', dosage: '1-0-0 (After breakfast)', days: '30 days' },
                                  { name: 'Tab. Atorva 10mg', dosage: '0-0-1 (Bedtime)', days: '30 days' },
                                ])
                                setRxLabs([
                                  { test: 'HbA1c', value: '6.1%', range: '< 5.7%', status: 'high' },
                                  { test: 'Fasting Blood Glucose', value: '102 mg/dL', range: '70-100 mg/dL', status: 'high' },
                                  { test: 'Serum Creatinine', value: '0.9 mg/dL', range: '0.7-1.3 mg/dL', status: 'normal' },
                                ])
                              }}
                              className="text-[11px] font-bold text-brand-600 hover:underline"
                            >
                              Fill Clinical Template
                            </button>
                          </div>

                          <div className="grid gap-2.5 sm:grid-cols-3">
                            <label className="block text-[11px] font-bold text-navy-600 sm:col-span-2">
                              Primary Diagnosis
                              <input
                                type="text"
                                value={rxDiagnosis}
                                onChange={(e) => setRxDiagnosis(e.target.value)}
                                placeholder="e.g. Essential Hypertension, Controlled"
                                className="mt-1 w-full rounded-xl border-0 bg-white px-3 py-2 text-xs font-semibold text-navy-950 ring-1 ring-navy-100"
                              />
                            </label>
                            <label className="block text-[11px] font-bold text-navy-600">
                              Follow-up (Days)
                              <input
                                type="number"
                                min={0}
                                max={180}
                                value={rxFollowUpDays}
                                onChange={(e) => setRxFollowUpDays(e.target.value)}
                                className="mt-1 w-full rounded-xl border-0 bg-white px-3 py-2 text-xs font-semibold text-navy-950 ring-1 ring-navy-100"
                              />
                            </label>
                          </div>

                          <label className="block text-[11px] font-bold text-navy-600">
                            Doctor Clinical Notes &amp; Lifestyle Advice
                            <textarea
                              rows={2}
                              value={rxNotes}
                              onChange={(e) => setRxNotes(e.target.value)}
                              placeholder="Diet, warning signs, repeat investigations…"
                              className="mt-1 w-full rounded-xl border-0 bg-white px-3 py-2 text-xs font-medium text-navy-950 ring-1 ring-navy-100"
                            />
                          </label>

                          {/* Medications */}
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-1 text-[11px] font-bold text-navy-600">
                                <Pill size={12} className="text-brand-600" /> Medications
                              </span>
                              <button
                                type="button"
                                onClick={() => setRxMeds((m) => [...m, { name: '', dosage: '', days: '' }])}
                                className="text-[11px] font-bold text-brand-600 hover:underline"
                              >
                                + Add Medicine
                              </button>
                            </div>
                            <div className="mt-1.5 space-y-1.5">
                              {rxMeds.map((m, idx) => (
                                <div key={idx} className="grid grid-cols-1 gap-1.5 sm:grid-cols-12">
                                  <input
                                    type="text"
                                    placeholder="Medicine name"
                                    value={m.name}
                                    onChange={(e) =>
                                      setRxMeds((list) => list.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                                    }
                                    className="rounded-lg border-0 bg-white px-2.5 py-1.5 text-xs ring-1 ring-navy-100 sm:col-span-5"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Dosage (1-0-1)"
                                    value={m.dosage}
                                    onChange={(e) =>
                                      setRxMeds((list) => list.map((x, i) => (i === idx ? { ...x, dosage: e.target.value } : x)))
                                    }
                                    className="rounded-lg border-0 bg-white px-2.5 py-1.5 text-xs ring-1 ring-navy-100 sm:col-span-4"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Days"
                                    value={m.days}
                                    onChange={(e) =>
                                      setRxMeds((list) => list.map((x, i) => (i === idx ? { ...x, days: e.target.value } : x)))
                                    }
                                    className="rounded-lg border-0 bg-white px-2.5 py-1.5 text-xs ring-1 ring-navy-100 sm:col-span-2"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setRxMeds((list) => list.filter((_, i) => i !== idx))}
                                    className="rounded-lg bg-white px-2 text-xs font-bold text-navy-400 ring-1 ring-navy-100 hover:text-crimson-600 sm:col-span-1"
                                    title="Remove"
                                  >
                                    <X size={12} className="mx-auto" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Lab Results */}
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-1 text-[11px] font-bold text-navy-600">
                                <FlaskConical size={12} className="text-brand-600" /> Lab Findings (Optional)
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setRxLabs((l) => [...l, { test: '', value: '', range: '', status: 'normal' }])
                                }
                                className="text-[11px] font-bold text-brand-600 hover:underline"
                              >
                                + Add Lab Parameter
                              </button>
                            </div>
                            {rxLabs.length > 0 && (
                              <div className="mt-1.5 space-y-1.5">
                                {rxLabs.map((l, idx) => (
                                  <div key={idx} className="grid grid-cols-1 gap-1.5 sm:grid-cols-12">
                                    <input
                                      type="text"
                                      placeholder="Test (e.g. HbA1c)"
                                      value={l.test}
                                      onChange={(e) =>
                                        setRxLabs((list) => list.map((x, i) => (i === idx ? { ...x, test: e.target.value } : x)))
                                      }
                                      className="rounded-lg border-0 bg-white px-2.5 py-1.5 text-xs ring-1 ring-navy-100 sm:col-span-4"
                                    />
                                    <input
                                      type="text"
                                      placeholder="Value"
                                      value={l.value}
                                      onChange={(e) =>
                                        setRxLabs((list) => list.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))
                                      }
                                      className="rounded-lg border-0 bg-white px-2.5 py-1.5 text-xs ring-1 ring-navy-100 sm:col-span-3"
                                    />
                                    <input
                                      type="text"
                                      placeholder="Normal Range"
                                      value={l.range}
                                      onChange={(e) =>
                                        setRxLabs((list) => list.map((x, i) => (i === idx ? { ...x, range: e.target.value } : x)))
                                      }
                                      className="rounded-lg border-0 bg-white px-2.5 py-1.5 text-xs ring-1 ring-navy-100 sm:col-span-2"
                                    />
                                    <select
                                      value={l.status}
                                      onChange={(e) =>
                                        setRxLabs((list) =>
                                          list.map((x, i) =>
                                            i === idx ? { ...x, status: e.target.value as LabResultItem['status'] } : x,
                                          ),
                                        )
                                      }
                                      className="rounded-lg border-0 bg-white px-2 py-1.5 text-xs font-bold ring-1 ring-navy-100 sm:col-span-2"
                                    >
                                      <option value="normal">Normal</option>
                                      <option value="high">High</option>
                                      <option value="low">Low</option>
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => setRxLabs((list) => list.filter((_, i) => i !== idx))}
                                      className="rounded-lg bg-white px-2 text-xs font-bold text-navy-400 ring-1 ring-navy-100 hover:text-crimson-600 sm:col-span-1"
                                      title="Remove"
                                    >
                                      <X size={12} className="mx-auto" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2 pt-1">
                            <button
                              type="button"
                              disabled={!rxDiagnosis.trim() || busy === 'doc-rx'}
                              onClick={() =>
                                act('doc-rx', async () => {
                                  const res = await createMedicalRecord({
                                    ticketId: docActiveTicket.id,
                                    userId: docActiveTicket.userId ?? null,
                                    departmentId: docActiveTicket.departmentId,
                                    doctorName: selectedDoc?.name ?? 'Duty Specialist',
                                    diagnosis: rxDiagnosis.trim(),
                                    clinicalNotes: rxNotes.trim() || 'Advised follow-up as scheduled.',
                                    prescriptions: rxMeds.filter((m) => m.name.trim()),
                                    labResults: rxLabs.filter((l) => l.test.trim() && l.value.trim()),
                                    followUpDays: rxFollowUpDays ? Number(rxFollowUpDays) : null,
                                  })
                                  if (!res.ok) return { ok: false, text: res.error ?? 'Could not save clinical record.' }
                                  setShowRxForm(false)
                                  setRxDiagnosis('')
                                  setRxNotes('')
                                  setRxMeds([{ name: '', dosage: '', days: '' }])
                                  setRxLabs([])
                                  return { ok: true, text: 'e-Prescription & Lab Record published to Patient Health Vault.' }
                                })
                              }
                              className="btn-secondary !py-2 text-xs"
                            >
                              Save to Health Vault
                            </button>
                            <button
                              type="button"
                              disabled={!rxDiagnosis.trim() || busy === 'doc-rx-complete'}
                              onClick={() =>
                                act('doc-rx-complete', async () => {
                                  const res = await createMedicalRecord({
                                    ticketId: docActiveTicket.id,
                                    userId: docActiveTicket.userId ?? null,
                                    departmentId: docActiveTicket.departmentId,
                                    doctorName: selectedDoc?.name ?? 'Duty Specialist',
                                    diagnosis: rxDiagnosis.trim(),
                                    clinicalNotes: rxNotes.trim() || 'Advised follow-up as scheduled.',
                                    prescriptions: rxMeds.filter((m) => m.name.trim()),
                                    labResults: rxLabs.filter((l) => l.test.trim() && l.value.trim()),
                                    followUpDays: rxFollowUpDays ? Number(rxFollowUpDays) : null,
                                  })
                                  if (!res.ok) return { ok: false, text: res.error ?? 'Could not save clinical record.' }
                                  await updateTicketStatus(docActiveTicket.id, 'completed')
                                  setShowRxForm(false)
                                  setRxDiagnosis('')
                                  setRxNotes('')
                                  setRxMeds([{ name: '', dosage: '', days: '' }])
                                  setRxLabs([])
                                  return { ok: true, text: 'e-Prescription published & consultation marked completed.' }
                                })
                              }
                              className="btn-primary !py-2 text-xs"
                            >
                              <CheckCheck size={14} /> Publish e-Rx &amp; Complete Visit
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-2xl bg-navy-50 p-8 text-center">
                      <p className="font-semibold text-navy-700">Cabin is ready for next patient</p>
                      <button
                        type="button"
                        disabled={docWaiting.length === 0}
                        onClick={handleDoctorCallNext}
                        className="btn-primary mt-4"
                      >
                        <Megaphone size={16} /> Call Next Patient ({docWaiting.length} waiting)
                      </button>
                    </div>
                  )}
                </section>

                <section className="card p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy-500">
                    Waiting for {selectedDoc?.name} ({docWaiting.length})
                  </p>
                  <div className="mt-4 space-y-2.5">
                    {docWaiting.length ? (
                      docWaiting.map((t) => (
                        <div key={t.id} className="flex items-center justify-between rounded-xl bg-navy-50 px-4 py-3">
                          <div>
                            <span className="font-extrabold text-brand-600">
                              {ticketLabel(t.id, t.departmentId, departments)}
                            </span>
                            <span className="ml-2 text-xs font-semibold text-navy-700">
                              {t.visitReason}
                            </span>
                            {t.vitals && (
                              <span className="ml-2 text-[11px] font-bold text-emerald-700">
                                Vitals ({t.vitals.bp})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <PriorityBadge priority={t.priority} />
                            <span className="text-xs font-semibold text-navy-500">{minutesBetween(t.created_at)}m</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-navy-500">No patients queued for this cabin.</p>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}

          {tab === 'lab_pharmacy' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-extrabold text-navy-950">Connected Laboratory, Radiology &amp; Pharmacy Queues</h1>
                <p className="text-sm text-navy-500">
                  Orders transferred from Doctors flow directly into Diagnostics &amp; Pharmacy stations without re-registration.
                </p>
              </div>
              <div className="grid gap-4 lg:grid-cols-3">
                {(['lab', 'imaging', 'pharmacy'] as const).map((unitId) => {
                  const unitDept = departments.find((d) => d.id === unitId)
                  const unitRows = rows.filter(
                    (r) => r.departmentId === unitId && r.status !== 'completed' && r.status !== 'cancelled',
                  )
                  return (
                    <section key={unitId} className="card p-5">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-extrabold text-navy-950">{unitDept?.name}</h2>
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                          {unitRows.length} active
                        </span>
                      </div>
                      <div className="mt-3 space-y-2">
                        {unitRows.length ? (
                          unitRows.map((u) => (
                            <div key={u.id} className="flex items-center justify-between rounded-xl bg-navy-50 px-3 py-2.5 text-xs">
                              <div>
                                <p className="font-extrabold text-brand-600">{ticketLabel(u.id, u.departmentId, departments)}</p>
                                <p className="text-navy-600">{u.visitReason}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  act(`done-${u.id}`, async () => {
                                    const res = await updateTicketStatus(u.id, 'completed', undefined, {
                                      actor: unitId === 'pharmacy' ? 'Pharmacist' : 'Lab Technician',
                                      reason: `Completed ${unitDept?.name} service`,
                                    })
                                    return res.ok ? { ok: true, text: 'Order completed.' } : { ok: false, text: res.error ?? 'Failed' }
                                  })
                                }
                                className="rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white hover:bg-emerald-700"
                              >
                                Complete
                              </button>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-navy-500">Queue is clear.</p>
                        )}
                      </div>
                    </section>
                  )
                })}
              </div>
            </div>
          )}

          {tab === 'analytics' && <AnalyticsPanel rows={rows} departments={departments} feedback={feedback} />}

          {tab === 'twin' && <DigitalTwinPanel />}

          {tab === 'setup' && (
            <div className="space-y-6">
              <SettingsPanel hospital={hospital} departments={departments} doctors={doctors} onReload={reload} />
              <section className="card p-6">
                <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-navy-800">
                  <History size={16} className="text-brand-600" /> Queue &amp; Priority Audit Log
                </h3>
                <div className="mt-3 max-h-72 space-y-2 overflow-y-auto text-xs">
                  {getAuditLogs().length ? (
                    getAuditLogs().map((log) => (
                      <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-navy-50 px-3.5 py-2">
                        <div>
                          <span className="font-extrabold text-brand-700">#{log.ticketId}</span>{' '}
                          <span className="font-bold text-navy-900">{log.action}</span>{' '}
                          <span className="text-navy-600">— {log.reason}</span>
                        </div>
                        <span className="text-[11px] text-navy-500">
                          {log.actor} · {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-navy-500">Audit events record priority updates, transfers, and consent actions.</p>
                  )}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Reception Desk Walk-in Modal */}
      {showWalkInModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-navy-950/50 p-4 backdrop-blur-sm">
          <form onSubmit={submitReceptionWalkIn} className="card w-full max-w-md space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-navy-950">Issue Reception Walk-In Token</h2>
              <button type="button" onClick={() => setShowWalkInModal(false)} className="text-navy-500">
                <X size={18} />
              </button>
            </div>
            <label className="block text-xs font-bold text-navy-600">
              Center of Excellence / Department
              <select
                value={walkDept}
                onChange={(e) => setWalkDept(e.target.value)}
                className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-sm ring-1 ring-navy-100"
              >
                {departments.filter((d) => d.active).map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-bold text-navy-600">
                Age Group
                <select
                  value={walkAge}
                  onChange={(e) => setWalkAge(e.target.value as AgeGroup)}
                  className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-sm ring-1 ring-navy-100"
                >
                  {(Object.keys(AGE_GROUPS) as AgeGroup[]).map((g) => (
                    <option key={g} value={g}>
                      {AGE_GROUPS[g].label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold text-navy-600">
                Priority
                <select
                  value={walkPriority}
                  onChange={(e) => setWalkPriority(e.target.value as Priority)}
                  className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-sm ring-1 ring-navy-100"
                >
                  <option value="standard">Standard Walk-in</option>
                  <option value="appointment">Booked Appointment</option>
                  <option value="senior">Senior / Wheelchair</option>
                  <option value="urgent">Urgent / Cardiac</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-bold text-navy-600">
                Visit Reason
                <input
                  type="text"
                  value={walkReason}
                  onChange={(e) => setWalkReason(e.target.value)}
                  className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-sm ring-1 ring-navy-100"
                />
              </label>
              <label className="block text-xs font-bold text-navy-600">
                Initials (Optional)
                <input
                  type="text"
                  maxLength={12}
                  value={walkInitials}
                  onChange={(e) => setWalkInitials(e.target.value)}
                  placeholder="e.g. A.K."
                  className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-sm ring-1 ring-navy-100"
                />
              </label>
            </div>
            <button type="submit" className="btn-primary w-full">
              Issue Token Now
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const { ready, staff, email, hasAuthSession, signInDemo, signOut } = useSession()
  if (!ready) return <Spinner />
  if (!staff) return <Login denied={hasAuthSession && !staff} onDemoLogin={(e) => signInDemo(e, 'clinic_staff')} onSignOut={signOut} />
  return <Console email={email} onSignOut={signOut} />
}
