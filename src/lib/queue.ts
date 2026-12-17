import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'
import {
  DEFAULT_DEPARTMENTS,
  DEFAULT_DOCTORS,
  DEFAULT_HOSPITAL,
  type AgeGroup,
  type AppointmentRecord,
  type AssistanceType,
  type CaregiverShareLink,
  type Connection,
  type ConsultChannel,
  type CrowdLevel,
  type Department,
  type Doctor,
  type FamilyMember,
  type Feedback,
  type HospitalConfig,
  type LabResultItem,
  type MedicalRecord,
  type PrescriptionItem,
  type Priority,
  type QueueAuditLog,
  type Status,
  type Ticket,
  type VisitMode,
  type VisitorProfile,
  type VitalsRecord,
  type WaitEstimateDetails,
} from './types'

const STORE_KEY = 'carebloom.narayana.enterprise.v4'
const DEMO_CHANNEL = 'carebloom-enterprise-sync-v4'
const MY_TICKET_KEY = 'carebloom.ticketId'
const LANG_KEY = 'carebloom.lang'
const VISITOR_PROFILE_KEY = 'carebloom.visitorProfile.v1'
const AUDIT_LOG_KEY = 'carebloom.auditLogs.v1'
const CAREGIVER_KEY = 'carebloom.caregiverLinks.v1'

interface EnterpriseStore {
  hospital: HospitalConfig
  departments: Department[]
  doctors: Doctor[]
  queue: Ticket[]
  feedback: Feedback[]
  appointments: AppointmentRecord[]
  medicalRecords: MedicalRecord[]
  familyMembers: FamilyMember[]
}

function createRealisticSeed(): EnterpriseStore {
  const now = Date.now()
  const min = (m: number) => new Date(now - m * 60000).toISOString()
  const todayStr = new Date().toISOString().slice(0, 10)

  const queue: Ticket[] = [
    {
      id: 201,
      departmentId: 'cardiac',
      doctorId: 'doc-1',
      visitMode: 'appointment',
      visitReason: 'Post-Op Follow-up',
      bookingRef: 'NH-3910',
      patientLabel: 'S.R.',
      consultChannel: 'hospital',
      videoRoomUrl: null,
      age_group: 'senior',
      priority: 'senior',
      room: 'Cardio OPD 201',
      floor: 'Tower A · 2nd Floor',
      status: 'completed',
      vitals: { bp: '128/82', pulse: '74', spo2: '98%', temp: '98.4°F', acuity: 'green', recordedAt: min(88) },
      assistanceAlert: null,
      transferredFrom: null,
      created_at: min(98),
      called_at: min(84),
      completed_at: min(74),
    },
    {
      id: 202,
      departmentId: 'gynae',
      doctorId: 'doc-6',
      visitMode: 'walk_in',
      visitReason: 'Routine Consultation',
      bookingRef: null,
      patientLabel: 'A.K.',
      consultChannel: 'hospital',
      videoRoomUrl: null,
      age_group: 'adult',
      priority: 'standard',
      room: 'Women Care 105',
      floor: 'Atrium · 1st Floor',
      status: 'completed',
      vitals: { bp: '112/72', pulse: '78', spo2: '99%', temp: '98.4°F', acuity: 'green', recordedAt: min(76) },
      assistanceAlert: null,
      transferredFrom: null,
      created_at: min(84),
      called_at: min(72),
      completed_at: min(63),
    },
    {
      id: 203,
      departmentId: 'cardiac',
      doctorId: 'doc-2',
      visitMode: 'appointment',
      visitReason: 'Chest Discomfort Eval',
      bookingRef: 'NH-4012',
      patientLabel: 'R.M.',
      consultChannel: 'hospital',
      videoRoomUrl: null,
      age_group: 'adult',
      priority: 'urgent',
      room: 'Cardio OPD 202',
      floor: 'Tower A · 2nd Floor',
      status: 'in_service',
      vitals: { bp: '146/92', pulse: '88', spo2: '96%', temp: '98.6°F', acuity: 'red', recordedAt: min(16) },
      assistanceAlert: null,
      transferredFrom: null,
      created_at: min(20),
      called_at: min(5),
      completed_at: null,
    },
    {
      id: 204,
      departmentId: 'cardiac',
      doctorId: 'doc-1',
      visitMode: 'walk_in',
      visitReason: 'Annual Heart Check',
      bookingRef: null,
      patientLabel: 'H.B.',
      consultChannel: 'hospital',
      videoRoomUrl: null,
      age_group: 'senior',
      priority: 'senior',
      room: null,
      floor: 'Tower A · 2nd Floor',
      status: 'triage',
      vitals: null,
      assistanceAlert: null,
      transferredFrom: null,
      created_at: min(18),
      called_at: null,
      completed_at: null,
    },
    {
      id: 205,
      departmentId: 'ortho',
      doctorId: 'doc-5',
      visitMode: 'walk_in',
      visitReason: 'Knee Pain',
      bookingRef: null,
      patientLabel: 'D.S.',
      consultChannel: 'hospital',
      videoRoomUrl: null,
      age_group: 'senior',
      priority: 'senior',
      room: null,
      floor: 'Tower B · 1st Floor',
      status: 'waiting',
      vitals: { bp: '132/84', pulse: '76', spo2: '98%', temp: '98.4°F', acuity: 'green', recordedAt: min(11) },
      assistanceAlert: 'wheelchair',
      transferredFrom: null,
      created_at: min(22),
      called_at: null,
      completed_at: null,
    },
  ]

  const feedback: Feedback[] = [
    { ticketId: 201, rating: 5, tag: 'Priority Senior Care', createdAt: min(72) },
    { ticketId: 202, rating: 5, tag: 'Calm Waiting', createdAt: min(61) },
  ]

  const appointments: AppointmentRecord[] = [
    {
      id: 1,
      bookingCode: 'NH-4021',
      departmentId: 'cardiac',
      doctorId: 'doc-2',
      slotDate: todayStr,
      slotTime: '10:30 AM',
      consultChannel: 'hospital',
      status: 'booked',
    },
  ]

  const medicalRecords: MedicalRecord[] = [
    {
      id: 501,
      ticketId: 201,
      uhid: 'CB-DEMO01',
      departmentId: 'cardiac',
      doctorName: 'Dr. Devi Prasad Rao',
      diagnosis: 'Essential Hypertension & Lipid Monitoring',
      clinicalNotes: 'BP well-controlled. Continue low-sodium diet and 30 min brisk morning walk.',
      prescriptions: [
        { name: 'Telmisartan 40mg', dosage: '1-0-0 (Morning)', days: '30 days' },
        { name: 'Atorvastatin 10mg', dosage: '0-0-1 (Bedtime)', days: '30 days' },
      ],
      labResults: [
        { test: 'LDL Cholesterol', value: '138 mg/dL', range: '< 100 mg/dL', status: 'high' },
        { test: 'Fasting Blood Glucose', value: '112 mg/dL', range: '70–99 mg/dL', status: 'high' },
        { test: 'Serum Creatinine', value: '0.9 mg/dL', range: '0.7–1.3 mg/dL', status: 'normal' },
      ],
      followUpDays: 30,
      createdAt: min(1440 * 12),
    },
    {
      id: 502,
      ticketId: 202,
      uhid: 'CB-DEMO01',
      departmentId: 'lab',
      doctorName: 'Pathology Team A',
      diagnosis: 'Annual Preventive Metabolic Panel',
      clinicalNotes: 'Routine screening completed cleanly.',
      prescriptions: [
        { name: 'Vitamin D3 60,000 IU', dosage: 'Once weekly after lunch', days: '8 weeks' },
      ],
      labResults: [
        { test: 'Hemoglobin', value: '13.6 g/dL', range: '13.0–17.0 g/dL', status: 'normal' },
        { test: 'Vitamin D (25-OH)', value: '18 ng/mL', range: '30–100 ng/mL', status: 'low' },
        { test: 'TSH', value: '2.4 mIU/L', range: '0.4–4.2 mIU/L', status: 'normal' },
      ],
      followUpDays: 60,
      createdAt: min(1440 * 4),
    },
  ]

  const familyMembers: FamilyMember[] = []

  return {
    hospital: DEFAULT_HOSPITAL,
    departments: DEFAULT_DEPARTMENTS,
    doctors: DEFAULT_DOCTORS,
    queue,
    feedback,
    appointments,
    medicalRecords,
    familyMembers,
  }
}

