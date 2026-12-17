import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'
import {
  DEFAULT_DEPARTMENTS,
  DEFAULT_DOCTORS,
  DEFAULT_HOSPITAL,
  type AgeGroup,
  type AssistanceType,
  type Connection,
  type Department,
  type Doctor,
  type Feedback,
  type HospitalConfig,
  type Priority,
  type Status,
  type Ticket,
  type VisitMode,
  type VisitorProfile,
  type VitalsRecord,
} from './types'

const STORE_KEY = 'carebloom.narayana.enterprise.v3'
const DEMO_CHANNEL = 'carebloom-enterprise-sync-v3'
const MY_TICKET_KEY = 'carebloom.ticketId'
const LANG_KEY = 'carebloom.lang'
const VISITOR_PROFILE_KEY = 'carebloom.visitorProfile.v1'

interface EnterpriseStore {
  hospital: HospitalConfig
  departments: Department[]
  doctors: Doctor[]
  queue: Ticket[]
  feedback: Feedback[]
}

function createRealisticSeed(): EnterpriseStore {
  const now = Date.now()
  const min = (m: number) => new Date(now - m * 60000).toISOString()

  const queue: Ticket[] = [
    {
      id: 201,
      departmentId: 'cardiac',
      doctorId: 'doc-1',
      visitMode: 'appointment',
      visitReason: 'Post-Op Follow-up',
      bookingRef: 'NH-3910',
      patientLabel: 'S.R.',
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
      departmentId: 'imaging',
      doctorId: 'doc-7',
      visitMode: 'appointment',
      visitReason: '2D Echo & X-Ray',
      bookingRef: 'NH-3945',
      patientLabel: 'S.R.',
      age_group: 'senior',
      priority: 'senior',
      room: 'Imaging Bay 2',
      floor: 'Diagnostics · Ground',
      status: 'completed',
      vitals: null,
      assistanceAlert: null,
      transferredFrom: 'cardiac',
      created_at: min(70),
      called_at: min(58),
      completed_at: min(46),
    },
    {
      id: 204,
      departmentId: 'cardiac',
      doctorId: 'doc-2',
      visitMode: 'appointment',
      visitReason: 'Chest Discomfort Eval',
      bookingRef: 'NH-4012',
      patientLabel: 'R.M.',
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
      id: 205,
      departmentId: 'neuro',
      doctorId: 'doc-3',
      visitMode: 'appointment',
      visitReason: 'Migraine & MRI Review',
      bookingRef: 'NH-4019',
      patientLabel: 'P.G.',
      age_group: 'adult',
      priority: 'appointment',
      room: 'Neuro 304',
      floor: 'Tower B · 3rd Floor',
      status: 'in_service',
      vitals: { bp: '122/78', pulse: '72', spo2: '99%', temp: '98.2°F', acuity: 'green', recordedAt: min(14) },
      assistanceAlert: null,
      transferredFrom: null,
      created_at: min(25),
      called_at: min(3),
      completed_at: null,
    },
    {
      id: 206,
      departmentId: 'cardiac',
      doctorId: 'doc-1',
      visitMode: 'walk_in',
      visitReason: 'Annual Heart Check',
      bookingRef: null,
      patientLabel: 'H.B.',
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
      id: 207,
      departmentId: 'ortho',
      doctorId: 'doc-5',
      visitMode: 'walk_in',
      visitReason: 'Knee Pain',
      bookingRef: null,
      patientLabel: 'D.S.',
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
    {
      id: 208,
      departmentId: 'gynae',
      doctorId: 'doc-6',
      visitMode: 'walk_in',
      visitReason: 'Follow-up Check',
      bookingRef: null,
      patientLabel: 'Z.K.',
      age_group: 'adult',
      priority: 'standard',
      room: null,
      floor: 'Atrium · 1st Floor',
      status: 'waiting',
      vitals: { bp: '116/74', pulse: '78', spo2: '99%', temp: '98.4°F', acuity: 'green', recordedAt: min(6) },
      assistanceAlert: null,
      transferredFrom: null,
      created_at: min(11),
      called_at: null,
      completed_at: null,
    },
    {
      id: 209,
      departmentId: 'lab',
      doctorId: 'doc-8',
      visitMode: 'walk_in',
      visitReason: 'Lipid & HbA1c Panel',
      bookingRef: null,
      patientLabel: 'N.T.',
      age_group: 'youth',
      priority: 'standard',
      room: null,
      floor: 'Diagnostics · Ground',
      status: 'waiting',
      vitals: null,
      assistanceAlert: null,
      transferredFrom: 'cardiac',
      created_at: min(8),
      called_at: null,
      completed_at: null,
    },
    {
      id: 210,
      departmentId: 'pharmacy',
      doctorId: 'doc-9',
      visitMode: 'walk_in',
      visitReason: 'Prescription Pickup',
      bookingRef: null,
      patientLabel: 'A.K.',
      age_group: 'adult',
      priority: 'standard',
      room: null,
      floor: 'Main Atrium',
      status: 'waiting',
      vitals: null,
      assistanceAlert: null,
      transferredFrom: 'gynae',
      created_at: min(4),
      called_at: null,
      completed_at: null,
    },
  ]

  const feedback: Feedback[] = [
    { ticketId: 201, rating: 5, tag: 'Priority Senior Care', createdAt: min(72) },
    { ticketId: 202, rating: 5, tag: 'Kids Loved Activities', createdAt: min(61) },
    { ticketId: 203, rating: 5, tag: 'Smooth Lab Transfer', createdAt: min(44) },
  ]

  return {
    hospital: DEFAULT_HOSPITAL,
    departments: DEFAULT_DEPARTMENTS,
    doctors: DEFAULT_DOCTORS,
    queue,
    feedback,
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
  window.dispatchEvent(new CustomEvent('carebloom-enterprise-sync-v2'))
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

export function avgServiceMinutes(rows: Ticket[], deptId: string, departments: Department[]): number {
  const completed = rows
    .filter((t) => t.departmentId === deptId && t.status === 'completed' && t.called_at && t.completed_at)
    .slice(-20)
    .map((t) => Math.max(1, minutesBetween(t.called_at!, t.completed_at!)))

  if (completed.length >= 2) {
    return Math.round(completed.reduce((a, b) => a + b, 0) / completed.length)
  }
  return departments.find((d) => d.id === deptId)?.defaultMinutes ?? 8
}

export function estimateWait(rows: Ticket[], ticket: Ticket, departments: Department[]) {
  const waitingInDept = sortWaitingQueue(
    rows.filter((t) => (t.status === 'waiting' || t.status === 'triage') && t.departmentId === ticket.departmentId),
  )
  const idx = waitingInDept.findIndex((t) => t.id === ticket.id)
  const ahead = idx >= 0 ? idx : 0
  const inServiceCount = rows.filter((t) => t.status === 'in_service' && t.departmentId === ticket.departmentId).length
  const perVisit = avgServiceMinutes(rows, ticket.departmentId, departments)
  const minutes = ahead * perVisit + (inServiceCount > 0 ? Math.ceil(perVisit * 0.6) : 0)
  return { ahead, minutes, perVisit }
}

export function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function queueStats(rows: Ticket[], departments: Department[]) {
  const today = startOfToday().getTime()
  const waiting = rows.filter((t) => t.status === 'waiting' || t.status === 'triage').length
  const triageCount = rows.filter((t) => t.status === 'triage').length
  const inService = rows.filter((t) => t.status === 'in_service').length
  const onHold = rows.filter((t) => t.status === 'hold').length
  const assistanceCount = rows.filter((t) => Boolean(t.assistanceAlert) && t.status !== 'completed' && t.status !== 'cancelled').length
  const completedToday = rows.filter(
    (t) => t.status === 'completed' && t.completed_at && new Date(t.completed_at).getTime() >= today,
  ).length

  const waits = rows
    .filter((t) => t.called_at && new Date(t.created_at).getTime() >= today)
    .map((t) => minutesBetween(t.created_at, t.called_at!))
  const avgWait = waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : null

  const slaBreaches = rows.filter((t) => {
    if (t.status !== 'waiting' && t.status !== 'triage') return false
    const deptSla = departments.find((d) => d.id === t.departmentId)?.slaMinutes ?? 20
    return minutesBetween(t.created_at) > deptSla
  }).length

  const completedWithWait = rows.filter((t) => t.status === 'completed' && t.called_at)
  const withinSla = completedWithWait.filter((t) => {
    const deptSla = departments.find((d) => d.id === t.departmentId)?.slaMinutes ?? 20
    return minutesBetween(t.created_at, t.called_at!) <= deptSla
  }).length
  const slaCompliance = completedWithWait.length
    ? Math.round((withinSla / completedWithWait.length) * 100)
    : 100

  return { waiting, triageCount, inService, onHold, assistanceCount, completedToday, avgWait, slaBreaches, slaCompliance }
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

    const { data, error } = await supabase
      .from('queue')
      .select('id,user_id,department_id,doctor_id,visit_mode,visit_reason,booking_ref,patient_label,age_group,priority,room,floor,status,vitals,assistance_alert,transferred_from,created_at,called_at,completed_at')
      .order('id', { ascending: false })
      .limit(500)

    if (error) {
      setError(error.message)
    } else {
      setError(null)
      const local = readStore()
      const mapped: Ticket[] = (data ?? []).reverse().map((r: Record<string, unknown>) => ({
        id: Number(r.id),
        userId: (r.user_id as string | null) ?? null,
        departmentId: String(r.department_id ?? 'cardiac'),
        doctorId: (r.doctor_id as string | null) ?? null,
        visitMode: (r.visit_mode as VisitMode) ?? 'walk_in',
        visitReason: String(r.visit_reason ?? 'Outpatient Consultation'),
        bookingRef: (r.booking_ref as string | null) ?? null,
        patientLabel: (r.patient_label as string | null) ?? null,
        age_group: (r.age_group as AgeGroup) ?? 'adult',
        priority: (r.priority as Priority) ?? 'standard',
        room: (r.room as string | null) ?? null,
        floor: (r.floor as string | null) ?? local.departments.find((d) => d.id === String(r.department_id))?.floor ?? null,
        status: (r.status as Status) ?? 'waiting',
        vitals: (r.vitals as VitalsRecord | null) ?? null,
        assistanceAlert: (r.assistance_alert as AssistanceType | null) ?? null,
        transferredFrom: (r.transferred_from as string | null) ?? null,
        created_at: String(r.created_at),
        called_at: (r.called_at as string | null) ?? null,
        completed_at: (r.completed_at as string | null) ?? null,
      }))
      setStore({ ...local, queue: mapped })
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()

    if (!supabase) {
      const onSync = () => load()
      window.addEventListener('storage', onSync)
      window.addEventListener('carebloom-enterprise-sync-v2', onSync)
      let ch: BroadcastChannel | null = null
      try {
        ch = new BroadcastChannel(DEMO_CHANNEL)
        ch.onmessage = onSync
      } catch {
        /* ignore */
      }
      return () => {
        window.removeEventListener('storage', onSync)
        window.removeEventListener('carebloom-enterprise-sync-v2', onSync)
        ch?.close()
      }
    }

    const channel = supabase
      .channel(`carebloom-queue-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'queue' }, () => {
        clearTimeout(timer.current)
        timer.current = setTimeout(load, 100)
      })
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
  transferredFrom?: string | null
  skipTriage?: boolean
}): Promise<{ ticket?: Ticket; error?: string }> {
  if (!supabase) {
    const s = readStore()
    const nextId = s.queue.length ? Math.max(...s.queue.map((r) => r.id)) + 1 : 201
    const dept = s.departments.find((d) => d.id === input.departmentId)
    const needsTriage = !input.skipTriage && !['imaging', 'lab', 'pharmacy'].includes(input.departmentId)
    let demoUserId: string | null = null
    try {
      const authRaw = localStorage.getItem('carebloom.demoAuth.v1')
      if (authRaw) demoUserId = 'demo-user'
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

  const { data: sessionData } = await supabase.auth.getSession()
  const authUid = sessionData.session?.user?.id ?? null
  const needsTriage = !input.skipTriage && !['imaging', 'lab', 'pharmacy'].includes(input.departmentId)

  const { data, error } = await supabase
    .from('queue')
    .insert({
      user_id: authUid,
      department_id: input.departmentId,
      doctor_id: input.doctorId ?? null,
      visit_mode: input.visitMode,
      visit_reason: input.visitReason?.trim() || 'Outpatient Consultation',
      booking_ref: input.bookingRef?.trim() || null,
      patient_label: input.patientLabel?.trim() || null,
      age_group: input.age_group,
      priority: input.priority,
      status: needsTriage ? 'triage' : 'waiting',
      transferred_from: input.transferredFrom ?? null,
    })
    .select('id,user_id,department_id,doctor_id,visit_mode,visit_reason,booking_ref,patient_label,age_group,priority,room,floor,status,vitals,assistance_alert,transferred_from,created_at,called_at,completed_at')
    .single()

  if (error || !data) return { error: error?.message ?? 'Check-in failed' }
  return {
    ticket: {
      id: Number(data.id),
      userId: (data.user_id as string | null) ?? null,
      departmentId: String(data.department_id),
      doctorId: data.doctor_id,
      visitMode: data.visit_mode,
      visitReason: String(data.visit_reason ?? input.visitReason ?? 'Outpatient Consultation'),
      bookingRef: data.booking_ref,
      patientLabel: data.patient_label,
      age_group: data.age_group,
      priority: data.priority,
      room: data.room,
      floor: data.floor,
      status: data.status,
      vitals: data.vitals,
      assistanceAlert: data.assistance_alert,
      transferredFrom: data.transferred_from,
      created_at: data.created_at,
      called_at: data.called_at,
      completed_at: data.completed_at,
    },
  }
}

export async function callNextPatient(input: {
  departmentId: string | 'all'
  doctorId?: string | null
  room?: string
}): Promise<{ ticket?: Ticket | null; error?: string }> {
  const deptFilter = input.departmentId === 'all' ? null : input.departmentId
  if (!supabase) {
    const s = readStore()
    // Prioritize patients ready in 'waiting', or fall back to 'triage' if needed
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
    p_room: input.room?.trim() || 'OPD 201',
  })
  if (error) return { error: error.message }
  const r = (Array.isArray(data) ? data[0] : data) as Record<string, unknown> | null
  if (!r) return { ticket: null }
  return {
    ticket: {
      id: Number(r.id),
      departmentId: String(r.department_id),
      doctorId: (r.doctor_id as string | null) ?? null,
      visitMode: (r.visit_mode as VisitMode) ?? 'walk_in',
      visitReason: 'Outpatient Consultation',
      bookingRef: (r.booking_ref as string | null) ?? null,
      patientLabel: (r.patient_label as string | null) ?? null,
      age_group: (r.age_group as AgeGroup) ?? 'adult',
      priority: (r.priority as Priority) ?? 'standard',
      room: (r.room as string | null) ?? null,
      floor: null,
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
  extra?: Partial<Pick<Ticket, 'room' | 'priority' | 'doctorId' | 'vitals' | 'assistanceAlert'>>,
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
    return { ok: true }
  }

  const patch: Record<string, unknown> = { status }
  if (extra?.room !== undefined) patch.room = extra.room
  if (extra?.priority !== undefined) patch.priority = extra.priority
  if (extra?.doctorId !== undefined) patch.doctor_id = extra.doctorId
  if (status === 'completed') patch.completed_at = new Date().toISOString()
  if (status === 'in_service') patch.called_at = new Date().toISOString()

  const { data, error } = await supabase.from('queue').update(patch).eq('id', id).select('id')
  if (error || !data?.length) return { ok: false, error: error?.message ?? 'Update refused' }
  return { ok: true }
}

export async function saveVitalsAndClearTriage(id: number, vitals: VitalsRecord) {
  if (!supabase) {
    const s = readStore()
    const priorityOverride: Priority | undefined = vitals.acuity === 'red' ? 'urgent' : undefined
    writeStore({
      ...s,
      queue: s.queue.map((r) =>
        r.id === id
          ? {
              ...r,
              vitals,
              status: 'waiting',
              priority: priorityOverride ?? r.priority,
            }
          : r,
      ),
    })
    return
  }
  const patch: Record<string, unknown> = { vitals, status: 'waiting' }
  if (vitals.acuity === 'red') patch.priority = 'urgent'
  await supabase.from('queue').update(patch).eq('id', id)
}

export async function requestAssistance(id: number, type: AssistanceType | null) {
  if (!supabase) {
    const s = readStore()
    writeStore({
      ...s,
      queue: s.queue.map((r) => (r.id === id ? { ...r, assistanceAlert: type } : r)),
    })
    return
  }
  await supabase.from('queue').update({ assistance_alert: type }).eq('id', id)
}

export async function transferTicket(ticket: Ticket, targetDepartmentId: string): Promise<{ newTicket?: Ticket; error?: string }> {
  await updateTicketStatus(ticket.id, 'completed')
  return createCheckIn({
    departmentId: targetDepartmentId,
    visitMode: ticket.visitMode,
    visitReason: `Referred from ${ticket.departmentId.toUpperCase()}`,
    bookingRef: ticket.bookingRef,
    patientLabel: ticket.patientLabel,
    age_group: ticket.age_group,
    priority: ticket.priority === 'urgent' ? 'urgent' : ticket.priority === 'senior' ? 'senior' : 'standard',
    transferredFrom: ticket.departmentId,
    skipTriage: true,
  })
}

export async function submitFeedback(ticketId: number, rating: number, tag: string) {
  if (!supabase) {
    const s = readStore()
    const filtered = s.feedback.filter((f) => f.ticketId !== ticketId)
    writeStore({
      ...s,
      feedback: [...filtered, { ticketId, rating, tag, createdAt: new Date().toISOString() }],
    })
    return
  }
  await supabase.from('feedback').upsert({ ticket_id: ticketId, rating, tag })
}

export function saveHospitalConfig(config: HospitalConfig) {
  const s = readStore()
  writeStore({ ...s, hospital: config })
}

export function saveDoctorStatus(doctorId: string, status: Doctor['status']) {
  const s = readStore()
  writeStore({
    ...s,
    doctors: s.doctors.map((d) => (d.id === doctorId ? { ...d, status } : d)),
  })
}

export function addDepartment(dept: Department) {
  const s = readStore()
  writeStore({ ...s, departments: [...s.departments, dept] })
}

export function toggleDepartmentActive(deptId: string) {
  const s = readStore()
  writeStore({
    ...s,
    departments: s.departments.map((d) => (d.id === deptId ? { ...d, active: !d.active } : d)),
  })
}

export function addDoctor(doc: Doctor) {
  const s = readStore()
  writeStore({ ...s, doctors: [...s.doctors, doc] })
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
}

export const clearVisitorProfile = () => {
  try {
    localStorage.removeItem(VISITOR_PROFILE_KEY)
  } catch {
    /* ignore */
  }
}
