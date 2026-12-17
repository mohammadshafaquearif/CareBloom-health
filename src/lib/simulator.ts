// Transparent Queueing & Discrete-Step Simulation Engine for Hospital Digital Twin
// Clearly marked as mathematical/queueing simulation outputs based on user-supplied parameters.

import type { Department, Doctor, Ticket } from './types'
import { minutesBetween } from './queue'

export interface TwinScenarioInput {
  doctorsCount: number
  countersCount: number
  avgConsultMins: number
  arrivalsPerHour: number
  urgentPerHour: number
}

export interface TwinOutcome {
  avgWaitMinutes: number
  p90WaitMinutes: number
  projectedQueueLength: number
  utilizationPct: number
  throughputPerHour: number
  counterCongestion: 'Low' | 'Moderate' | 'High'
}

export interface TwinComparison {
  baseline: TwinOutcome
  proposed: TwinOutcome
  patientHoursSavedDaily: number
  assumptionsNote: string
}

function evaluateQueueing(input: TwinScenarioInput): TwinOutcome {
  const c = Math.max(1, input.doctorsCount)
  const effectiveServiceRatePerHour = (60 / Math.max(3, input.avgConsultMins)) * c
  // Priority urgent cases add service load equivalent to ~1.5x standard visit
  const effectiveArrivalRate = input.arrivalsPerHour + input.urgentPerHour * 0.5
  const rho = Math.min(0.96, effectiveArrivalRate / Math.max(0.5, effectiveServiceRatePerHour))

  // Counter registration bottleneck contribution
  const counterCapacity = Math.max(1, input.countersCount) * 18
  const counterRho = Math.min(0.95, input.arrivalsPerHour / counterCapacity)
  const counterDelay = counterRho > 0.7 ? Math.round((counterRho / (1 - counterRho)) * 2.5) : Math.round(counterRho * 3)

  // Erlang-C inspired multi-server queue delay approximation
  const baseService = input.avgConsultMins / c
  const waitInQueue = Math.round((rho / (1 - rho)) * baseService + counterDelay)
  const avgWaitMinutes = Math.max(2, Math.min(120, waitInQueue))
  const p90WaitMinutes = Math.round(avgWaitMinutes * 1.65)
  const projectedQueueLength = Math.max(0, Math.round((effectiveArrivalRate * avgWaitMinutes) / 60))
  const utilizationPct = Math.round(Math.min(99, (effectiveArrivalRate / Math.max(1, effectiveServiceRatePerHour)) * 100))
  const throughputPerHour = Math.round(Math.min(input.arrivalsPerHour, effectiveServiceRatePerHour))

  const counterCongestion: 'Low' | 'Moderate' | 'High' =
    counterRho >= 0.75 || avgWaitMinutes >= 28 ? 'High' : counterRho >= 0.45 || avgWaitMinutes >= 15 ? 'Moderate' : 'Low'

  return {
    avgWaitMinutes,
    p90WaitMinutes,
    projectedQueueLength,
    utilizationPct,
    throughputPerHour,
    counterCongestion,
  }
}

export function runDigitalTwinSimulation(
  baseline: TwinScenarioInput,
  proposed: TwinScenarioInput,
): TwinComparison {
  const baseOut = evaluateQueueing(baseline)
  const propOut = evaluateQueueing(proposed)
  const deltaMins = Math.max(0, baseOut.avgWaitMinutes - propOut.avgWaitMinutes)
  const dailyPatients = Math.round(proposed.arrivalsPerHour * 8)
  const patientHoursSavedDaily = Math.round(((deltaMins * dailyPatients) / 60) * 10) / 10

  return {
    baseline: baseOut,
    proposed: propOut,
    patientHoursSavedDaily,
    assumptionsNote:
      'Simulated via M/M/c multi-server queueing approximation over an 8-hour outpatient shift. Outcomes are mathematical projections, not measured clinical guarantees.',
  }
}

export interface BottleneckAdvisory {
  departmentId: string
  departmentName: string
  waitingCount: number
  slaMinutes: number
  activeDoctors: number
  severity: 'advisory' | 'critical'
  message: string
}

export function detectBottlenecks(
  rows: Ticket[],
  departments: Department[],
  doctors: Doctor[],
): BottleneckAdvisory[] {
  const advisories: BottleneckAdvisory[] = []

  for (const dept of departments) {
    if (!dept.active) continue
    const deptWaiting = rows.filter(
      (r) => (r.status === 'waiting' || r.status === 'triage') && r.departmentId === dept.id,
    )
    const activeDocs = doctors.filter((d) => d.departmentId === dept.id && d.status !== 'break').length
    const longestWait = deptWaiting.reduce((max, r) => Math.max(max, minutesBetween(r.created_at)), 0)

    if (deptWaiting.length >= Math.max(3, activeDocs * 3) || longestWait > dept.slaMinutes) {
      const severity = longestWait > dept.slaMinutes * 1.4 || deptWaiting.length >= 6 ? 'critical' : 'advisory'
      advisories.push({
        departmentId: dept.id,
        departmentName: dept.name,
        waitingCount: deptWaiting.length,
        slaMinutes: dept.slaMinutes,
        activeDoctors: activeDocs,
        severity,
        message: `${dept.name} has ${deptWaiting.length} waiting patients against ${activeDocs || 1} active unit(s) (longest wait ${longestWait}m vs ${dept.slaMinutes}m SLA). Consider opening another consultation cabin or reallocating nurse triage (advisory — requires administrator approval).`,
      })
    }
  }

  return advisories
}