function readStore(): EnterpriseStore {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) {
      const seed = createRealisticSeed()
      localStorage.setItem(STORE_KEY, JSON.stringify(seed))
      return seed
    }
    return JSON.parse(raw) as EnterpriseStore
  } catch {
    return createRealisticSeed()
  }
}

function writeStore(next: EnterpriseStore) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  try {
    const ch = new BroadcastChannel(DEMO_CHANNEL)
    ch.postMessage({ type: 'sync' })
    ch.close()
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent('carebloom-enterprise-sync-v4'))
}

export const ticketLabel = (id: number, deptId: string, departments: Department[] = DEFAULT_DEPARTMENTS) => {
  const dept = departments.find((d) => d.id === deptId)
  return `${dept?.prefix ?? 'A'}${String(id).padStart(3, '0')}`
}

export const minutesBetween = (from: string, to: string | number = Date.now()) =>
  Math.max(0, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60000))

export function priorityRank(p: Priority): number {
  if (p === 'urgent') return 1
  if (p === 'senior') return 2
  if (p === 'appointment') return 3
  return 4
}

export function sortWaitingQueue(rows: Ticket[]): Ticket[] {
  return [...rows].sort((a, b) => {
    const diff = priorityRank(a.priority) - priorityRank(b.priority)
    return diff !== 0 ? diff : a.id - b.id
  })
}

export function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

/** Rolling average visit duration (1–90m, excluding forgotten outliers) for today's or recent visits. */
export function avgServiceMinutes(rows: Ticket[], deptId: string, departments: Department[]): number {
  const completed = rows
    .filter((t) => t.departmentId === deptId && t.status === 'completed' && t.called_at && t.completed_at)
    .slice(-20)
    .map((t) => minutesBetween(t.called_at!, t.completed_at!))
    .filter((m) => m >= 1 && m <= 90)

  if (completed.length >= 2) {
    return Math.round(completed.reduce((a, b) => a + b, 0) / completed.length)
  }
  return departments.find((d) => d.id === deptId)?.defaultMinutes ?? 8
}

export function departmentCrowdLevel(
  rows: Ticket[],
  deptId: string,
  departments: Department[] = DEFAULT_DEPARTMENTS,
  doctors: Doctor[] = DEFAULT_DOCTORS,
): CrowdLevel {
  const waiting = rows.filter(
    (r) => (r.status === 'waiting' || r.status === 'triage') && r.departmentId === deptId,
  ).length
  const activeDocs = Math.max(
    1,
    doctors.filter((d) => d.departmentId === deptId && d.status !== 'break').length,
  )
  const dept = departments.find((d) => d.id === deptId)
  const loadRatio = waiting / activeDocs
  if (loadRatio >= 4 || waiting >= Math.max(6, Math.round((dept?.slaMinutes ?? 15) / 2))) return 'High'
  if (loadRatio >= 2 || waiting >= 3) return 'Moderate'
  return 'Low'
}

export function estimateWaitDetailed(
  rows: Ticket[],
  ticket: Ticket,
  departments: Department[],
  doctors?: Doctor[],
): WaitEstimateDetails {
  const today = startOfToday().getTime()
  const todayRows = rows.filter((r) => new Date(r.created_at).getTime() >= today)
  const waitingInDept = sortWaitingQueue(
    todayRows.filter((t) => (t.status === 'waiting' || t.status === 'triage') && t.departmentId === ticket.departmentId),
  )
  const idx = waitingInDept.findIndex((t) => t.id === ticket.id)
  const ahead = idx >= 0 ? idx : 0
  const inServiceCount = todayRows.filter(
    (t) => t.status === 'in_service' && t.departmentId === ticket.departmentId,
  ).length
  const perVisit = avgServiceMinutes(rows, ticket.departmentId, departments)
  const activeDocs =
    doctors && !ticket.doctorId
      ? Math.max(1, doctors.filter((d) => d.departmentId === ticket.departmentId && d.status !== 'break').length)
      : 1
  const onBreakCount = doctors ? doctors.filter((d) => d.departmentId === ticket.departmentId && d.status === 'break').length : 0

  const rawMid = Math.round((ahead * perVisit) / activeDocs + (inServiceCount > 0 ? Math.ceil(perVisit * 0.6) : 0))
  const urgentAhead = idx > 0 && waitingInDept.slice(0, idx).some((t) => t.priority === 'urgent')
  const urgentInService = todayRows.some(
    (t) => t.status === 'in_service' && t.departmentId === ticket.departmentId && t.priority === 'urgent' && t.id !== ticket.id,
  )

  const minMinutes = rawMid <= 3 ? 2 : Math.max(2, Math.round(rawMid * 0.8))
  const maxMinutes = rawMid <= 3 ? Math.max(5, rawMid + 3) : Math.max(minMinutes + 4, Math.round(rawMid * 1.25))
  const crowdLevel = departmentCrowdLevel(rows, ticket.departmentId, departments, doctors)

  const reasons: string[] = []
  if (urgentAhead || urgentInService) {
    reasons.push('Estimated wait includes an urgent priority clinical case currently in progress or ahead.')
  }
  if (onBreakCount > 0) {
    reasons.push(`${onBreakCount} doctor(s) currently on scheduled break; routing via ${activeDocs} active unit(s).`)
  }
  if (ahead === 0 && inServiceCount === 0) {
    reasons.push('Counter/cabin is free — expect next-call readiness shortly.')
  } else {
    reasons.push(
      `Calculated from ${ahead} patient(s) ahead at ~${perVisit} min weighted consultation pace across ${activeDocs} unit(s).`,
    )
  }

  return {
    ahead,
    minMinutes,
    maxMinutes,
    minutes: rawMid,
    crowdLevel,
    reasons,
    modelNote: 'Weighted statistical range from recent completed visits & active cabin capacity (non-ML).',
  }
}

export function estimateWait(rows: Ticket[], ticket: Ticket, departments: Department[], doctors?: Doctor[]) {
  const detailed = estimateWaitDetailed(rows, ticket, departments, doctors)
  const perVisit = avgServiceMinutes(rows, ticket.departmentId, departments)
  return {
    ahead: detailed.ahead,
    minutes: detailed.minutes,
    minMinutes: detailed.minMinutes,
    maxMinutes: detailed.maxMinutes,
    crowdLevel: detailed.crowdLevel,
    reasons: detailed.reasons,
    perVisit,
  }
}

