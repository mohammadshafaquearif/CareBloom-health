import { describe, expect, it } from 'vitest'
import { avgServiceMinutes, estimateWait, queueStats, sortWaitingQueue } from './queue'
import { DEFAULT_DEPARTMENTS, ageGroupFromAge, type Ticket } from './types'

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
})
