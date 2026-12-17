import { describe, expect, it } from 'vitest'
import {
  avgServiceMinutes,
  createCaregiverShare,
  estimateWait,
  estimateWaitDetailed,
  isCaregiverShareActive,
  queueStats,
  revokeCaregiverShare,
  sortWaitingQueue,
} from './queue'
import { runDigitalTwinSimulation, detectBottlenecks } from './simulator'
import { findShortestHospitalRoute } from './wayfinder'
import { DEFAULT_DEPARTMENTS, DEFAULT_DOCTORS, ageGroupFromAge, type Ticket } from './types'

function makeTicket(overrides: Partial<Ticket>): Ticket {
  return {
    id: 1,
    departmentId: 'cardiac',
    doctorId: null,
    visitMode: 'walk_in',
    visitReason: 'Consultation',
    bookingRef: null,
    patientLabel: null,
    consultChannel: 'hospital',
    videoRoomUrl: null,
    age_group: 'adult',
    priority: 'standard',
    room: null,
    floor: 'Tower A',
    status: 'waiting',
    vitals: null,
    assistanceAlert: null,
    transferredFrom: null,
    created_at: new Date().toISOString(),
    called_at: null,
    completed_at: null,
    ...overrides,
  }
}

describe('CareBloom Queue & Triage Engine', () => {
  it('sorts waiting queue by urgent > senior > appointment > standard, then FIFO id', () => {
    const rows = [
      makeTicket({ id: 10, priority: 'standard' }),
      makeTicket({ id: 11, priority: 'appointment' }),
      makeTicket({ id: 12, priority: 'senior' }),
      makeTicket({ id: 13, priority: 'urgent' }),
      makeTicket({ id: 9, priority: 'senior' }),
    ]
    const sorted = sortWaitingQueue(rows).map((t) => t.id)
    expect(sorted).toEqual([13, 9, 12, 11, 10])
  })

  it('ignores >90 min forgotten outliers in avgServiceMinutes', () => {
    const now = Date.now()
    const rows = [
      makeTicket({
        id: 1,
        status: 'completed',
        called_at: new Date(now - 10 * 60000).toISOString(),
        completed_at: new Date(now).toISOString(),
      }),
      makeTicket({
        id: 2,
        status: 'completed',
        called_at: new Date(now - 6 * 60000).toISOString(),
        completed_at: new Date(now).toISOString(),
      }),
      makeTicket({
        id: 3,
        status: 'completed',
        called_at: new Date(now - 600 * 60000).toISOString(), // 600m forgotten outlier
        completed_at: new Date(now).toISOString(),
      }),
    ]
    expect(avgServiceMinutes(rows, 'cardiac', DEFAULT_DEPARTMENTS)).toBe(8)
  })

  it('computes ahead count and wait estimate per department ignoring yesterday rows', () => {
    const yesterday = new Date(Date.now() - 36 * 3600000).toISOString()
    const t1 = makeTicket({ id: 1, created_at: yesterday, status: 'waiting' })
    const t2 = makeTicket({ id: 2, priority: 'urgent', status: 'waiting' })
    const t3 = makeTicket({ id: 3, priority: 'standard', status: 'waiting' })
    const t4 = makeTicket({ id: 4, departmentId: 'neuro', priority: 'standard', status: 'waiting' })

    const est = estimateWait([t1, t2, t3, t4], t3, DEFAULT_DEPARTMENTS)
    expect(est.ahead).toBe(1)
    expect(est.minutes).toBe(9)
  })

  it('computes queueStats accurately including triage & SLA compliance', () => {
    const now = Date.now()
    const rows = [
      makeTicket({ id: 1, status: 'triage', created_at: new Date(now - 25 * 60000).toISOString() }), // >15m cardiac SLA
      makeTicket({ id: 2, status: 'in_service' }),
      makeTicket({
        id: 3,
        status: 'completed',
        created_at: new Date(now - 20 * 60000).toISOString(),
        called_at: new Date(now - 10 * 60000).toISOString(),
        completed_at: new Date(now).toISOString(),
      }),
    ]
    const s = queueStats(rows, DEFAULT_DEPARTMENTS)
    expect(s.waiting).toBe(1)
    expect(s.triageCount).toBe(1)
    expect(s.inService).toBe(1)
    expect(s.completedToday).toBe(1)
    expect(s.slaBreaches).toBe(1)
    expect(s.slaCompliance).toBe(100)
  })

  it('maps numeric ages into Youth (<25), Adult (25-54), and Senior (55+)', () => {
    expect(ageGroupFromAge(16)).toBe('youth')
    expect(ageGroupFromAge(24)).toBe('youth')
    expect(ageGroupFromAge(25)).toBe('adult')
    expect(ageGroupFromAge(54)).toBe('adult')
    expect(ageGroupFromAge(55)).toBe('senior')
    expect(ageGroupFromAge(72)).toBe('senior')
  })

  it('produces realistic statistical wait ranges and urgent priority explanations', () => {
    const urgent = makeTicket({ id: 1, priority: 'urgent', status: 'waiting' })
    const routine = makeTicket({ id: 2, priority: 'standard', status: 'waiting' })
    const details = estimateWaitDetailed([urgent, routine], routine, DEFAULT_DEPARTMENTS, DEFAULT_DOCTORS)
    expect(details.minMinutes).toBeLessThanOrEqual(details.minutes)
    expect(details.maxMinutes).toBeGreaterThanOrEqual(details.minutes)
    expect(details.reasons.some((r) => r.toLowerCase().includes('urgent'))).toBe(true)
    expect(['Low', 'Moderate', 'High']).toContain(details.crowdLevel)
  })

  it('routes across hospital floors using BFS and excludes stairs in wheelchair mode', () => {
    const route = findShortestHospitalRoute('main-lobby', 'neuro', true)
    expect(route.found).toBe(true)
    expect(route.wheelchairSafe).toBe(true)
    expect(route.nodes.some((n) => n.id === 'stairs-east')).toBe(false)
    expect(route.nodes.some((n) => n.id === 'lift-central')).toBe(true)
  })

  it('simulates Digital Twin M/M/c wait reduction & detects department bottlenecks', () => {
    const sim = runDigitalTwinSimulation(
      { doctorsCount: 1, countersCount: 1, avgConsultMins: 10, arrivalsPerHour: 8, urgentPerHour: 1 },
      { doctorsCount: 2, countersCount: 2, avgConsultMins: 10, arrivalsPerHour: 8, urgentPerHour: 1 },
    )
    expect(sim.proposed.avgWaitMinutes).toBeLessThan(sim.baseline.avgWaitMinutes)
    expect(sim.patientHoursSavedDaily).toBeGreaterThan(0)

    const overloaded = Array.from({ length: 6 }, (_, i) =>
      makeTicket({ id: i + 1, departmentId: 'neuro', status: 'waiting' }),
    )
    const advisories = detectBottlenecks(overloaded, DEFAULT_DEPARTMENTS, DEFAULT_DOCTORS)
    expect(advisories.some((a) => a.departmentId === 'neuro')).toBe(true)
  })

  it('supports expiring and revocable caregiver share links cleanly', () => {
    const futureExp = String(Date.now() + 3600 * 1000)
    const pastExp = String(Date.now() - 3600 * 1000)
    expect(isCaregiverShareActive(999, 'TOK123', futureExp)).toBe(true)
    expect(isCaregiverShareActive(999, 'TOK123', pastExp)).toBe(false)
    expect(isCaregiverShareActive(999, null, futureExp)).toBe(false)
    const created = createCaregiverShare(888, 'Rohan', 4)
    expect(created.ticketId).toBe(888)
    expect(created.revoked).toBe(false)
    revokeCaregiverShare(888)
  })
})