export function queueStats(rows: Ticket[], departments: Department[]) {
  const today = startOfToday().getTime()
  const todayRows = rows.filter((t) => new Date(t.created_at).getTime() >= today)
  const waiting = todayRows.filter((t) => t.status === 'waiting' || t.status === 'triage').length
  const triageCount = todayRows.filter((t) => t.status === 'triage').length
  const inService = todayRows.filter((t) => t.status === 'in_service').length
  const onHold = todayRows.filter((t) => t.status === 'hold').length
  const cancelledToday = todayRows.filter((t) => t.status === 'cancelled').length
  const assistanceCount = todayRows.filter(
    (t) => Boolean(t.assistanceAlert) && t.status !== 'completed' && t.status !== 'cancelled',
  ).length
  const completedToday = todayRows.filter(
    (t) => t.status === 'completed' && t.completed_at && new Date(t.completed_at).getTime() >= today,
  ).length

  const waits = todayRows
    .filter((t) => t.called_at)
    .map((t) => minutesBetween(t.created_at, t.called_at!))
    .filter((m) => m <= 240)
    .sort((a, b) => a - b)

  const avgWait = waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : null
  const medianWait = waits.length ? waits[Math.floor(waits.length / 2)] : null
  const p90Wait = waits.length ? waits[Math.min(waits.length - 1, Math.floor(waits.length * 0.9))] : null

  // Mean Absolute Error comparing actual waiting durations vs each department's statistical baseline pace
  const completedErrors = todayRows
    .filter((t) => t.status === 'completed' && t.called_at)
    .map((t) => {
      const actualWait = minutesBetween(t.created_at, t.called_at!)
      const baseline = departments.find((d) => d.id === t.departmentId)?.defaultMinutes ?? 8
      return Math.abs(actualWait - baseline)
    })
  const maeMinutes = completedErrors.length
    ? Math.round((completedErrors.reduce((a, b) => a + b, 0) / completedErrors.length) * 10) / 10
    : null

  const slaBreaches = todayRows.filter((t) => {
    if (t.status !== 'waiting' && t.status !== 'triage') return false
    const deptSla = departments.find((d) => d.id === t.departmentId)?.slaMinutes ?? 20
    return minutesBetween(t.created_at) > deptSla
  }).length

  const completedWithWait = todayRows.filter((t) => t.status === 'completed' && t.called_at)
  const withinSla = completedWithWait.filter((t) => {
    const deptSla = departments.find((d) => d.id === t.departmentId)?.slaMinutes ?? 20
    return minutesBetween(t.created_at, t.called_at!) <= deptSla
  }).length
  const slaCompliance = completedWithWait.length
    ? Math.round((withinSla / completedWithWait.length) * 100)
    : 100
  const missedRate = todayRows.length ? Math.round(((onHold + cancelledToday) / todayRows.length) * 100) : 0

  return {
    waiting,
    triageCount,
    inService,
    onHold,
    cancelledToday,
    assistanceCount,
    completedToday,
    avgWait,
    medianWait,
    p90Wait,
    maeMinutes,
    missedRate,
    slaBreaches,
    slaCompliance,
  }
}

export function useHospitalStore() {
  const [store, setStore] = useState<EnterpriseStore>(() => readStore())
  const [loading, setLoading] = useState(Boolean(supabase))
  const [error, setError] = useState<string | null>(null)
  const [connection, setConnection] = useState<Connection>(supabase ? 'connecting' : 'demo')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const load = useCallback(async () => {
    if (!supabase) {
      setStore(readStore())
      setError(null)
      setConnection('demo')
      setLoading(false)
      return
    }

    const todayIso = startOfToday().toISOString()

    const [settingsRes, deptRes, docRes, queueRes, clinicalRes, feedbackRes, apptRes] = await Promise.all([
      supabase.from('hospital_settings').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('departments').select('*').order('name'),
      supabase.from('doctors').select('*').order('id'),
      supabase
        .from('queue')
        .select('id,user_id,department_id,doctor_id,visit_mode,age_group,priority,room,floor,status,assistance_alert,transferred_from,created_at,called_at,completed_at')
        .gte('created_at', todayIso)
        .order('id', { ascending: false })
        .limit(500),
      supabase
        .from('queue_clinical')
        .select('ticket_id,user_id,patient_label,visit_reason,booking_ref,consult_channel,video_room_url,vitals'),
      supabase.from('feedback').select('ticket_id,rating,tag,created_at').order('created_at', { ascending: false }).limit(50),
      supabase.from('appointments').select('id,booking_code,department_id,doctor_id,slot_date,slot_time,consult_channel,status').gte('slot_date', todayIso.slice(0, 10)),
    ])

    if (queueRes.error) {
      setError(queueRes.error.message)
      setLoading(false)
      return
    }

    setError(null)

    const hospital: HospitalConfig = settingsRes.data
      ? {
          name: String(settingsRes.data.name ?? DEFAULT_HOSPITAL.name),
          branch: String(settingsRes.data.branch ?? DEFAULT_HOSPITAL.branch),
          helpline: String(settingsRes.data.helpline ?? DEFAULT_HOSPITAL.helpline),
          tagline: DEFAULT_HOSPITAL.tagline,
          tickerMessage: String(settingsRes.data.ticker_message ?? DEFAULT_HOSPITAL.tickerMessage),
          slaWarningMinutes: Number(settingsRes.data.sla_warning_minutes ?? 20),
          allowZeroPiiMode: true,
        }
      : DEFAULT_HOSPITAL

    const departments: Department[] =
      deptRes.data && deptRes.data.length > 0
        ? deptRes.data.map((d: Record<string, unknown>) => ({
            id: String(d.id),
            name: String(d.name),
            nameHi: String(d.name_hi ?? d.name),
            prefix: String(d.prefix ?? 'A'),
            floor: String(d.floor ?? 'Main Wing'),
            defaultRoom: String(d.default_room ?? 'OPD 101'),
            defaultMinutes: Number(d.default_minutes ?? 8),
            slaMinutes: Number(d.sla_minutes ?? 20),
            prepTip: String(d.prep_tip ?? 'Keep prior prescriptions ready.'),
            prepTipHi: String(d.prep_tip_hi ?? 'अपना पुराना पर्चा तैयार रखें।'),
            active: Boolean(d.active ?? true),
            color: String(d.color ?? 'bg-brand-50 text-brand-700 ring-brand-200'),
          }))
        : DEFAULT_DEPARTMENTS

    const doctors: Doctor[] =
      docRes.data && docRes.data.length > 0
        ? docRes.data.map((doc: Record<string, unknown>) => ({
            id: String(doc.id),
            name: String(doc.name),
            qualification: String(doc.qualification ?? 'MD Specialist'),
            departmentId: String(doc.department_id),
            room: String(doc.room),
            floor: String(doc.floor ?? 'Main Wing'),
            status: (doc.status as Doctor['status']) ?? 'available',
          }))
        : DEFAULT_DOCTORS

    const clinicalByTicket = new Map<number, Record<string, unknown>>()
    for (const c of clinicalRes.data ?? []) {
      clinicalByTicket.set(Number(c.ticket_id), c as Record<string, unknown>)
    }

    const queue: Ticket[] = (queueRes.data ?? []).reverse().map((r: Record<string, unknown>) => {
      const id = Number(r.id)
      const c = clinicalByTicket.get(id)
      return {
        id,
        userId: (r.user_id as string | null) ?? null,
        departmentId: String(r.department_id ?? 'cardiac'),
        doctorId: (r.doctor_id as string | null) ?? null,
        visitMode: (r.visit_mode as VisitMode) ?? 'walk_in',
        visitReason: String(c?.visit_reason ?? 'Outpatient Visit'),
        bookingRef: (c?.booking_ref as string | null) ?? null,
        patientLabel: (c?.patient_label as string | null) ?? null,
        consultChannel: ((c?.consult_channel as ConsultChannel) ?? 'hospital'),
        videoRoomUrl: (c?.video_room_url as string | null) ?? null,
        age_group: (r.age_group as AgeGroup) ?? 'adult',
        priority: (r.priority as Priority) ?? 'standard',
        room: (r.room as string | null) ?? null,
        floor: (r.floor as string | null) ?? departments.find((d) => d.id === String(r.department_id))?.floor ?? null,
        status: (r.status as Status) ?? 'waiting',
        vitals: (c?.vitals as VitalsRecord | null) ?? null,
        assistanceAlert: (r.assistance_alert as AssistanceType | null) ?? null,
        transferredFrom: (r.transferred_from as string | null) ?? null,
        created_at: String(r.created_at),
        called_at: (r.called_at as string | null) ?? null,
        completed_at: (r.completed_at as string | null) ?? null,
      }
    })

    const feedback: Feedback[] = (feedbackRes.data ?? []).map((f: Record<string, unknown>) => ({
      ticketId: Number(f.ticket_id),
      rating: Number(f.rating),
      tag: String(f.tag ?? ''),
      createdAt: String(f.created_at),
    }))

    const appointments: AppointmentRecord[] = (apptRes.data ?? []).map((a: Record<string, unknown>) => ({
      id: Number(a.id),
      bookingCode: String(a.booking_code),
      departmentId: String(a.department_id),
      doctorId: (a.doctor_id as string | null) ?? null,
      slotDate: String(a.slot_date),
      slotTime: String(a.slot_time),
      consultChannel: (a.consult_channel as ConsultChannel) ?? 'hospital',
      status: (a.status as AppointmentRecord['status']) ?? 'booked',
    }))

    setStore({ hospital, departments, doctors, queue, feedback, appointments, medicalRecords: [], familyMembers: [] })
    setLoading(false)
  }, [])

  useEffect(() => {
    load()

    if (!supabase) {
      const onSync = () => load()
      window.addEventListener('storage', onSync)
      window.addEventListener('carebloom-enterprise-sync-v4', onSync)
      let ch: BroadcastChannel | null = null
      try {
        ch = new BroadcastChannel(DEMO_CHANNEL)
        ch.onmessage = onSync
      } catch {
        /* ignore */
      }
      return () => {
        window.removeEventListener('storage', onSync)
        window.removeEventListener('carebloom-enterprise-sync-v4', onSync)
        ch?.close()
      }
    }

    const triggerReload = () => {
      clearTimeout(timer.current)
      timer.current = setTimeout(load, 120)
    }

    const channel = supabase
      .channel(`carebloom-realtime-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'queue' }, triggerReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'queue_clinical' }, triggerReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'departments' }, triggerReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'doctors' }, triggerReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hospital_settings' }, triggerReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, triggerReload)
      .subscribe((s) => {
        if (s === 'SUBSCRIBED') {
          setConnection('live')
          load()
        } else if (s === 'CLOSED' || s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') {
          setConnection('offline')
        }
      })

    const poll = setInterval(load, 30000)
    return () => {
      clearTimeout(timer.current)
      clearInterval(poll)
      supabase?.removeChannel(channel)
    }
  }, [load])

  return {
    hospital: store.hospital,
    departments: store.departments,
    doctors: store.doctors,
    rows: store.queue,
    feedback: store.feedback,
    appointments: store.appointments,
    loading,
    error,
    connection,
    reload: load,
  }
}

export async function createCheckIn(input: {
  departmentId: string
  doctorId?: string | null
  visitMode: VisitMode
  visitReason?: string
  bookingRef?: string | null
  patientLabel?: string | null
  age_group: AgeGroup
  priority: Priority
  consultChannel?: ConsultChannel
  transferredFrom?: string | null
  skipTriage?: boolean
}): Promise<{ ticket?: Ticket; error?: string }> {
  const channel = input.consultChannel ?? 'hospital'

  if (!supabase) {
    const s = readStore()
    const nextId = s.queue.length ? Math.max(...s.queue.map((r) => r.id)) + 1 : 201
    const dept = s.departments.find((d) => d.id === input.departmentId)
    const needsTriage = !input.skipTriage && !['imaging', 'lab', 'pharmacy'].includes(input.departmentId)
    let demoUserId: string | null = null
    try {
      if (localStorage.getItem('carebloom.demoAuth.v1')) demoUserId = 'demo-user'
    } catch {
      /* ignore */
    }
    const ticket: Ticket = {
      id: nextId,
      userId: demoUserId,
      departmentId: input.departmentId,
      doctorId: input.doctorId ?? null,
      visitMode: input.visitMode,
      visitReason: input.visitReason?.trim() || 'Outpatient Consultation',
      bookingRef: input.bookingRef?.trim() || null,
      patientLabel: input.patientLabel?.trim() || null,
      consultChannel: channel,
      videoRoomUrl: channel === 'video' ? `https://meet.jit.si/CareBloom-OPD-${nextId}-demo` : null,
      age_group: input.age_group,
      priority: input.priority,
      room: null,
      floor: dept?.floor ?? null,
      status: needsTriage ? 'triage' : 'waiting',
      vitals: null,
      assistanceAlert: null,
      transferredFrom: input.transferredFrom ?? null,
      created_at: new Date().toISOString(),
      called_at: null,
      completed_at: null,
    }
    writeStore({ ...s, queue: [...s.queue, ticket] })
    return { ticket }
  }

  const { data, error } = await supabase.rpc('check_in_patient', {
    p_department_id: input.departmentId,
    p_doctor_id: input.doctorId ?? null,
    p_visit_mode: input.visitMode,
    p_visit_reason: input.visitReason?.trim() || 'New Consultation',
    p_booking_ref: input.bookingRef?.trim() || null,
    p_patient_label: input.patientLabel?.trim() || null,
    p_age_group: input.age_group,
    p_priority: input.priority,
    p_consult_channel: channel,
    p_skip_triage: Boolean(input.skipTriage),
    p_transferred_from: input.transferredFrom ?? null,
  })

  if (error || !data) return { error: error?.message ?? 'Check-in failed' }
  const r = (Array.isArray(data) ? data[0] : data) as Record<string, unknown>
  return {
    ticket: {
      id: Number(r.id),
      userId: (r.user_id as string | null) ?? null,
      departmentId: String(r.department_id),
      doctorId: (r.doctor_id as string | null) ?? null,
      visitMode: (r.visit_mode as VisitMode) ?? input.visitMode,
      visitReason: input.visitReason?.trim() || 'New Consultation',
      bookingRef: input.bookingRef?.trim() || null,
      patientLabel: input.patientLabel?.trim() || null,
      consultChannel: channel,
      videoRoomUrl: null,
      age_group: (r.age_group as AgeGroup) ?? input.age_group,
      priority: (r.priority as Priority) ?? input.priority,
      room: (r.room as string | null) ?? null,
      floor: (r.floor as string | null) ?? null,
      status: (r.status as Status) ?? 'triage',
      vitals: null,
      assistanceAlert: null,
      transferredFrom: (r.transferred_from as string | null) ?? null,
      created_at: String(r.created_at),
      called_at: null,
      completed_at: null,
    },
  }
}

export async function bookAppointmentSlot(input: {
  departmentId: string
  doctorId: string | null
  slotDate: string
  slotTime: string
  consultChannel: ConsultChannel
}): Promise<{ bookingCode?: string; error?: string }> {
  const code = `CB-${Math.floor(1000 + Math.random() * 9000)}`

  if (!supabase) {
    const s = readStore()
    const conflict = s.appointments.some(
      (a) => a.doctorId === input.doctorId && a.slotDate === input.slotDate && a.slotTime === input.slotTime && a.status !== 'cancelled',
    )
    if (conflict) return { error: 'That time slot is already booked. Please choose another slot.' }
    const next: AppointmentRecord = {
      id: Date.now(),
      bookingCode: code,
      departmentId: input.departmentId,
      doctorId: input.doctorId,
      slotDate: input.slotDate,
      slotTime: input.slotTime,
      consultChannel: input.consultChannel,
      status: 'booked',
    }
    writeStore({ ...s, appointments: [...s.appointments, next] })
    return { bookingCode: code }
  }

  const { data: sessionData } = await supabase.auth.getSession()
  const { error } = await supabase.from('appointments').insert({
    booking_code: code,
    user_id: sessionData.session?.user?.id ?? null,
    department_id: input.departmentId,
    doctor_id: input.doctorId,
    slot_date: input.slotDate,
    slot_time: input.slotTime,
    consult_channel: input.consultChannel,
  })
  if (error) {
    if (error.message.toLowerCase().includes('unique')) {
      return { error: 'That doctor slot was just booked. Please select another time.' }
    }
    return { error: error.message }
  }
  return { bookingCode: code }
}

export async function callNextPatient(input: {
  departmentId: string | 'all'
  doctorId?: string | null
  room?: string
}): Promise<{ ticket?: Ticket | null; error?: string }> {
  const deptFilter = input.departmentId === 'all' ? null : input.departmentId
  if (!supabase) {
    const s = readStore()
    const waitingPool = s.queue.filter(
      (t) =>
        (t.status === 'waiting' || t.status === 'triage') &&
        (!deptFilter || t.departmentId === deptFilter) &&
        (!input.doctorId || !t.doctorId || t.doctorId === input.doctorId),
    )
    const clearedFirst = waitingPool.filter((t) => t.status === 'waiting')
    const ordered = sortWaitingQueue(clearedFirst.length ? clearedFirst : waitingPool)
    if (!ordered.length) return { ticket: null }
    const target = ordered[0]
    const dept = s.departments.find((d) => d.id === target.departmentId)
    const assignedDoc =
      input.doctorId ?? target.doctorId ?? s.doctors.find((d) => d.departmentId === target.departmentId)?.id ?? null
    const doc = s.doctors.find((d) => d.id === assignedDoc)
    const updated: Ticket = {
      ...target,
      status: 'in_service',
      called_at: new Date().toISOString(),
      doctorId: assignedDoc,
      room: input.room?.trim() || doc?.room || dept?.defaultRoom || 'OPD 201',
      floor: doc?.floor ?? dept?.floor ?? target.floor,
    }
    writeStore({ ...s, queue: s.queue.map((r) => (r.id === target.id ? updated : r)) })
    return { ticket: updated }
  }

  const { data, error } = await supabase.rpc('call_next', {
    p_department: deptFilter,
    p_doctor_id: input.doctorId ?? null,
    p_room: input.room?.trim() || 'Cardio OPD 201',
  })
  if (error) return { error: error.message }
  const r = (Array.isArray(data) ? data[0] : data) as Record<string, unknown> | null
  if (!r) return { ticket: null }
  return {
    ticket: {
      id: Number(r.id),
      userId: (r.user_id as string | null) ?? null,
      departmentId: String(r.department_id),
      doctorId: (r.doctor_id as string | null) ?? null,
      visitMode: (r.visit_mode as VisitMode) ?? 'walk_in',
      visitReason: 'Outpatient Visit',
      bookingRef: null,
      patientLabel: null,
      consultChannel: 'hospital',
      videoRoomUrl: null,
      age_group: (r.age_group as AgeGroup) ?? 'adult',
      priority: (r.priority as Priority) ?? 'standard',
      room: (r.room as string | null) ?? null,
      floor: (r.floor as string | null) ?? null,
      status: (r.status as Status) ?? 'in_service',
      vitals: null,
      assistanceAlert: null,
      transferredFrom: (r.transferred_from as string | null) ?? null,
      created_at: String(r.created_at),
      called_at: (r.called_at as string | null) ?? null,
      completed_at: (r.completed_at as string | null) ?? null,
    },
  }
}

export async function updateTicketStatus(
  id: number,
  status: Status,
  extra?: Partial<Pick<Ticket, 'room' | 'priority' | 'doctorId' | 'assistanceAlert'>>,
  auditMeta?: { actor?: string; reason?: string },
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    const now = new Date().toISOString()
    const next = s.queue.map((r) => {
      if (r.id !== id) return r
      return {
        ...r,
        status,
        ...extra,
        called_at: status === 'in_service' ? r.called_at ?? now : r.called_at,
        completed_at: status === 'completed' ? now : r.completed_at,
      }
    })
    writeStore({ ...s, queue: next })
    appendAuditLog({
      ticketId: id,
      action: extra?.priority ? `PRIORITY_${extra.priority.toUpperCase()}` : `STATUS_${status.toUpperCase()}`,
      actor: auditMeta?.actor ?? 'Staff Operator',
      reason: auditMeta?.reason ?? `Status updated to ${status}`,
    })
    return { ok: true }
  }

  const patch: Record<string, unknown> = { status }
  if (extra?.room !== undefined) patch.room = extra.room
  if (extra?.priority !== undefined) patch.priority = extra.priority
  if (extra?.doctorId !== undefined) patch.doctor_id = extra.doctorId
  if (extra?.assistanceAlert !== undefined) patch.assistance_alert = extra.assistanceAlert
  if (status === 'completed') patch.completed_at = new Date().toISOString()
  if (status === 'in_service') patch.called_at = new Date().toISOString()

  const { data, error } = await supabase.from('queue').update(patch).eq('id', id).select('id')
  if (error || !data?.length) return { ok: false, error: error?.message ?? 'Update refused' }
  appendAuditLog({
    ticketId: id,
    action: extra?.priority ? `PRIORITY_${extra.priority.toUpperCase()}` : `STATUS_${status.toUpperCase()}`,
    actor: auditMeta?.actor ?? 'Hospital Staff',
    reason: auditMeta?.reason ?? `Status transitioned to ${status}`,
  })
  return { ok: true }
}

export async function saveVitalsAndClearTriage(
  id: number,
  vitals: VitalsRecord,
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    const priorityOverride: Priority | undefined = vitals.acuity === 'red' ? 'urgent' : undefined
    writeStore({
      ...s,
      queue: s.queue.map((r) =>
        r.id === id
          ? { ...r, vitals, status: 'waiting', priority: priorityOverride ?? r.priority }
          : r,
      ),
    })
    return { ok: true }
  }

  const { error: clinErr } = await supabase
    .from('queue_clinical')
    .upsert({ ticket_id: id, vitals, updated_at: new Date().toISOString() })
  if (clinErr) return { ok: false, error: clinErr.message }

  const patch: Record<string, unknown> = { status: 'waiting' }
  if (vitals.acuity === 'red') patch.priority = 'urgent'
  const { error: qErr } = await supabase.from('queue').update(patch).eq('id', id)
  if (qErr) return { ok: false, error: qErr.message }
  return { ok: true }
}

export async function requestAssistance(
  id: number,
  type: AssistanceType | null,
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    writeStore({
      ...s,
      queue: s.queue.map((r) => (r.id === id ? { ...r, assistanceAlert: type } : r)),
    })
    return { ok: true }
  }
  const { data, error } = await supabase.rpc('request_assistance', {
    p_ticket_id: id,
    p_type: type,
  })
  if (error || data === false) {
    return { ok: false, error: error?.message ?? 'Assistance request could not be sent.' }
  }
  return { ok: true }
}

export async function transferTicket(
  ticket: Ticket,
  targetDepartmentId: string,
): Promise<{ newTicket?: Ticket; error?: string }> {
  const res = await updateTicketStatus(ticket.id, 'completed')
  if (!res.ok) return { error: res.error }
  return createCheckIn({
    departmentId: targetDepartmentId,
    visitMode: ticket.visitMode,
    visitReason: `Referred from ${ticket.departmentId.toUpperCase()}`,
    bookingRef: ticket.bookingRef,
    patientLabel: ticket.patientLabel,
    age_group: ticket.age_group,
    priority: ticket.priority === 'urgent' ? 'urgent' : ticket.priority === 'senior' ? 'senior' : 'standard',
    consultChannel: ticket.consultChannel,
    transferredFrom: ticket.departmentId,
    skipTriage: true,
  })
}

export async function submitFeedback(
  ticketId: number,
  rating: number,
  tag: string,
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    const filtered = s.feedback.filter((f) => f.ticketId !== ticketId)
    writeStore({
      ...s,
      feedback: [...filtered, { ticketId, rating, tag, createdAt: new Date().toISOString() }],
    })
    return { ok: true }
  }
  const { data: sessionData } = await supabase.auth.getSession()
  const { error } = await supabase.from('feedback').upsert({
    ticket_id: ticketId,
    user_id: sessionData.session?.user?.id ?? null,
    rating,
    tag,
  })
  return error ? { ok: false, error: error.message } : { ok: true }
}

export async function saveHospitalConfig(config: HospitalConfig): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    writeStore({ ...s, hospital: config })
    return { ok: true }
  }
  const { error } = await supabase.from('hospital_settings').upsert({
    id: 'default',
    name: config.name,
    branch: config.branch,
    helpline: config.helpline,
    ticker_message: config.tickerMessage,
    sla_warning_minutes: config.slaWarningMinutes,
    updated_at: new Date().toISOString(),
  })
  return error ? { ok: false, error: error.message } : { ok: true }
}

export async function saveDoctorStatus(doctorId: string, status: Doctor['status']): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    writeStore({
      ...s,
      doctors: s.doctors.map((d) => (d.id === doctorId ? { ...d, status } : d)),
    })
    return { ok: true }
  }
  const { error } = await supabase.from('doctors').update({ status }).eq('id', doctorId)
  return error ? { ok: false, error: error.message } : { ok: true }
}

export async function addDepartment(dept: Department): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    writeStore({ ...s, departments: [...s.departments, dept] })
    return { ok: true }
  }
  const { error } = await supabase.from('departments').insert({
    id: dept.id,
    name: dept.name,
    name_hi: dept.nameHi,
    prefix: dept.prefix,
    floor: dept.floor,
    default_room: dept.defaultRoom,
    default_minutes: dept.defaultMinutes,
    sla_minutes: dept.slaMinutes,
    prep_tip: dept.prepTip,
    prep_tip_hi: dept.prepTipHi,
    active: dept.active,
    color: dept.color,
  })
  return error ? { ok: false, error: error.message } : { ok: true }
}

export async function toggleDepartmentActive(deptId: string, currentActive: boolean): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    writeStore({
      ...s,
      departments: s.departments.map((d) => (d.id === deptId ? { ...d, active: !d.active } : d)),
    })
    return { ok: true }
  }
  const { error } = await supabase.from('departments').update({ active: !currentActive }).eq('id', deptId)
  return error ? { ok: false, error: error.message } : { ok: true }
}

export async function addDoctor(doc: Doctor): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    writeStore({ ...s, doctors: [...s.doctors, doc] })
    return { ok: true }
  }
  const { error } = await supabase.from('doctors').insert({
    id: doc.id,
    name: doc.name,
    qualification: doc.qualification,
    department_id: doc.departmentId,
    room: doc.room,
    floor: doc.floor,
    status: doc.status,
  })
  return error ? { ok: false, error: error.message } : { ok: true }
}

export async function syncUserProfile(profile: VisitorProfile) {
  if (!supabase) return
  const { data } = await supabase.auth.getSession()
  const uid = data.session?.user?.id
  if (!uid) return
  await supabase.from('profiles').upsert({
    id: uid,
    full_name: profile.name,
    age: profile.age,
    gender: profile.gender,
    phone: profile.phone || null,
    preferred_campus: profile.campus,
  })
}

export async function seedWalkInBurst() {
  const samples = [
    { departmentId: 'cardiac', visitMode: 'walk_in' as const, visitReason: 'BP & ECG Check', age_group: 'senior' as const, priority: 'senior' as const, patientLabel: 'V.S.' },
    { departmentId: 'gynae', visitMode: 'walk_in' as const, visitReason: 'Routine Checkup', age_group: 'adult' as const, priority: 'standard' as const, patientLabel: 'R.A.' },
    { departmentId: 'imaging', visitMode: 'appointment' as const, visitReason: 'Chest X-Ray', bookingRef: 'NH-5501', age_group: 'adult' as const, priority: 'appointment' as const, patientLabel: 'M.K.' },
    { departmentId: 'lab', visitMode: 'walk_in' as const, visitReason: 'CBC & Thyroid', age_group: 'youth' as const, priority: 'standard' as const, patientLabel: 'S.T.' },
  ]
  for (const item of samples) {
    await createCheckIn(item)
  }
}

export function resetEnterpriseDemo() {
  writeStore(createRealisticSeed())
}

export function useTick(ms = 15000) {
  const [, set] = useState(0)
  useEffect(() => {
    const i = setInterval(() => set((n) => n + 1), ms)
    return () => clearInterval(i)
  }, [ms])
}

export const getSavedTicket = (): number | null => {
  try {
    const v = localStorage.getItem(MY_TICKET_KEY)
    return v ? Number(v) : null
  } catch {
    return null
  }
}

export const saveTicket = (id: number) => {
  try {
    localStorage.setItem(MY_TICKET_KEY, String(id))
  } catch {
    /* ignore */
  }
}

export const clearSavedTicket = () => {
  try {
    localStorage.removeItem(MY_TICKET_KEY)
  } catch {
    /* ignore */
  }
}

export const getSavedLang = (): 'en' | 'hi' => {
  try {
    return localStorage.getItem(LANG_KEY) === 'hi' ? 'hi' : 'en'
  } catch {
    return 'en'
  }
}

export const saveLang = (lang: 'en' | 'hi') => {
  try {
    localStorage.setItem(LANG_KEY, lang)
  } catch {
    /* ignore */
  }
}

export const getVisitorProfile = (): VisitorProfile | null => {
  try {
    const raw = localStorage.getItem(VISITOR_PROFILE_KEY)
    return raw ? (JSON.parse(raw) as VisitorProfile) : null
  } catch {
    return null
  }
}

export const saveVisitorProfile = (profile: VisitorProfile) => {
  try {
    localStorage.setItem(VISITOR_PROFILE_KEY, JSON.stringify(profile))
  } catch {
    /* ignore */
  }
  syncUserProfile(profile)
}

export function usePatientEhr(userId: string | null) {
  const [uhid, setUhid] = useState<string>('CB-DEMO01')
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([])
  const [historicalVisits, setHistoricalVisits] = useState<Ticket[]>([])
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [loadingEhr, setLoadingEhr] = useState(true)

  const loadEhr = useCallback(async () => {
    if (!supabase) {
      const s = readStore()
      setUhid('CB-DEMO01')
      setFamilyMembers(s.familyMembers ?? [])
      setHistoricalVisits([...s.queue].reverse())
      setRecords([...(s.medicalRecords ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
      setLoadingEhr(false)
      return
    }

    if (!userId) {
      setHistoricalVisits([])
      setRecords([])
      setLoadingEhr(false)
      return
    }

    const [profRes, qRes, clinRes, recRes] = await Promise.all([
      supabase.from('profiles').select('uhid,family_members').eq('id', userId).maybeSingle(),
      supabase
        .from('queue')
        .select('id,user_id,department_id,doctor_id,visit_mode,age_group,priority,room,floor,status,assistance_alert,transferred_from,created_at,called_at,completed_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('queue_clinical')
        .select('ticket_id,user_id,patient_label,visit_reason,booking_ref,consult_channel,video_room_url,vitals')
        .eq('user_id', userId),
      supabase
        .from('medical_records')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50),
    ])

    if (profRes.data) {
      setUhid(String(profRes.data.uhid ?? `CB-${userId.slice(0, 6).toUpperCase()}`))
      setFamilyMembers((profRes.data.family_members as FamilyMember[]) ?? [])
    } else {
      setUhid(`CB-${userId.slice(0, 6).toUpperCase()}`)
    }

    const clinMap = new Map<number, Record<string, unknown>>()
    for (const c of clinRes.data ?? []) {
      clinMap.set(Number(c.ticket_id), c as Record<string, unknown>)
    }

    const visits: Ticket[] = (qRes.data ?? []).map((r: Record<string, unknown>) => {
      const id = Number(r.id)
      const c = clinMap.get(id)
      return {
        id,
        userId: (r.user_id as string | null) ?? null,
        departmentId: String(r.department_id ?? 'cardiac'),
        doctorId: (r.doctor_id as string | null) ?? null,
        visitMode: (r.visit_mode as VisitMode) ?? 'walk_in',
        visitReason: String(c?.visit_reason ?? 'Outpatient Consultation'),
        bookingRef: (c?.booking_ref as string | null) ?? null,
        patientLabel: (c?.patient_label as string | null) ?? null,
        consultChannel: (c?.consult_channel as ConsultChannel) ?? 'hospital',
        videoRoomUrl: (c?.video_room_url as string | null) ?? null,
        age_group: (r.age_group as AgeGroup) ?? 'adult',
        priority: (r.priority as Priority) ?? 'standard',
        room: (r.room as string | null) ?? null,
        floor: (r.floor as string | null) ?? null,
        status: (r.status as Status) ?? 'waiting',
        vitals: (c?.vitals as VitalsRecord | null) ?? null,
        assistanceAlert: (r.assistance_alert as AssistanceType | null) ?? null,
        transferredFrom: (r.transferred_from as string | null) ?? null,
        created_at: String(r.created_at),
        called_at: (r.called_at as string | null) ?? null,
        completed_at: (r.completed_at as string | null) ?? null,
      }
    })

    const mappedRecords: MedicalRecord[] = (recRes.data ?? []).map((m: Record<string, unknown>) => ({
      id: Number(m.id),
      ticketId: m.ticket_id ? Number(m.ticket_id) : null,
      userId: (m.user_id as string | null) ?? null,
      uhid: (m.uhid as string | null) ?? null,
      departmentId: String(m.department_id ?? 'cardiac'),
      doctorName: String(m.doctor_name ?? 'CareBloom Specialist'),
      diagnosis: String(m.diagnosis ?? ''),
      clinicalNotes: String(m.clinical_notes ?? ''),
      prescriptions: (m.prescriptions as PrescriptionItem[]) ?? [],
      labResults: (m.lab_results as LabResultItem[]) ?? [],
      followUpDays: m.follow_up_days ? Number(m.follow_up_days) : null,
      createdAt: String(m.created_at),
    }))

    setHistoricalVisits(visits)
    setRecords(mappedRecords)
    setLoadingEhr(false)
  }, [userId])

  useEffect(() => {
    loadEhr()
    if (!supabase) {
      window.addEventListener('carebloom-enterprise-sync-v4', loadEhr)
      return () => window.removeEventListener('carebloom-enterprise-sync-v4', loadEhr)
    }
    const ch = supabase
      .channel(`ehr-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'medical_records' }, () => loadEhr())
      .subscribe()
    return () => {
      supabase?.removeChannel(ch)
    }
  }, [loadEhr])

  return { uhid, familyMembers, historicalVisits, records, loadingEhr, reloadEhr: loadEhr }
}

export async function createMedicalRecord(input: {
  ticketId: number | null
  userId?: string | null
  departmentId: string
  doctorName: string
  diagnosis: string
  clinicalNotes: string
  prescriptions: PrescriptionItem[]
  labResults: LabResultItem[]
  followUpDays: number | null
}): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    const next: MedicalRecord = {
      id: Date.now(),
      ticketId: input.ticketId,
      userId: input.userId ?? null,
      uhid: 'CB-DEMO01',
      departmentId: input.departmentId,
      doctorName: input.doctorName,
      diagnosis: input.diagnosis,
      clinicalNotes: input.clinicalNotes,
      prescriptions: input.prescriptions,
      labResults: input.labResults,
      followUpDays: input.followUpDays,
      createdAt: new Date().toISOString(),
    }
    writeStore({ ...s, medicalRecords: [next, ...(s.medicalRecords ?? [])] })
    return { ok: true }
  }

  const { error } = await supabase.from('medical_records').insert({
    ticket_id: input.ticketId,
    user_id: input.userId ?? null,
    department_id: input.departmentId,
    doctor_name: input.doctorName,
    diagnosis: input.diagnosis,
    clinical_notes: input.clinicalNotes,
    prescriptions: input.prescriptions,
    lab_results: input.labResults,
    follow_up_days: input.followUpDays,
  })
  return error ? { ok: false, error: error.message } : { ok: true }
}

export async function saveFamilyMembers(
  userId: string | null,
  members: FamilyMember[],
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const s = readStore()
    writeStore({ ...s, familyMembers: members.slice(0, 6) })
    return { ok: true }
  }
  if (!userId) return { ok: false, error: 'Sign in required' }
  const { error } = await supabase
    .from('profiles')
    .update({ family_members: members.slice(0, 6) })
    .eq('id', userId)
  return error ? { ok: false, error: error.message } : { ok: true }
}

export async function seedSampleMedicalRecord(userId: string | null): Promise<{ ok: boolean; error?: string }> {
  return createMedicalRecord({
    ticketId: null,
    userId,
    departmentId: 'cardiac',
    doctorName: 'Dr. Devi Prasad Rao',
    diagnosis: 'Preventive Cardiac & Metabolic Screening',
    clinicalNotes: 'Continue morning walks 30 mins daily. Repeat lipid panel after 30 days.',
    prescriptions: [
      { name: 'Atorvastatin 10mg', dosage: '0-0-1 (After Dinner)', days: '30 days' },
      { name: 'Vitamin D3 60,000 IU', dosage: 'Once weekly', days: '8 weeks' },
    ],
    labResults: [
      { test: 'LDL Cholesterol', value: '138 mg/dL', range: '< 100 mg/dL', status: 'high' },
      { test: 'HbA1c', value: '6.2%', range: '4.0–5.6%', status: 'high' },
      { test: 'Hemoglobin', value: '14.1 g/dL', range: '13.0–17.0 g/dL', status: 'normal' },
    ],
    followUpDays: 30,
  })
}

export const clearVisitorProfile = () => {
  try {
    localStorage.removeItem(VISITOR_PROFILE_KEY)
  } catch {
    /* ignore */
  }
}

export function getAuditLogs(): QueueAuditLog[] {
  try {
    const raw = localStorage.getItem(AUDIT_LOG_KEY)
    return raw ? (JSON.parse(raw) as QueueAuditLog[]) : []
  } catch {
    return []
  }
}

export function appendAuditLog(entry: Omit<QueueAuditLog, 'id' | 'timestamp'>) {
  try {
    if (typeof localStorage === 'undefined') return
    const prev = getAuditLogs()
    const next: QueueAuditLog = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
    }
    localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify([next, ...prev].slice(0, 60)))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('carebloom-enterprise-sync-v4'))
    }
  } catch {
    /* ignore */
  }
}

export function getCaregiverShares(): CaregiverShareLink[] {
  try {
    const raw = localStorage.getItem(CAREGIVER_KEY)
    return raw ? (JSON.parse(raw) as CaregiverShareLink[]) : []
  } catch {
    return []
  }
}

export function createCaregiverShare(ticketId: number, caregiverName: string, hoursValid = 6): CaregiverShareLink {
  const token = Math.random().toString(36).slice(2, 10).toUpperCase()
  const expiresAt = new Date(Date.now() + hoursValid * 3600 * 1000).toISOString()
  const link: CaregiverShareLink = {
    ticketId,
    token,
    caregiverName: caregiverName.trim() || 'Authorized Caregiver',
    expiresAt,
    revoked: false,
  }
  const existing = getCaregiverShares().filter((l) => l.ticketId !== ticketId)
  try {
    localStorage.setItem(CAREGIVER_KEY, JSON.stringify([link, ...existing]))
  } catch {
    /* ignore */
  }
  appendAuditLog({
    ticketId,
    action: 'CAREGIVER_CONSENT_GRANTED',
    actor: 'Patient',
    reason: `Shared non-PII status with ${link.caregiverName} for ${hoursValid}h`,
  })
  return link
}

export function revokeCaregiverShare(ticketId: number) {
  const next = getCaregiverShares().map((l) => (l.ticketId === ticketId ? { ...l, revoked: true } : l))
  try {
    localStorage.setItem(CAREGIVER_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  appendAuditLog({
    ticketId,
    action: 'CAREGIVER_CONSENT_REVOKED',
    actor: 'Patient',
    reason: 'Patient revoked external caregiver link',
  })
}

export function isCaregiverShareActive(ticketId: number, token: string | null, expParam: string | null): boolean {
  if (!token) return false
  const local = getCaregiverShares().find((l) => l.ticketId === ticketId && l.token === token)
  if (local) {
    return !local.revoked && new Date(local.expiresAt).getTime() > Date.now()
  }
  if (expParam && Number(expParam) > Date.now()) return true
  return false
}

export function seedRichHackathonDemo(): { ok: boolean; count: number } {
  if (supabase) return { ok: false, count: 0 }
  const base = createRealisticSeed()
  const now = Date.now()
  const minsAgo = (m: number) => new Date(now - m * 60000).toISOString()
  const depts = ['cardiac', 'neuro', 'oncology', 'ortho', 'gynae', 'imaging', 'lab', 'pharmacy']
  const ages: AgeGroup[] = ['youth', 'adult', 'senior']
  const reasons = ['Chest Check', 'Migraine Follow-up', 'Knee Pain', 'Lab Blood Panel', 'Prescription Pickup', 'Report Review']
  const extraTickets: Ticket[] = Array.from({ length: 25 }, (_, idx) => {
    const id = 301 + idx
    const deptId = depts[idx % depts.length]
    const doc = DEFAULT_DOCTORS.find((d) => d.departmentId === deptId)
    const isCompleted = idx < 10
    const isInService = idx === 10 || idx === 11
    const isHold = idx === 12
    const isTriage = idx >= 13 && idx <= 16
    const createdMins = 95 - idx * 3
    return {
      id,
      departmentId: deptId,
      doctorId: doc?.id ?? null,
      visitMode: idx % 2 === 0 ? 'appointment' : 'walk_in',
      visitReason: reasons[idx % reasons.length],
      bookingRef: idx % 2 === 0 ? `NH-${4200 + idx}` : null,
      patientLabel: `P.${String.fromCharCode(65 + (idx % 20))}.`,
      consultChannel: idx === 15 ? 'video' : 'hospital',
      videoRoomUrl: idx === 15 ? `https://meet.jit.si/carebloom-opd-${id}` : null,
      age_group: ages[idx % ages.length],
      priority: idx === 17 ? 'urgent' : ages[idx % ages.length] === 'senior' ? 'senior' : idx % 2 === 0 ? 'appointment' : 'standard',
      room: isCompleted || isInService ? doc?.room ?? null : null,
      floor: doc?.floor ?? 'Main Atrium',
      status: isCompleted ? 'completed' : isInService ? 'in_service' : isHold ? 'hold' : isTriage ? 'triage' : 'waiting',
      vitals: isTriage ? null : { bp: '124/80', pulse: '76', spo2: '98%', temp: '98.4°F', acuity: idx === 17 ? 'red' : 'green', recordedAt: minsAgo(Math.max(2, createdMins - 4)) },
      assistanceAlert: idx === 18 ? 'wheelchair' : null,
      transferredFrom: deptId === 'lab' ? 'cardiac' : null,
      created_at: minsAgo(createdMins),
      called_at: isCompleted || isInService ? minsAgo(Math.max(1, createdMins - 10)) : null,
      completed_at: isCompleted ? minsAgo(Math.max(0, createdMins - 18)) : null,
    }
  })

  const fullQueue = [...base.queue, ...extraTickets]
  writeStore({ ...base, queue: fullQueue })
  appendAuditLog({
    ticketId: 317,
    action: 'DEMO_SCENARIO_LOADED',
    actor: 'Hackathon Sandbox',
    reason: 'Loaded 30 synthetic patients across 8 Centers of Excellence',
  })
  return { ok: true, count: fullQueue.length }
}
